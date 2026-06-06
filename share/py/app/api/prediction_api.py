import asyncio
import json
from datetime import datetime
from typing import Optional
from urllib.parse import urlencode
from urllib.request import urlopen

from fastapi import APIRouter, HTTPException

import config
from app.database.repository import PredictionRepository
from app.models.schemas import (
    ModelTrainRequest,
    ModelTrainResponse,
    PredictionDetailResponse,
    PredictionFeedbackRequest,
    PredictionFeedbackResponse,
    PredictionIssueRequest,
    PredictionListResponse,
    PredictionRequest,
    PredictionResponse,
    PredictionUpdateRequest,
)
from app.services.prediction_algorithm import PredictionAlgorithm


router = APIRouter()
repo = PredictionRepository()
algorithm = PredictionAlgorithm()


def _normalize_season(raw_season: Optional[str]) -> Optional[str]:
    season = str(raw_season or "").strip().lower()
    if not season:
        return None

    season_alias = {
        "spring": "spring",
        "春": "spring",
        "summer": "summer",
        "夏": "summer",
        "autumn": "autumn",
        "fall": "autumn",
        "秋": "autumn",
        "winter": "winter",
        "冬": "winter",
    }
    return season_alias.get(season)


def _infer_current_season() -> str:
    month = datetime.now().month
    if 3 <= month <= 5:
        return "spring"
    if 6 <= month <= 8:
        return "summer"
    if 9 <= month <= 11:
        return "autumn"
    return "winter"


def _normalize_weather_condition(raw_weather: Optional[str]) -> Optional[str]:
    weather = str(raw_weather or "").strip().lower()
    if not weather:
        return None

    direct_alias = {
        "sunny": "sunny",
        "qing": "sunny",
        "晴": "sunny",
        "cloudy": "cloudy",
        "overcast": "cloudy",
        "阴": "cloudy",
        "多云": "cloudy",
        "rainy": "rainy",
        "rain": "rainy",
        "小雨": "rainy",
        "中雨": "rainy",
        "大雨": "rainy",
        "阵雨": "rainy",
        "雪": "rainy",
        "雨夹雪": "rainy",
        "foggy": "foggy",
        "fog": "foggy",
        "mist": "foggy",
        "雾": "foggy",
        "霾": "foggy",
        "stormy": "stormy",
        "storm": "stormy",
        "thunderstorm": "stormy",
        "雷阵雨": "stormy",
        "暴雨": "stormy",
        "大暴雨": "stormy",
        "台风": "stormy",
    }
    if weather in direct_alias:
        return direct_alias[weather]

    keyword_groups = [
        ("stormy", ("雷", "暴雨", "大暴雨", "台风", "风暴", "冰雹", "强对流")),
        ("foggy", ("雾", "霾", "mist", "fog")),
        ("rainy", ("雨", "雪", "shower", "rain", "snow")),
        ("cloudy", ("阴", "多云", "cloud")),
        ("sunny", ("晴", "sun")),
    ]
    for target, keywords in keyword_groups:
        if any(keyword in weather for keyword in keywords):
            return target
    return None


def _fetch_weather_condition(city: Optional[str]) -> tuple[str, str, str]:
    lookup_city = str(city or config.DEFAULT_WEATHER_CITY).strip() or config.DEFAULT_WEATHER_CITY
    query = urlencode({"city": lookup_city})
    separator = "&" if "?" in config.WEATHER_API_URL else "?"
    request_url = f"{config.WEATHER_API_URL}{separator}{query}"

    try:
        with urlopen(request_url, timeout=config.WEATHER_API_TIMEOUT) as response:
            payload = json.loads(response.read().decode("utf-8"))

        weather_data = payload.get("data", payload)
        forecast_list = weather_data.get("weather") or []
        forecast = forecast_list[0] if forecast_list else {}
        normalized = _normalize_weather_condition(forecast.get("weather"))
        if normalized:
            return normalized, "weather_api", lookup_city
    except Exception:
        pass

    return "sunny", "fallback_default", lookup_city


async def _resolve_prediction_context(request: PredictionRequest) -> dict:
    season = _normalize_season(request.season) or _infer_current_season()

    manual_weather = _normalize_weather_condition(request.weather_condition)
    if manual_weather:
        weather_condition = manual_weather
        weather_source = "request"
        weather_city = str(request.city or config.DEFAULT_WEATHER_CITY).strip() or config.DEFAULT_WEATHER_CITY
    else:
        weather_condition, weather_source, weather_city = await asyncio.to_thread(
            _fetch_weather_condition,
            request.city,
        )

    return {
        "season": season,
        "weather_condition": weather_condition,
        "weather_source": weather_source,
        "weather_city": weather_city,
    }


def _enrich_algorithm_summary(result: dict, context: dict) -> None:
    summary_json = result.get("algorithm_summary_json")
    if not summary_json:
        return
    summary = json.loads(summary_json)
    summary["season"] = context["season"]
    summary["weather_condition"] = context["weather_condition"]
    summary["weather_source"] = context["weather_source"]
    summary["weather_city"] = context["weather_city"]
    result["algorithm_summary_json"] = json.dumps(summary, ensure_ascii=False)


@router.post("/predict", response_model=PredictionResponse)
async def create_prediction(request: PredictionRequest):
    try:
        request_dict = request.model_dump()
        runtime_context = await _resolve_prediction_context(request)
        result = algorithm.predict(
            mode=request.prediction_mode,
            target_weight=request.target_weight,
            budget=request.budget,
            size_demands=[item.model_dump() for item in request.size_demands or []],
            fruit_type=request.fruit_type,
            season=runtime_context["season"],
            terrain_type=request.terrain_type,
            worker_skill_level=request.worker_skill_level,
            urgency=request.urgency,
            weather_condition=runtime_context["weather_condition"],
        )
        _enrich_algorithm_summary(result, runtime_context)
        request_dict["season"] = runtime_context["season"]

        prediction_id = repo.create_prediction(
            **request_dict,
            **result,
            create_user_id="admin",
        )
        prediction = repo.get_prediction_by_id(prediction_id)
        return PredictionResponse(code=200, message="预测创建成功", data=prediction)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"预测失败: {exc}")


@router.post("/preview")
async def preview_prediction(request: PredictionRequest):
    """预览预测结果，不保存到数据库"""
    try:
        runtime_context = await _resolve_prediction_context(request)
        result = algorithm.predict(
            mode=request.prediction_mode,
            target_weight=request.target_weight,
            budget=request.budget,
            size_demands=[item.model_dump() for item in request.size_demands or []],
            fruit_type=request.fruit_type,
            season=runtime_context["season"],
            terrain_type=request.terrain_type,
            worker_skill_level=request.worker_skill_level,
            urgency=request.urgency,
            weather_condition=runtime_context["weather_condition"],
        )
        _enrich_algorithm_summary(result, runtime_context)
        return {
            "code": 200,
            "message": "预览成功",
            "data": {
                "season": runtime_context["season"],
                "weather_condition": runtime_context["weather_condition"],
                "weather_source": runtime_context["weather_source"],
                "weather_city": runtime_context["weather_city"],
                "predicted_harvest_weight": result.get("predicted_harvest_weight"),
                "predicted_workers": result.get("predicted_workers"),
                "predicted_work_days": result.get("predicted_work_days"),
                "total_cost": result.get("total_cost"),
                "labor_cost": result.get("labor_cost"),
                "material_cost": result.get("material_cost"),
                "transport_cost": result.get("transport_cost"),
                "confidence_lower": result.get("confidence_lower"),
                "confidence_upper": result.get("confidence_upper"),
            },
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"预览失败: {exc}")


@router.get("/list", response_model=PredictionListResponse)
async def get_prediction_list(
    page: int = 1,
    page_size: int = 10,
    status: Optional[str] = None,
    fruit_type: Optional[str] = None,
):
    try:
        predictions, total = repo.get_prediction_list(
            page=page,
            page_size=page_size,
            status=status,
            fruit_type=fruit_type,
        )
        return PredictionListResponse(
            code=200,
            message="成功",
            data=predictions,
            total=total,
            page=page,
            page_size=page_size,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"加载预测列表失败: {exc}")


@router.get("/detail/{prediction_id}", response_model=PredictionDetailResponse)
async def get_prediction_detail(prediction_id: str):
    try:
        prediction = repo.get_prediction_by_id(prediction_id)
        if not prediction:
            raise HTTPException(status_code=404, detail="预测不存在")
        return PredictionDetailResponse(code=200, message="成功", data=prediction)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"加载预测详情失败: {exc}")


@router.put("/update/{prediction_id}", response_model=PredictionResponse)
async def update_prediction(prediction_id: str, request: PredictionUpdateRequest):
    try:
        runtime_context = await _resolve_prediction_context(request)
        result = algorithm.predict(
            mode=request.prediction_mode,
            target_weight=request.target_weight,
            budget=request.budget,
            size_demands=[item.model_dump() for item in request.size_demands or []],
            fruit_type=request.fruit_type,
            season=runtime_context["season"],
            terrain_type=request.terrain_type,
            worker_skill_level=request.worker_skill_level,
            urgency=request.urgency,
            weather_condition=runtime_context["weather_condition"],
        )
        _enrich_algorithm_summary(result, runtime_context)
        repo.update_prediction(
            prediction_id=prediction_id,
            prediction_name=request.prediction_name,
            prediction_mode=request.prediction_mode,
            target_weight=request.target_weight,
            budget=request.budget,
            size_demands=[item.model_dump() for item in request.size_demands or []],
            fruit_type=request.fruit_type,
            season=runtime_context["season"],
            terrain_type=request.terrain_type,
            worker_skill_level=request.worker_skill_level,
            urgency=request.urgency,
            update_user_id="admin",
            **result,
        )
        prediction = repo.get_prediction_by_id(prediction_id)
        return PredictionResponse(code=200, message="预测更新成功", data=prediction)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"更新失败: {exc}")


@router.post("/issue/{prediction_id}", response_model=PredictionResponse)
async def issue_prediction(prediction_id: str, request: PredictionIssueRequest):
    try:
        repo.issue_prediction(
            prediction_id=prediction_id,
            issued_to=request.issued_to,
            issued_remark=request.issued_remark,
        )
        prediction = repo.get_prediction_by_id(prediction_id)
        return PredictionResponse(code=200, message="任务下发成功", data=prediction)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"下发失败: {exc}")


@router.post("/train", response_model=ModelTrainResponse)
async def train_model(request: ModelTrainRequest):
    try:
        history_data = None
        if request.data_source.lower() == "database":
            history_data = repo.get_harvest_history()

        model_info = algorithm.train_model(
            data_source=request.data_source,
            hyper_params=request.hyper_params,
            model_type=request.model_type,
            history_data=history_data,
        )
        version_id = repo.create_model_version(**model_info, is_active=True)
        return ModelTrainResponse(
            code=200,
            message="训练成功",
            data={"version_id": version_id, **model_info},
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"训练失败: {exc}")


@router.get("/models")
async def get_model_list():
    try:
        models = repo.get_model_list()
        return {"code": 200, "message": "成功", "data": models}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"加载模型列表失败: {exc}")


@router.post("/models/activate/{version_id}")
async def activate_model(version_id: str):
    try:
        repo.activate_model(version_id)
        return {"code": 200, "message": "模型激活成功"}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"激活失败: {exc}")


@router.get("/review")
async def get_feedback_review(page: int = 1, page_size: int = 20):
    """
    反馈复盘：返回所有已填写实际数据的预测记录，含误差统计。
    """
    try:
        import math
        all_preds, total = repo.get_prediction_list(
            page=1, page_size=9999, status="completed"
        )
        # 过滤出有实际产量的记录
        reviewed = [p for p in all_preds if p and p.get("actual_harvest_weight")]

        records = []
        for p in reviewed:
            pred_w   = float(p.get("predicted_harvest_weight") or 0)
            actual_w = float(p.get("actual_harvest_weight") or 0)
            error    = actual_w - pred_w
            error_pct = (abs(error) / max(actual_w, 1)) * 100

            pred_workers   = p.get("predicted_workers")
            actual_workers = p.get("actual_workers")
            pred_days      = p.get("predicted_work_days")
            actual_days    = p.get("actual_work_days")
            pred_cost      = float(p.get("total_cost") or 0)
            actual_cost    = float(p.get("actual_cost") or 0)

            records.append({
                "prediction_id":           p.get("prediction_id"),
                "prediction_no":           p.get("prediction_no"),
                "prediction_name":         p.get("prediction_name"),
                "fruit_type":              p.get("fruit_type"),
                "create_time":             str(p.get("create_time", "")),
                # 产量对比
                "predicted_weight":        pred_w,
                "actual_weight":           actual_w,
                "weight_error":            round(error, 2),
                "weight_error_pct":        round(error_pct, 2),
                # 工人对比
                "predicted_workers":       pred_workers,
                "actual_workers":          actual_workers,
                # 天数对比
                "predicted_days":          pred_days,
                "actual_days":             actual_days,
                # 成本对比
                "predicted_cost":          pred_cost,
                "actual_cost":             actual_cost,
                "cost_error_pct":          round(abs(actual_cost - pred_cost) / max(actual_cost, 1) * 100, 2) if actual_cost else None,
                # 备注
                "feedback_remark":         p.get("feedback_remark"),
                # 精度等级
                "accuracy_level":          "优秀" if error_pct <= 5 else "良好" if error_pct <= 10 else "一般" if error_pct <= 20 else "较差",
            })

        # 汇总统计
        if records:
            errs = [r["weight_error_pct"] for r in records]
            avg_err = sum(errs) / len(errs)
            excellent = sum(1 for e in errs if e <= 5)
            good      = sum(1 for e in errs if 5 < e <= 10)
            fair      = sum(1 for e in errs if 10 < e <= 20)
            poor      = sum(1 for e in errs if e > 20)
        else:
            avg_err = excellent = good = fair = poor = 0

        # 分页
        start = (page - 1) * page_size
        paged = records[start: start + page_size]

        return {
            "code": 200,
            "message": "成功",
            "data": paged,
            "total": len(records),
            "page": page,
            "page_size": page_size,
            "summary": {
                "total_reviewed":  len(records),
                "avg_error_pct":   round(avg_err, 2),
                "excellent_count": excellent,
                "good_count":      good,
                "fair_count":      fair,
                "poor_count":      poor,
            },
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"加载反馈复盘失败: {exc}")


@router.get("/model-trend")
async def get_model_trend():
    """
    模型提升趋势：返回所有模型版本的 R² / RMSE 时序数据，用于折线图。
    """
    try:
        models = repo.get_model_list()
        # 按训练时间升序排列
        models_sorted = sorted(
            [m for m in models if m.get("r2_score") is not None],
            key=lambda m: str(m.get("create_time", "")),
        )
        trend = []
        for i, m in enumerate(models_sorted):
            r2 = m.get("r2_score")
            prev_r2 = models_sorted[i - 1].get("r2_score") if i > 0 else None
            improvement = round((r2 - prev_r2) * 100, 2) if (prev_r2 is not None and r2 is not None) else None
            trend.append({
                "version_code":    m.get("version_code"),
                "model_type":      m.get("model_type"),
                "r2_score":        r2,
                "train_rmse":      m.get("train_rmse"),
                "test_rmse":       m.get("test_rmse"),
                "train_data_count": m.get("train_data_count"),
                "create_time":     str(m.get("create_time", "")),
                "is_active":       m.get("is_active"),
                "r2_improvement":  improvement,   # 相比上一版本的提升
            })
        return {"code": 200, "message": "成功", "data": trend}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"加载模型趋势失败: {exc}")


@router.post("/feedback/{prediction_id}", response_model=PredictionFeedbackResponse)
async def record_feedback(prediction_id: str, request: PredictionFeedbackRequest):
    """
    记录预测反馈，用于算法学习和改进
    
    - 获取原始预测数据
    - 记录实际收获数据
    - 调用算法的反馈学习方法
    - 更新分类器权重
    """
    try:
        # 获取原始预测记录
        prediction = repo.get_prediction_by_id(prediction_id)
        if not prediction:
            raise HTTPException(status_code=404, detail="预测不存在")
        
        # 记录反馈到数据库
        success = repo.record_prediction_feedback(
            prediction_id=prediction_id,
            actual_harvest_weight=request.actual_harvest_weight,
            actual_workers=request.actual_workers,
            actual_work_days=request.actual_work_days,
            actual_cost=request.actual_cost,
            feedback_remark=request.feedback_remark,
            update_user_id="admin",
        )
        
        if not success:
            raise HTTPException(status_code=500, detail="记录反馈失败")
        
        # 调用算法的反馈学习方法
        # MySQL 返回的数值字段可能是 decimal.Decimal，统一转 float
        predicted_weight = float(prediction.get("predicted_harvest_weight") or 0)
        actual_weight = float(request.actual_harvest_weight)
        actual_workers = float(request.actual_workers or 0)
        actual_work_days = float(request.actual_work_days or 0)

        # 构造 feature_row 供 SGD partial_fit 使用（从原始预测记录读取特征）
        sgd_feature_row = {
            "fruit_type": prediction.get("fruit_type", "orange"),
            "season": prediction.get("season", "autumn"),
            "terrain_type": prediction.get("terrain_type", "plain"),
            "worker_skill_level": prediction.get("worker_skill_level", "medium"),
            "urgency": prediction.get("urgency", "normal"),
            "weather_condition": (
                (prediction.get("algorithm_summary") or {}).get("weather_condition")
                or prediction.get("weather_condition")
                or "sunny"
            ),
            "requested_weight": float(prediction.get("target_weight") or actual_weight),
        }

        algorithm.record_prediction_feedback(
            prediction_id=prediction_id,
            actual_value=actual_weight,
            predicted_value=predicted_weight,
            actual_workers=actual_workers,
            actual_work_days=actual_work_days,
            feature_row=sgd_feature_row,
        )
        
        # 计算误差
        error = abs(actual_weight - predicted_weight)
        error_rate = (error / max(actual_weight, 1.0)) * 100

        # ── 自动重训练 ─────────────────────────────────────────────
        auto_retrained = False
        new_r2: float | None = None
        old_r2: float | None = None
        auto_retrain_msg = ""
        try:
            history_data = repo.get_harvest_history()
            # history_data 里已过滤 actual_harvest_weight IS NOT NULL
            # 只统计来自预测反馈的那部分（有 actual_workers + actual_work_days）
            feedback_rows = [
                r for r in history_data
                if (r.get("actual_weight") or r.get("actual_harvest_weight"))
                and r.get("actual_workers") and r.get("actual_work_days")
            ]
            if len(feedback_rows) >= 5:
                # 取当前激活模型的 R²
                models = repo.get_model_list()
                active = [m for m in models if m.get("is_active")]
                if active:
                    old_r2 = active[0].get("r2_score")

                model_info = algorithm.train_model(
                    data_source="database",
                    hyper_params={},
                    model_type="sciw",
                    history_data=history_data,
                )
                new_r2 = model_info.get("r2_score")
                # 新模型 R² 不低于旧模型 0.02 以上才激活（允许少量波动）
                should_activate = new_r2 is None or old_r2 is None or new_r2 >= (old_r2 - 0.02)
                repo.create_model_version(**model_info, is_active=should_activate)
                auto_retrained = True
                if should_activate:
                    auto_retrain_msg = (
                        f"已自动重训练并激活新模型（R²: {old_r2} → {new_r2}，"
                        f"训练样本 {model_info.get('train_data_count')} 条）"
                    )
                else:
                    auto_retrain_msg = (
                        f"已重训练但未激活（新 R²={new_r2} 低于旧 R²={old_r2}，保留原模型）"
                    )
            else:
                auto_retrain_msg = f"当前有效反馈 {len(feedback_rows)} 条，满 5 条后将自动重训练"
        except Exception as exc:
            auto_retrain_msg = f"自动重训练跳过：{exc}"
        # ───────────────────────────────────────────────────────────

        # 获取更新后的预测记录
        updated_prediction = repo.get_prediction_by_id(prediction_id)

        return PredictionFeedbackResponse(
            code=200,
            message="反馈记录成功",
            data={
                "prediction_id": prediction_id,
                "predicted_weight": predicted_weight,
                "actual_weight": actual_weight,
                "error": round(error, 2),
                "error_rate": round(error_rate, 2),
                "ensemble_size": len(algorithm.ensemble_classifiers),
                "drift_detected": False,
                "feedback_remark": request.feedback_remark,
                "auto_retrained": auto_retrained,
                "auto_retrain_msg": auto_retrain_msg,
                "old_r2": old_r2,
                "new_r2": new_r2,
                "updated_prediction": updated_prediction,
            },
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"记录反馈失败: {exc}")
