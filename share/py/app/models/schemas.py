from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, model_validator


class FruitDemand(BaseModel):
    fruit_type: str = Field(..., description="Fruit type")
    weight: float = Field(..., gt=0, description="Weight in kg")


class PredictionRequest(BaseModel):
    prediction_no: Optional[str] = Field(None, description="Prediction no")
    prediction_name: str = Field(..., min_length=1, description="Prediction name")
    prediction_mode: str = Field(..., description="Prediction mode: target/budget/demand")
    target_weight: Optional[float] = Field(None, gt=0, description="Target weight")
    budget: Optional[float] = Field(None, gt=0, description="Budget")
    size_demands: Optional[List[FruitDemand]] = Field(None, description="Size demands")
    fruit_type: str = Field(..., min_length=1, description="Main fruit type")
    season: Optional[str] = Field(None, description="Season; auto-detected from system date when omitted")
    terrain_type: Optional[str] = Field("plain", description="Terrain type")
    worker_skill_level: Optional[str] = Field("medium", description="Worker skill level")
    urgency: Optional[str] = Field("normal", description="Urgency")
    weather_condition: Optional[str] = Field(None, description="Weather condition; auto-detected from weather API when omitted")
    city: Optional[str] = Field(None, description="City used for weather lookup, default from config when omitted")

    @model_validator(mode="before")
    @classmethod
    def normalize_demand_aliases(cls, data):
        if isinstance(data, dict) and "size_demands" not in data and "fruit_demands" in data:
            data = {**data, "size_demands": data.get("fruit_demands")}
        return data

    @model_validator(mode="after")
    def validate_mode_fields(self):
        if self.prediction_mode == "target" and self.target_weight is None:
            raise ValueError("target_weight is required for target mode")
        if self.prediction_mode == "budget" and self.budget is None:
            raise ValueError("budget is required for budget mode")
        if self.prediction_mode == "demand" and not self.size_demands:
            raise ValueError("size_demands is required for demand mode")
        return self


class PredictionUpdateRequest(PredictionRequest):
    prediction_no: Optional[str] = Field(None, description="Prediction no cannot be changed during update")


class PredictionIssueRequest(BaseModel):
    issued_to: str = Field(..., min_length=1, description="Issued to")
    issued_remark: Optional[str] = Field(None, description="Issued remark")


class PredictionData(BaseModel):
    prediction_id: str
    prediction_no: str
    prediction_name: str
    prediction_mode: str
    target_weight: Optional[float] = None
    budget: Optional[float] = None
    size_demands: Optional[List[FruitDemand]] = None
    fruit_type: str
    season: Optional[str] = None
    terrain_type: Optional[str] = None
    worker_skill_level: Optional[str] = None
    urgency: Optional[str] = None
    predicted_harvest_weight: float
    predicted_harvest_count: int
    predicted_workers: int
    predicted_work_days: float
    predicted_daily_workers: int
    total_cost: float
    labor_cost: float
    material_cost: float
    transport_cost: float
    worker_breakdown: Optional[Dict[str, int]] = None
    cost_breakdown: Optional[Dict[str, float]] = None
    fruit_breakdown: Optional[Dict[str, float]] = None
    confidence_lower: Optional[float] = None
    confidence_upper: Optional[float] = None
    algorithm_summary: Optional[Dict[str, Any]] = None
    prediction_status: str
    issued_to: Optional[str] = None
    issued_time: Optional[datetime] = None
    issued_remark: Optional[str] = None
    create_user_id: str
    create_time: datetime
    update_user_id: Optional[str] = None
    update_time: Optional[datetime] = None
    approve_user_id: Optional[str] = None
    approve_time: Optional[datetime] = None


class PredictionResponse(BaseModel):
    code: int
    message: str
    data: PredictionData


class PredictionListResponse(BaseModel):
    code: int
    message: str
    data: List[PredictionData]
    total: int
    page: int
    page_size: int


class PredictionDetailResponse(BaseModel):
    code: int
    message: str
    data: PredictionData


class ModelTrainRequest(BaseModel):
    data_source: str = Field(..., description="Training data source")
    hyper_params: Dict[str, Any] = Field(default_factory=dict, description="Hyper parameters")
    model_type: str = Field("sciw", description="Model type")


class ModelTrainResponse(BaseModel):
    code: int
    message: str
    data: Dict[str, Any]


class PredictionFeedbackRequest(BaseModel):
    prediction_id: str = Field(..., description="Prediction ID")
    actual_harvest_weight: float = Field(..., gt=0, description="Actual harvest weight in kg")
    actual_workers: Optional[int] = Field(None, gt=0, description="Actual workers used")
    actual_work_days: Optional[int] = Field(None, gt=0, description="Actual work days")
    actual_cost: Optional[float] = Field(None, gt=0, description="Actual total cost")
    feedback_remark: Optional[str] = Field(None, description="Feedback remark")


class PredictionFeedbackResponse(BaseModel):
    code: int
    message: str
    data: Dict[str, Any]
