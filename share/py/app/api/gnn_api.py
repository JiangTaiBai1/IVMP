"""
GNN FastAPI 路由模块（v2），挂载于 /api/gnn 前缀。

端点：
  POST /predict        - 带置信区间的产量预测
  POST /train          - 模型训练
  GET  /status         - 模型状态查询
  GET  /evaluate       - 验证集评估（R²/RMSE/MAE）
  POST /feedback/sync  - 反馈闭环：从数据库同步反馈并可选重训
"""

import logging
from pathlib import Path
from typing import Optional

import pandas as pd
from fastapi import APIRouter, HTTPException

from app.models.gnn_schemas import (
    GNNEvaluateResponse,
    GNNFeedbackSyncRequest,
    GNNPredictData,
    GNNPredictRequest,
    GNNPredictResponse,
    GNNStatusResponse,
    GNNTrainData,
    GNNTrainRequest,
    GNNTrainResponse,
)

logger = logging.getLogger(__name__)
router = APIRouter()

_service: Optional["GNNPredictionService"] = None  # type: ignore


def get_service() -> "GNNPredictionService":  # type: ignore
    global _service
    if _service is None:
        try:
            from app.services.gnn.gnn_service import GNNPredictionService
            _service = GNNPredictionService()
        except ImportError as e:
            raise HTTPException(status_code=503, detail=str(e))
    return _service


_REQUIRED_CSV_FILES = [
    "fields.csv", "crops.csv", "daily_harvest.csv",
    "daily_weather.csv", "edges_planted.csv",
]


# ── POST /predict ─────────────────────────────────────────────────────

@router.post("/predict", response_model=GNNPredictResponse)
async def gnn_predict(request: GNNPredictRequest):
    try:
        service = get_service()
        weather_df: Optional[pd.DataFrame] = None
        if request.weather_forecast:
            weather_df = pd.DataFrame(request.weather_forecast)

        result = service.predict_raw(
            field_id=request.field_id,
            crop_id=request.crop_id,
            target_date=request.target_date,
            weather_forecast_df=weather_df,
        )
        return GNNPredictResponse(data=GNNPredictData(**result))

    except KeyError as e:
        raise HTTPException(status_code=404, detail=f"field_id 不存在: {e}")
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        logger.error("GNN predict 异常", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


# ── POST /train ───────────────────────────────────────────────────────

@router.post("/train", response_model=GNNTrainResponse)
async def gnn_train(request: GNNTrainRequest):
    try:
        data_dir = Path(request.data_dir)
        missing  = [f for f in _REQUIRED_CSV_FILES if not (data_dir / f).exists()]
        if missing:
            raise HTTPException(status_code=400, detail=f"缺少必要 CSV 文件: {missing}")

        from app.services.gnn.data_pipeline import DataPipeline
        from app.services.gnn.phenology_model import PhenologyModel

        pipeline = DataPipeline(data_dir=data_dir)
        dfs = pipeline.load_all()

        if dfs.maturity_missing:
            pm = PhenologyModel()
            maturity_df = pm.generate_all_maturity(
                dfs.weather_df, dfs.edges_planted_df, dfs.crops_df
            )
        else:
            maturity_df = dfs.maturity_df

        if request.epochs is not None:
            pretrain_epochs = max(5, request.epochs // 4)
            finetune_epochs = request.epochs - pretrain_epochs
        else:
            pretrain_epochs = 15
            finetune_epochs = 50

        service = get_service()
        result  = service.train_raw(
            fields_df=dfs.fields_df, crops_df=dfs.crops_df,
            time_df=dfs.time_df, workers_df=dfs.workers_df,
            records_df=dfs.records_df, edges_planted_df=dfs.edges_planted_df,
            maturity_df=maturity_df,
            pretrain_epochs=pretrain_epochs,
            finetune_epochs=finetune_epochs,
        )
        return GNNTrainResponse(data=GNNTrainData(**result))

    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error("GNN train 异常", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


# ── GET /status ───────────────────────────────────────────────────────

@router.get("/status", response_model=GNNStatusResponse)
async def gnn_status():
    try:
        service = get_service()
        status  = service.get_status()
        return GNNStatusResponse(
            model_loaded=status["model_loaded"],
            last_trained_at=status["last_trained_at"],
            version_code=status["version_code"],
            best_r2=status.get("best_r2"),
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error("GNN status 异常", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


# ── GET /evaluate ─────────────────────────────────────────────────────

@router.get("/evaluate", response_model=GNNEvaluateResponse)
async def gnn_evaluate(data_dir: str, val_ratio: float = 0.2):
    """
    在验证集上评估模型，返回 R²、RMSE、MAE。

    Query params:
      data_dir:  CSV 数据目录路径
      val_ratio: 验证集比例（默认 0.2，按时间切分）
    """
    try:
        service = get_service()
        if service.model is None:
            raise HTTPException(status_code=503, detail="模型未加载，请先训练")

        from app.services.gnn.data_pipeline import DataPipeline
        pipeline = DataPipeline(data_dir=Path(data_dir))
        dfs = pipeline.load_all()

        metrics = service.evaluate(
            records_df=dfs.harvest_df,
            val_ratio=val_ratio,
        )
        return GNNEvaluateResponse(data=metrics)

    except HTTPException:
        raise
    except Exception as e:
        logger.error("GNN evaluate 异常", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


# ── POST /feedback/sync ───────────────────────────────────────────────

@router.post("/feedback/sync")
async def gnn_feedback_sync(request: GNNFeedbackSyncRequest):
    """
    从数据库拉取反馈记录，追加到训练数据，可选触发重训。

    反馈闭环流程：
      1. 从 PredictionRepository 获取已完成且有真实采摘量的记录
      2. 调用 sync_feedback_to_records() 合并到 records_df
      3. 若 retrain=True，触发增量重训
    """
    try:
        service = get_service()
        data_dir = Path(request.data_dir)

        # 拉取数据库反馈
        feedback_records = []
        try:
            from app.database.repository import PredictionRepository
            repo = PredictionRepository()
            feedback_records = repo.get_harvest_history(limit=500)
            logger.info("从数据库拉取反馈记录 %d 条", len(feedback_records))
        except Exception as e:
            logger.warning("数据库反馈拉取失败（跳过）: %s", e)

        if not request.retrain:
            return {
                "code": 200,
                "message": "反馈同步完成（未触发重训）",
                "feedback_count": len(feedback_records),
            }

        # 重训
        from app.services.gnn.data_pipeline import DataPipeline
        from app.services.gnn.phenology_model import PhenologyModel

        pipeline = DataPipeline(data_dir=data_dir)
        dfs = pipeline.load_all()

        # 合并反馈
        merged_records = service.sync_feedback_to_records(
            feedback_records=feedback_records,
            existing_records_df=dfs.records_df,
        )

        maturity_df = dfs.maturity_df
        if dfs.maturity_missing:
            pm = PhenologyModel()
            maturity_df = pm.generate_all_maturity(
                dfs.weather_df, dfs.edges_planted_df, dfs.crops_df
            )

        result = service.train_raw(
            fields_df=dfs.fields_df, crops_df=dfs.crops_df,
            time_df=dfs.time_df, workers_df=dfs.workers_df,
            records_df=merged_records, edges_planted_df=dfs.edges_planted_df,
            maturity_df=maturity_df,
        )

        return {
            "code":           200,
            "message":        "反馈同步并重训完成",
            "feedback_count": len(feedback_records),
            "train_result":   result,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error("GNN feedback sync 异常", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
