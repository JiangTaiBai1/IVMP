from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class GNNPredictRequest(BaseModel):
    field_id: str = Field(..., description="Field ID")
    crop_id: str = Field(..., description="Crop ID")
    target_date: str = Field(..., description="Target date in ISO format YYYY-MM-DD")
    weather_forecast: Optional[List[Dict[str, Any]]] = Field(
        None, description="Optional list of weather forecast records"
    )


class GNNPredictData(BaseModel):
    expected: float = Field(..., description="Expected yield in kg")
    p10: float = Field(..., description="10th percentile yield in kg")
    p90: float = Field(..., description="90th percentile yield in kg")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score [0.0, 1.0]")
    unknown_crop_inference: bool = Field(..., description="Whether unknown crop inference was used")
    uncertainty_source: str = Field(..., description="Source of uncertainty estimate")
    suggestions: List[str] = Field(..., description="Actionable suggestions")


class GNNPredictResponse(BaseModel):
    code: int = 200
    message: str = "success"
    data: GNNPredictData


class GNNTrainRequest(BaseModel):
    data_dir: str = Field(..., description="Path to directory containing training CSV files")
    epochs: Optional[int] = Field(None, description="Total epochs split between pretrain and finetune")
    lambda_: Optional[float] = Field(None, description="Loss weight for interval loss (default 0.1)")
    mask_ratio: Optional[float] = Field(None, description="Fraction of nodes to mask during pretraining (default 0.2)")


class GNNTrainData(BaseModel):
    version_code: str = Field(..., description="Unique version identifier for the trained model")
    status: str = Field(..., description="Training status")
    train_loss: float = Field(..., description="Final training loss")
    epochs: int = Field(..., description="Number of epochs completed")
    node_counts: Dict[str, int] = Field(..., description="Count of each node type in the graph")


class GNNTrainResponse(BaseModel):
    code: int = 200
    message: str = "success"
    data: GNNTrainData


class GNNStatusResponse(BaseModel):
    model_loaded: bool = Field(..., description="Whether the GNN model is currently loaded")
    last_trained_at: Optional[str] = Field(None, description="ISO 8601 timestamp of last training, or null")
    version_code: Optional[str] = Field(None, description="Version code from training_meta.json, or null")
    best_r2: Optional[float] = Field(None, description="Best R² achieved during training")


class GNNEvaluateResponse(BaseModel):
    code: int = 200
    message: str = "success"
    data: Dict[str, Any] = Field(..., description="Evaluation metrics: r2, rmse, mae, val_size, train_size")


class GNNFeedbackSyncRequest(BaseModel):
    data_dir: str = Field(..., description="Path to data directory for retraining after feedback sync")
    retrain: bool = Field(False, description="Whether to retrain after syncing feedback")
