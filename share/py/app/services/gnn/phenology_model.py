"""
PhenologyModel: 基于 GDD（Growing Degree Days）积温公式的物候模型。

GDD 公式：
    GDD_day = max(0, (T_max + T_min) / 2 - T_base)
    maturity_pct = min(1.0, cumulative_GDD / gdd_to_maturity)

职责：
  - 从天气数据自动计算每日 GDD
  - 生成 daily_maturity.csv 格式的成熟度 DataFrame
  - 估算预期成熟日期

Invariants:
  - maturity_pct ∈ [0.0, 1.0]
  - cumulative_GDD 单调不减
"""

from dataclasses import dataclass
from typing import Dict, List, Optional

import pandas as pd


@dataclass
class CropPhenologyParams:
    """单个品类的物候参数。"""
    crop_id: str
    base_temp_c: float       # 基础温度（℃），低于此温度不积温
    gdd_to_maturity: float   # 达到成熟所需的 GDD 积温总量
    planting_date: str       # 种植日期（YYYY-MM-DD）


class PhenologyModel:
    """
    基于 GDD 积温公式的物候模型。

    Invariants:
      - maturity_pct ∈ [0.0, 1.0]
      - cumulative_gdd 单调不减
    """

    def compute_daily_gdd(
        self,
        weather_df: pd.DataFrame,
        base_temp_c: float,
    ) -> pd.Series:
        """
        计算每日 GDD 序列。

        Preconditions:
          - weather_df 包含列: date, temp_max_c, temp_min_c
          - base_temp_c >= 0

        Postconditions:
          - 返回 Series，索引为 date，值 >= 0
          - 长度等于 weather_df 行数

        Loop Invariant:
          - 对每一行，GDD_day = max(0, mean_temp - base_temp_c)
        """
        mean_temp = (
            pd.to_numeric(weather_df["temp_max_c"], errors="coerce").fillna(0.0)
            + pd.to_numeric(weather_df["temp_min_c"], errors="coerce").fillna(0.0)
        ) / 2.0
        gdd = (mean_temp - base_temp_c).clip(lower=0.0)
        return gdd.set_axis(weather_df["date"].values)

    def compute_maturity_series(
        self,
        weather_df: pd.DataFrame,
        params: CropPhenologyParams,
        field_id: str,
    ) -> pd.DataFrame:
        """
        为单个地块-品类组合生成成熟度时间序列。

        Preconditions:
          - weather_df 按 date 升序排列
          - params.planting_date 在 weather_df 的日期范围内或之前
          - params.gdd_to_maturity > 0

        Postconditions:
          - 返回 DataFrame 包含列:
              date, field_id, crop_id, maturity_pct,
              estimated_ripe_weight_kg, cumulative_gdd, sample_validation
          - maturity_pct 在 [0, 1] 范围内
          - 一旦 maturity_pct == 1.0，后续行保持 1.0

        Loop Invariant:
          - cumulative_gdd[i] = sum(gdd[0..i])，单调不减
        """
        gdd_series = self.compute_daily_gdd(weather_df, params.base_temp_c)

        # 仅从种植日期开始积温
        dates = pd.to_datetime(weather_df["date"])
        planting = pd.to_datetime(params.planting_date)
        active_mask = dates >= planting

        # 将种植日期之前的 GDD 置零，再累积
        gdd_active = gdd_series.where(active_mask.values, other=0.0)
        cumulative = gdd_active.cumsum()

        # 成熟度 = 累积GDD / 目标GDD，clip 到 [0, 1]
        maturity_pct = (cumulative / params.gdd_to_maturity).clip(lower=0.0, upper=1.0)

        return pd.DataFrame({
            "date":                     weather_df["date"].values,
            "field_id":                 field_id,
            "crop_id":                  params.crop_id,
            "maturity_pct":             maturity_pct.values,
            "cumulative_gdd":           cumulative.values,
            "estimated_ripe_weight_kg": 0.0,   # 由调用方结合产量参数填充
            "sample_validation":        False,
        })

    def generate_all_maturity(
        self,
        weather_df: pd.DataFrame,
        edges_planted: pd.DataFrame,
        crops_df: pd.DataFrame,
        base_temp_map: Optional[Dict[str, float]] = None,
    ) -> pd.DataFrame:
        """
        批量生成所有地块-品类组合的成熟度数据。

        Preconditions:
          - edges_planted 包含列: field_id, crop_id, planting_date
          - crops_df 包含列: crop_id, avg_maturity_days
          - base_temp_map 若为 None，默认所有品类 base_temp_c = 10.0

        Postconditions:
          - 返回 DataFrame 格式与 daily_maturity.csv 规范一致
          - 每个 (field_id, crop_id) 组合均有完整的日期序列
        """
        results: List[pd.DataFrame] = []

        for _, edge in edges_planted.iterrows():
            crop_id  = str(edge["crop_id"])
            field_id = str(edge["field_id"])

            crop_row = crops_df[crops_df["crop_id"].astype(str) == crop_id]
            if crop_row.empty:
                continue

            # 优先从 crops_df 读取精确的物候参数，回退到估算值
            row0 = crop_row.iloc[0]
            if "base_temp_c" in crops_df.columns and pd.notna(row0.get("base_temp_c")):
                base_temp = float(row0["base_temp_c"])
            else:
                base_temp = (base_temp_map or {}).get(crop_id, 10.0)

            if "gdd_to_maturity" in crops_df.columns and pd.notna(row0.get("gdd_to_maturity")):
                gdd_needed = float(row0["gdd_to_maturity"])
            else:
                # 回退：avg_maturity_days * 8 近似 GDD 需求
                avg_days = float(row0["avg_maturity_days"])
                gdd_needed = avg_days * 8.0

            planting_date = str(edge.get("planting_date", weather_df["date"].min()))

            params = CropPhenologyParams(
                crop_id=crop_id,
                base_temp_c=base_temp,
                gdd_to_maturity=gdd_needed,
                planting_date=planting_date,
            )

            # 按地块过滤天气（若天气数据有 field_id 列）
            if "field_id" in weather_df.columns:
                field_weather = weather_df[
                    weather_df["field_id"].astype(str) == field_id
                ].copy()
                if field_weather.empty:
                    field_weather = weather_df.copy()
            else:
                field_weather = weather_df.copy()

            if field_weather.empty:
                continue

            df = self.compute_maturity_series(field_weather, params, field_id)
            results.append(df)

        if not results:
            return pd.DataFrame(columns=[
                "date", "field_id", "crop_id", "maturity_pct",
                "cumulative_gdd", "estimated_ripe_weight_kg", "sample_validation",
            ])

        return pd.concat(results, ignore_index=True)

    def estimate_maturity_date(
        self,
        weather_df: pd.DataFrame,
        params: CropPhenologyParams,
    ) -> Optional[str]:
        """
        估算品类达到 100% 成熟的日期。

        Postconditions:
          - 若在 weather_df 范围内达到成熟，返回 YYYY-MM-DD 字符串
          - 否则返回 None
        """
        gdd_series = self.compute_daily_gdd(weather_df, params.base_temp_c)

        dates = pd.to_datetime(weather_df["date"])
        planting = pd.to_datetime(params.planting_date)
        active_mask = dates >= planting
        gdd_active = gdd_series.where(active_mask.values, other=0.0)
        cumulative = gdd_active.cumsum()

        mature_mask = cumulative >= params.gdd_to_maturity
        if mature_mask.any():
            # 找到第一个达到成熟的行位置（整数索引）
            first_mature_pos = int(mature_mask.values.argmax())
            date_val = weather_df["date"].iloc[first_mature_pos]
            return str(pd.to_datetime(date_val).strftime("%Y-%m-%d"))

        return None
