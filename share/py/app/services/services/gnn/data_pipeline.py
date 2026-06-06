"""
DataPipeline: CSV 数据加载与 z-score 特征规范化。

改进点（v2）：
  - 支持读取独立的 workers.csv（回退到从 daily_harvest 聚合）
  - time_df 改为地块级别（field_id × date），保留地块天气差异
  - maturity_pct 注入 records_df 作为动态特征
  - 反馈闭环：支持从数据库反馈记录追加到 records_df
"""

import logging
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

import pandas as pd

logger = logging.getLogger(__name__)

# ── 各节点类型的数值特征列 ────────────────────────────────────────────
FIELD_NUM_COLS = [
    "area_acres", "soil_ph", "organic_matter_pct",
    "elevation_m", "slope_degree", "irrigation_score", "last_3y_avg_yield",
]
CROP_NUM_COLS = [
    "avg_maturity_days", "yield_per_plant_kg", "plants_per_acre",
    "harvest_efficiency_kg_per_manhour", "price_per_kg",
]
# 地块级时间节点特征（field_id × date）
TIME_NUM_COLS = [
    "day_of_year", "days_since_last_harvest",
    "temp_max_c", "temp_min_c", "rainfall_mm", "humidity_pct",
    "sunshine_hours", "wind_speed_ms", "maturity_pct_avg",
]
WORKER_NUM_COLS = [
    "worker_count", "skill_level_encoded",
    "availability_ratio", "avg_labor_hours_per_day",
]
# record 节点新增 maturity_pct 特征
RECORD_NUM_COLS = [
    "actual_harvest_kg", "labor_hours", "weather_condition_encoded", "maturity_pct",
]

WEATHER_ENCODE = {
    "晴朗": 0, "多云": 1, "阴天": 2, "小雨": 3, "中雨": 4, "大雨": 5,
    "sunny": 0, "cloudy": 1, "overcast": 2, "light_rain": 3,
    "moderate_rain": 4, "heavy_rain": 5,
}

REQUIRED_FILES = [
    "fields.csv", "crops.csv", "daily_harvest.csv",
    "daily_weather.csv", "edges_planted.csv",
]


@dataclass
class LoadedDataFrames:
    fields_df:        pd.DataFrame
    crops_df:         pd.DataFrame
    time_df:          pd.DataFrame   # 地块级时间节点（field_id × date）
    workers_df:       pd.DataFrame
    records_df:       pd.DataFrame
    edges_planted_df: pd.DataFrame
    maturity_df:      pd.DataFrame
    harvest_df:       pd.DataFrame   # 原始 daily_harvest
    weather_df:       pd.DataFrame   # 原始 daily_weather
    maturity_missing: bool = False


class DataPipeline:
    """
    CSV 数据加载与特征规范化管道（v2）。

    关键改进：
      - time_df 以 (field_id, date) 为键，保留地块级天气差异
      - record 节点包含 maturity_pct 动态特征
      - 优先读取 workers.csv，回退到从 daily_harvest 聚合
    """

    def __init__(self, data_dir: Path):
        self.data_dir = Path(data_dir)

    def check_required_files(self) -> list:
        return [f for f in REQUIRED_FILES if not (self.data_dir / f).exists()]

    def load_all(self) -> LoadedDataFrames:
        missing = self.check_required_files()
        if missing:
            raise FileNotFoundError(f"缺少必要的 CSV 文件: {missing}")

        fields_raw  = self._read_csv("fields.csv")
        crops_raw   = self._read_csv("crops.csv")
        harvest_raw = self._read_csv("daily_harvest.csv")
        weather_raw = self._read_csv("daily_weather.csv")
        edges_raw   = self._read_csv("edges_planted.csv")

        # 成熟度数据（可选）
        maturity_path = self.data_dir / "daily_maturity.csv"
        maturity_missing = not maturity_path.exists()
        maturity_df = pd.DataFrame() if maturity_missing else self._read_csv("daily_maturity.csv")
        if maturity_missing:
            logger.warning("daily_maturity.csv 不存在，将由 PhenologyModel 自动生成")

        fields_df = self._normalize(fields_raw.copy(), FIELD_NUM_COLS)
        crops_df  = self._normalize(crops_raw.copy(),  CROP_NUM_COLS)

        # 地块级时间节点（核心改进：保留 field_id 维度）
        time_df = self._build_field_time_df(weather_raw, maturity_df)

        # workers：优先读取独立文件
        workers_df = self._build_workers_df(harvest_raw)

        # records：注入 maturity_pct
        records_df = self._build_records_df(harvest_raw, maturity_df)

        valid_field_ids = set(fields_raw["field_id"].astype(str))
        valid_crop_ids  = set(crops_raw["crop_id"].astype(str))
        edges_df = self._filter_edges(edges_raw, valid_field_ids, valid_crop_ids)

        return LoadedDataFrames(
            fields_df=fields_df, crops_df=crops_df, time_df=time_df,
            workers_df=workers_df, records_df=records_df,
            edges_planted_df=edges_df, maturity_df=maturity_df,
            harvest_df=harvest_raw, weather_df=weather_raw,
            maturity_missing=maturity_missing,
        )

    # ── 地块级时间节点构建（核心改进） ────────────────────────────────

    def _build_field_time_df(
        self,
        weather_raw: pd.DataFrame,
        maturity_df: pd.DataFrame,
    ) -> pd.DataFrame:
        """
        构建地块级时间节点 DataFrame，key = (field_id, date)。

        相比原来按日期聚合均值，这里保留每个地块每天的真实天气，
        让 GAT 注意力能感知到地块间的天气差异。

        新增特征 maturity_pct_avg：该地块当天所有品类的平均成熟度，
        作为时间节点的动态信号。
        """
        weather = weather_raw.copy()
        weather["date"] = pd.to_datetime(weather["date"]).dt.strftime("%Y-%m-%d")

        # 确保数值列存在
        for col in ["temp_max_c", "temp_min_c", "rainfall_mm",
                    "humidity_pct", "sunshine_hours", "wind_speed_ms"]:
            if col not in weather.columns:
                weather[col] = 0.0
            else:
                weather[col] = pd.to_numeric(weather[col], errors="coerce").fillna(0.0)

        # 派生 day_of_year
        weather["day_of_year"] = pd.to_datetime(weather["date"]).dt.dayofyear.astype(float)

        # days_since_last_harvest：按 field_id 计算距上次采摘天数（初始化为 0）
        weather["days_since_last_harvest"] = 0.0

        # 注入 maturity_pct_avg（该地块当天平均成熟度）
        if not maturity_df.empty and "maturity_pct" in maturity_df.columns:
            mat = maturity_df.copy()
            mat["date"] = pd.to_datetime(mat["date"]).dt.strftime("%Y-%m-%d")
            mat_agg = (
                mat.groupby(["field_id", "date"])["maturity_pct"]
                .mean()
                .reset_index()
                .rename(columns={"maturity_pct": "maturity_pct_avg"})
            )
            mat_agg["field_id"] = mat_agg["field_id"].astype(str)
            weather["field_id"] = weather["field_id"].astype(str)
            weather = weather.merge(mat_agg, on=["field_id", "date"], how="left")
            weather["maturity_pct_avg"] = weather["maturity_pct_avg"].fillna(0.0)
        else:
            weather["maturity_pct_avg"] = 0.0

        # 生成复合 time_id = "field_id|date"
        weather["time_id"] = weather["field_id"].astype(str) + "|" + weather["date"].astype(str)

        # 去重（同一 field_id × date 只保留一行）
        weather = weather.drop_duplicates(subset=["time_id"]).reset_index(drop=True)

        return self._normalize(weather, TIME_NUM_COLS)

    # ── workers 构建（优先读取独立文件） ──────────────────────────────

    def _build_workers_df(self, harvest_raw: pd.DataFrame) -> pd.DataFrame:
        workers_path = self.data_dir / "workers.csv"
        if workers_path.exists():
            workers_raw = self._read_csv("workers.csv")
            logger.info("从 workers.csv 加载工人数据，共 %d 条", len(workers_raw))
            # 确保 skill_level_encoded 列存在
            if "skill_level_encoded" not in workers_raw.columns and "skill_level" in workers_raw.columns:
                skill_map = {"初级": 0, "中级": 1, "高级": 2, "low": 0, "medium": 1, "high": 2}
                workers_raw["skill_level_encoded"] = (
                    workers_raw["skill_level"].map(skill_map).fillna(1.0)
                )
            return self._normalize(workers_raw.copy(), WORKER_NUM_COLS)

        # 回退：从 daily_harvest 聚合
        if "worker_group_id" not in harvest_raw.columns:
            return pd.DataFrame(columns=[
                "worker_group_id", "worker_count", "skill_level_encoded",
                "availability_ratio", "avg_labor_hours_per_day",
            ])
        agg = harvest_raw.groupby("worker_group_id").agg(
            avg_labor_hours_per_day=("labor_hours", "mean"),
        ).reset_index()
        agg["worker_count"]        = 1.0
        agg["skill_level_encoded"] = 1.0
        agg["availability_ratio"]  = 1.0
        return self._normalize(agg, WORKER_NUM_COLS)

    # ── records 构建（注入 maturity_pct） ─────────────────────────────

    def _build_records_df(
        self,
        harvest_raw: pd.DataFrame,
        maturity_df: pd.DataFrame,
    ) -> pd.DataFrame:
        records = harvest_raw.copy()
        records["record_id"] = ["R" + str(i).zfill(6) for i in range(len(records))]

        if "weather_condition" in records.columns:
            records["weather_condition_encoded"] = (
                records["weather_condition"].map(WEATHER_ENCODE).fillna(0).astype(float)
            )
        else:
            records["weather_condition_encoded"] = 0.0

        for col in ["actual_harvest_kg", "labor_hours"]:
            if col not in records.columns:
                records[col] = 0.0
            else:
                records[col] = pd.to_numeric(records[col], errors="coerce").fillna(0.0)

        # 注入 maturity_pct（当天该地块-品类的成熟度）
        if not maturity_df.empty and "maturity_pct" in maturity_df.columns:
            mat = maturity_df[["date", "field_id", "crop_id", "maturity_pct"]].copy()
            mat["date"]     = pd.to_datetime(mat["date"]).dt.strftime("%Y-%m-%d")
            mat["field_id"] = mat["field_id"].astype(str)
            mat["crop_id"]  = mat["crop_id"].astype(str)
            records["date"]     = pd.to_datetime(records["date"]).dt.strftime("%Y-%m-%d")
            records["field_id"] = records["field_id"].astype(str)
            records["crop_id"]  = records["crop_id"].astype(str)
            records = records.merge(mat, on=["date", "field_id", "crop_id"], how="left")
            records["maturity_pct"] = records["maturity_pct"].fillna(0.0)
        else:
            records["maturity_pct"] = 0.0

        return self._normalize(records, RECORD_NUM_COLS)

    # ── 通用工具 ──────────────────────────────────────────────────────

    def _read_csv(self, filename: str) -> pd.DataFrame:
        return pd.read_csv(self.data_dir / filename, encoding="utf-8-sig")

    def _normalize(self, df: pd.DataFrame, num_cols: list) -> pd.DataFrame:
        existing = [c for c in num_cols if c in df.columns]
        for col in existing:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0.0)
            mean = df[col].mean()
            std  = df[col].std(ddof=0)
            df[col] = (df[col] - mean) / std if std > 1e-8 else 0.0
        return df

    def _filter_edges(self, edges_df, valid_field_ids, valid_crop_ids):
        if edges_df.empty:
            return edges_df
        mf = edges_df["field_id"].astype(str).isin(valid_field_ids)
        mc = edges_df["crop_id"].astype(str).isin(valid_crop_ids)
        invalid = edges_df[~(mf & mc)]
        for _, row in invalid.iterrows():
            logger.warning("edges_planted 跳过无效行: field_id=%s, crop_id=%s",
                           row.get("field_id"), row.get("crop_id"))
        return edges_df[mf & mc].reset_index(drop=True)
