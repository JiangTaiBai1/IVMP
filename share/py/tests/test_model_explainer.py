"""Tests for model_explainer.py — ModelExplainer and PerformanceMonitor."""

import os
import sys

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "app"))
from services.model_explainer import ModelExplainer, PerformanceMonitor


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _base_feature_row(**overrides):
    row = {
        "fruit_type": "apple",
        "season": "autumn",
        "terrain_type": "plain",
        "worker_skill_level": "medium",
        "weather_condition": "sunny",
        "urgency": "normal",
        "requested_weight": 1000,
    }
    row.update(overrides)
    return row


def _base_prediction_result(**overrides):
    result = {
        "prediction_id": "test-001",
        "predicted_harvest_weight": 1000,
        "confidence_lower": 900,
        "confidence_upper": 1100,
        "total_cost": 5000,
    }
    result.update(overrides)
    return result


def _base_algorithm_summary(**overrides):
    summary = {
        "sgd_feedback_count": 60,
        "ensemble_size": 3,
        "drift_info": {"drift_detected": False},
        "sgd_running_mae": 0.5,
        "sgd_stage": "adaptive",
    }
    summary.update(overrides)
    return summary


# ---------------------------------------------------------------------------
# ModelExplainer._calculate_feature_importance
# ---------------------------------------------------------------------------

class TestFeatureImportance:
    def test_returns_all_expected_keys(self):
        exp = ModelExplainer()
        imp = exp._calculate_feature_importance(
            _base_feature_row(), _base_algorithm_summary()
        )
        assert "fruit_type" in imp
        assert "season" in imp
        assert "weather_condition" in imp

    def test_values_sum_to_one(self):
        exp = ModelExplainer()
        imp = exp._calculate_feature_importance(
            _base_feature_row(), _base_algorithm_summary()
        )
        assert sum(imp.values()) == pytest.approx(1.0, abs=0.01)

    def test_rainy_weather_boosts_weather_importance(self):
        exp = ModelExplainer()
        sunny_imp = exp._calculate_feature_importance(
            _base_feature_row(weather_condition="sunny"),
            _base_algorithm_summary(),
        )
        rainy_imp = exp._calculate_feature_importance(
            _base_feature_row(weather_condition="rainy"),
            _base_algorithm_summary(),
        )
        assert rainy_imp["weather_condition"] > sunny_imp["weather_condition"]

    def test_high_feedback_shifts_importance(self):
        exp = ModelExplainer()
        low_fb = exp._calculate_feature_importance(
            _base_feature_row(), _base_algorithm_summary(sgd_feedback_count=10)
        )
        high_fb = exp._calculate_feature_importance(
            _base_feature_row(), _base_algorithm_summary(sgd_feedback_count=200)
        )
        assert high_fb["historical_performance"] > low_fb["historical_performance"]


# ---------------------------------------------------------------------------
# ModelExplainer._analyze_prediction_confidence
# ---------------------------------------------------------------------------

class TestPredictionConfidence:
    def test_confidence_within_bounds(self):
        exp = ModelExplainer()
        analysis = exp._analyze_prediction_confidence(
            _base_prediction_result(), _base_algorithm_summary()
        )
        assert 0.1 <= analysis["overall_confidence"] <= 1.0

    def test_drift_reduces_confidence(self):
        exp = ModelExplainer()
        no_drift = exp._analyze_prediction_confidence(
            _base_prediction_result(),
            _base_algorithm_summary(drift_info={"drift_detected": False}),
        )
        with_drift = exp._analyze_prediction_confidence(
            _base_prediction_result(),
            _base_algorithm_summary(drift_info={"drift_detected": True}),
        )
        assert with_drift["overall_confidence"] < no_drift["overall_confidence"]

    def test_confidence_level_label(self):
        exp = ModelExplainer()
        analysis = exp._analyze_prediction_confidence(
            _base_prediction_result(),
            _base_algorithm_summary(sgd_feedback_count=200, sgd_running_mae=0.0),
        )
        assert analysis["confidence_level"] in ("高", "中", "低")


# ---------------------------------------------------------------------------
# ModelExplainer._analyze_risk_factors
# ---------------------------------------------------------------------------

class TestRiskFactors:
    def test_no_risk_for_ideal_conditions(self):
        exp = ModelExplainer()
        risks = exp._analyze_risk_factors(
            _base_feature_row(), _base_prediction_result()
        )
        assert len(risks) == 0

    def test_stormy_weather_adds_risk(self):
        exp = ModelExplainer()
        risks = exp._analyze_risk_factors(
            _base_feature_row(weather_condition="stormy"),
            _base_prediction_result(),
        )
        weather_risks = [r for r in risks if r["type"] == "天气风险"]
        assert len(weather_risks) == 1
        assert weather_risks[0]["level"] == "高"

    def test_mountain_terrain_adds_risk(self):
        exp = ModelExplainer()
        risks = exp._analyze_risk_factors(
            _base_feature_row(terrain_type="mountain"),
            _base_prediction_result(),
        )
        terrain_risks = [r for r in risks if r["type"] == "地形风险"]
        assert len(terrain_risks) == 1

    def test_low_skill_adds_risk(self):
        exp = ModelExplainer()
        risks = exp._analyze_risk_factors(
            _base_feature_row(worker_skill_level="low"),
            _base_prediction_result(),
        )
        skill_risks = [r for r in risks if r["type"] == "人力风险"]
        assert len(skill_risks) == 1

    def test_large_weight_adds_scale_risk(self):
        exp = ModelExplainer()
        risks = exp._analyze_risk_factors(
            _base_feature_row(),
            _base_prediction_result(predicted_harvest_weight=20000),
        )
        scale_risks = [r for r in risks if r["type"] == "规模风险"]
        assert len(scale_risks) == 1

    def test_high_cost_adds_cost_risk(self):
        exp = ModelExplainer()
        risks = exp._analyze_risk_factors(
            _base_feature_row(),
            _base_prediction_result(total_cost=100000),
        )
        cost_risks = [r for r in risks if r["type"] == "成本风险"]
        assert len(cost_risks) == 1


# ---------------------------------------------------------------------------
# ModelExplainer._identify_key_factors
# ---------------------------------------------------------------------------

class TestKeyFactors:
    def test_returns_at_most_five(self):
        exp = ModelExplainer()
        imp = exp._calculate_feature_importance(
            _base_feature_row(), _base_algorithm_summary()
        )
        factors = exp._identify_key_factors(_base_feature_row(), imp)
        assert len(factors) <= 5

    def test_sorted_by_importance(self):
        exp = ModelExplainer()
        imp = exp._calculate_feature_importance(
            _base_feature_row(), _base_algorithm_summary()
        )
        factors = exp._identify_key_factors(_base_feature_row(), imp)
        importances = [f["importance"] for f in factors]
        assert importances == sorted(importances, reverse=True)


# ---------------------------------------------------------------------------
# ModelExplainer._get_model_status
# ---------------------------------------------------------------------------

class TestModelStatus:
    @pytest.mark.parametrize(
        "count,expected",
        [(0, "新建"), (25, "初期"), (60, "发展中"), (200, "成熟")],
    )
    def test_maturity_levels(self, count, expected):
        exp = ModelExplainer()
        status = exp._get_model_status(
            _base_algorithm_summary(sgd_feedback_count=count)
        )
        assert status["maturity_level"] == expected


# ---------------------------------------------------------------------------
# ModelExplainer.explain_prediction (integration)
# ---------------------------------------------------------------------------

class TestExplainPrediction:
    def test_full_explanation_structure(self):
        exp = ModelExplainer()
        explanation = exp.explain_prediction(
            _base_prediction_result(),
            _base_feature_row(),
            _base_algorithm_summary(),
        )
        assert "feature_importance" in explanation
        assert "confidence_analysis" in explanation
        assert "key_factors" in explanation
        assert "risk_factors" in explanation
        assert "improvement_suggestions" in explanation
        assert "model_status" in explanation
        assert "explanation_summary" in explanation

    def test_explanation_stored_in_history(self):
        exp = ModelExplainer()
        exp.explain_prediction(
            _base_prediction_result(),
            _base_feature_row(),
            _base_algorithm_summary(),
        )
        assert len(exp.explanation_history) == 1


# ---------------------------------------------------------------------------
# ModelExplainer._generate_improvement_suggestions
# ---------------------------------------------------------------------------

class TestImprovementSuggestions:
    def test_max_five_suggestions(self):
        exp = ModelExplainer()
        suggestions = exp._generate_improvement_suggestions(
            _base_feature_row(weather_condition="stormy", worker_skill_level="low", urgency="urgent"),
            _base_prediction_result(
                confidence_lower=100, confidence_upper=900, predicted_harvest_weight=500
            ),
            [{"level": "高"}, {"level": "高"}],
        )
        assert len(suggestions) <= 5

    def test_stormy_weather_suggestion(self):
        exp = ModelExplainer()
        suggestions = exp._generate_improvement_suggestions(
            _base_feature_row(weather_condition="stormy"),
            _base_prediction_result(),
            [],
        )
        assert any("天气" in s or "缓冲" in s for s in suggestions)


# ---------------------------------------------------------------------------
# ModelExplainer._describe_feature_impact
# ---------------------------------------------------------------------------

class TestDescribeFeatureImpact:
    def test_known_pair(self):
        exp = ModelExplainer()
        desc = exp._describe_feature_impact("season", "autumn")
        assert "秋季" in desc

    def test_unknown_pair_fallback(self):
        exp = ModelExplainer()
        desc = exp._describe_feature_impact("unknown_feat", "xyz")
        assert "unknown_feat" in desc


# ---------------------------------------------------------------------------
# ModelExplainer._get_feature_category
# ---------------------------------------------------------------------------

class TestFeatureCategory:
    def test_known_category(self):
        exp = ModelExplainer()
        assert exp._get_feature_category("fruit_type") == "产品特性"
        assert exp._get_feature_category("season") == "时间因素"

    def test_unknown_category(self):
        exp = ModelExplainer()
        assert exp._get_feature_category("something_random") == "其他"


# ---------------------------------------------------------------------------
# PerformanceMonitor
# ---------------------------------------------------------------------------

class TestPerformanceMonitor:
    def test_initial_state(self):
        mon = PerformanceMonitor()
        assert len(mon.metrics_history) == 0

    def test_record_prediction_metrics(self):
        mon = PerformanceMonitor()
        result = mon.record_prediction_metrics(
            prediction_time=0.05,
            prediction_result=_base_prediction_result(),
            algorithm_summary=_base_algorithm_summary(),
        )
        assert len(mon.metrics_history) == 1
        assert result is not None
