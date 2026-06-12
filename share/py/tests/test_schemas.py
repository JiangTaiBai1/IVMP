"""Tests for schemas.py and gnn_schemas.py — Pydantic model validation."""

import os
import sys

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "app"))
from models.schemas import (
    FruitDemand,
    PredictionRequest,
    PredictionIssueRequest,
    PredictionData,
    PredictionResponse,
    PredictionListResponse,
    ModelTrainRequest,
    PredictionFeedbackRequest,
)
from models.gnn_schemas import (
    GNNPredictRequest,
    GNNPredictData,
    GNNPredictResponse,
    GNNTrainRequest,
    GNNTrainData,
    GNNTrainResponse,
    GNNStatusResponse,
    GNNFeedbackSyncRequest,
)


# ---------------------------------------------------------------------------
# FruitDemand
# ---------------------------------------------------------------------------

class TestFruitDemand:
    def test_valid(self):
        d = FruitDemand(fruit_type="apple", weight=100.0)
        assert d.fruit_type == "apple"
        assert d.weight == 100.0

    def test_weight_must_be_positive(self):
        with pytest.raises(Exception):
            FruitDemand(fruit_type="apple", weight=-1)

    def test_weight_zero_invalid(self):
        with pytest.raises(Exception):
            FruitDemand(fruit_type="apple", weight=0)


# ---------------------------------------------------------------------------
# PredictionRequest — mode-specific validation
# ---------------------------------------------------------------------------

class TestPredictionRequest:
    def _base(self, **overrides):
        data = {
            "prediction_name": "Test",
            "prediction_mode": "target",
            "target_weight": 100.0,
            "fruit_type": "apple",
        }
        data.update(overrides)
        return data

    def test_valid_target_mode(self):
        req = PredictionRequest(**self._base())
        assert req.prediction_mode == "target"
        assert req.target_weight == 100.0

    def test_target_mode_requires_weight(self):
        with pytest.raises(Exception):
            PredictionRequest(**self._base(target_weight=None))

    def test_valid_budget_mode(self):
        req = PredictionRequest(**self._base(prediction_mode="budget", budget=5000.0))
        assert req.budget == 5000.0

    def test_budget_mode_requires_budget(self):
        with pytest.raises(Exception):
            PredictionRequest(
                **self._base(prediction_mode="budget", target_weight=None)
            )

    def test_valid_demand_mode(self):
        demands = [{"fruit_type": "apple", "weight": 50}]
        req = PredictionRequest(
            **self._base(prediction_mode="demand", size_demands=demands)
        )
        assert len(req.size_demands) == 1

    def test_demand_mode_requires_demands(self):
        with pytest.raises(Exception):
            PredictionRequest(
                **self._base(prediction_mode="demand", target_weight=None)
            )

    def test_fruit_demands_alias(self):
        """fruit_demands should be aliased to size_demands."""
        raw = {
            "prediction_name": "Alias test",
            "prediction_mode": "demand",
            "fruit_type": "grape",
            "fruit_demands": [{"fruit_type": "grape", "weight": 200}],
        }
        req = PredictionRequest(**raw)
        assert req.size_demands is not None
        assert len(req.size_demands) == 1

    def test_defaults(self):
        req = PredictionRequest(**self._base())
        assert req.terrain_type == "plain"
        assert req.worker_skill_level == "medium"
        assert req.urgency == "normal"

    def test_empty_prediction_name_rejected(self):
        with pytest.raises(Exception):
            PredictionRequest(**self._base(prediction_name=""))

    def test_empty_fruit_type_rejected(self):
        with pytest.raises(Exception):
            PredictionRequest(**self._base(fruit_type=""))


# ---------------------------------------------------------------------------
# PredictionIssueRequest
# ---------------------------------------------------------------------------

class TestPredictionIssueRequest:
    def test_valid(self):
        r = PredictionIssueRequest(issued_to="user-1")
        assert r.issued_to == "user-1"

    def test_empty_issued_to_rejected(self):
        with pytest.raises(Exception):
            PredictionIssueRequest(issued_to="")


# ---------------------------------------------------------------------------
# ModelTrainRequest
# ---------------------------------------------------------------------------

class TestModelTrainRequest:
    def test_defaults(self):
        r = ModelTrainRequest(data_source="s3://bucket/data")
        assert r.model_type == "sciw"
        assert r.hyper_params == {}


# ---------------------------------------------------------------------------
# PredictionFeedbackRequest
# ---------------------------------------------------------------------------

class TestPredictionFeedbackRequest:
    def test_valid(self):
        r = PredictionFeedbackRequest(prediction_id="P1", actual_harvest_weight=500)
        assert r.actual_harvest_weight == 500

    def test_weight_must_be_positive(self):
        with pytest.raises(Exception):
            PredictionFeedbackRequest(prediction_id="P1", actual_harvest_weight=0)


# ---------------------------------------------------------------------------
# GNN schemas
# ---------------------------------------------------------------------------

class TestGNNPredictRequest:
    def test_valid(self):
        r = GNNPredictRequest(field_id="F1", crop_id="C1", target_date="2026-01-01")
        assert r.field_id == "F1"

    def test_optional_weather(self):
        r = GNNPredictRequest(
            field_id="F1",
            crop_id="C1",
            target_date="2026-06-01",
            weather_forecast=[{"temp": 30}],
        )
        assert r.weather_forecast is not None


class TestGNNPredictData:
    def test_confidence_bounds(self):
        with pytest.raises(Exception):
            GNNPredictData(
                expected=100, p10=80, p90=120, confidence=1.5,
                unknown_crop_inference=False, uncertainty_source="mc",
                suggestions=[]
            )

    def test_valid(self):
        d = GNNPredictData(
            expected=100, p10=80, p90=120, confidence=0.85,
            unknown_crop_inference=False, uncertainty_source="ensemble",
            suggestions=["water more"],
        )
        assert d.confidence == 0.85


class TestGNNTrainRequest:
    def test_defaults(self):
        r = GNNTrainRequest(data_dir="/data")
        assert r.epochs is None
        assert r.lambda_ is None


class TestGNNStatusResponse:
    def test_unloaded_model(self):
        r = GNNStatusResponse(model_loaded=False)
        assert r.last_trained_at is None
        assert r.best_r2 is None


class TestGNNFeedbackSyncRequest:
    def test_defaults(self):
        r = GNNFeedbackSyncRequest(data_dir="/data")
        assert r.retrain is False
