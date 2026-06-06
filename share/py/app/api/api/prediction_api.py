from typing import Optional

from fastapi import APIRouter, HTTPException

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


@router.post("/predict", response_model=PredictionResponse)
async def create_prediction(request: PredictionRequest):
    try:
        request_dict = request.model_dump()
        result = algorithm.predict(
            mode=request.prediction_mode,
            target_weight=request.target_weight,
            budget=request.budget,
            fruit_demands=[item.model_dump() for item in request.fruit_demands or []],
            fruit_type=request.fruit_type,
            season=request.season,
            terrain_type=request.terrain_type,
            worker_skill_level=request.worker_skill_level,
            urgency=request.urgency,
        )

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
        result = algorithm.predict(
            mode=request.prediction_mode,
            target_weight=request.target_weight,
            budget=request.budget,
            fruit_demands=[item.model_dump() for item in request.fruit_demands or []],
            fruit_type=request.fruit_type,
            season=request.season,
            terrain_type=request.terrain_type,
            worker_skill_level=request.worker_skill_level,
            urgency=request.urgency,
        )
        return {
            "code": 200,
            "message": "预览成功",
            "data": {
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
        result = algorithm.predict(
            mode=request.prediction_mode,
            target_weight=request.target_weight,
            budget=request.budget,
            fruit_demands=[item.model_dump() for item in request.fruit_demands or []],
            fruit_type=request.fruit_type,
            season=request.season,
            terrain_type=request.terrain_type,
            worker_skill_level=request.worker_skill_level,
            urgency=request.urgency,
        )
        repo.update_prediction(
            prediction_id=prediction_id,
            prediction_name=request.prediction_name,
            prediction_mode=request.prediction_mode,
            target_weight=request.target_weight,
            budget=request.budget,
            fruit_demands=[item.model_dump() for item in request.fruit_demands or []],
            fruit_type=request.fruit_type,
            season=request.season,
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
        
        algorithm.record_prediction_feedback(
            prediction_id=prediction_id,
            actual_value=actual_weight,
            predicted_value=predicted_weight,
        )
        
        # 计算误差
        error = abs(actual_weight - predicted_weight)
        error_rate = (error / max(actual_weight, 1.0)) * 100
        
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
                "drift_detected": False,  # 可以从算法中获取
                "feedback_remark": request.feedback_remark,
                "updated_prediction": updated_prediction,
            },
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"记录反馈失败: {exc}")
