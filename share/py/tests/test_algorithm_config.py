"""Tests for algorithm_config.py — dataclass configs and ConfigManager."""

import json
import os
import sys
import tempfile

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "app"))
from services.algorithm_config import (
    SGDConfig,
    EnsembleConfig,
    DriftDetectionConfig,
    DataValidationConfig,
    PerformanceConfig,
    FeatureEngineeringConfig,
    AlgorithmConfig,
    ConfigManager,
)


# ---------------------------------------------------------------------------
# Dataclass defaults
# ---------------------------------------------------------------------------

class TestSGDConfig:
    def test_defaults(self):
        c = SGDConfig()
        assert c.base_learning_rate == 0.01
        assert c.l2_reg == 0.001
        assert c.min_samples_start == 20
        assert c.lr_increase_factor == 1.1

    def test_custom_values(self):
        c = SGDConfig(base_learning_rate=0.05, min_samples_start=50)
        assert c.base_learning_rate == 0.05
        assert c.min_samples_start == 50


class TestEnsembleConfig:
    def test_default_classifier_weights(self):
        c = EnsembleConfig()
        assert "heuristic" in c.classifier_type_weights
        assert c.classifier_type_weights["xgboost"] == 1.8

    def test_custom_classifier_weights(self):
        w = {"custom": 2.0}
        c = EnsembleConfig(classifier_type_weights=w)
        assert c.classifier_type_weights == w


class TestDriftDetectionConfig:
    def test_default_feedback_confidence_rates(self):
        c = DriftDetectionConfig()
        assert "100+" in c.feedback_confidence_boost_rates
        assert c.confidence_base == 0.7


class TestDataValidationConfig:
    def test_default_valid_modes(self):
        c = DataValidationConfig()
        assert c.valid_modes == ["target", "budget", "demand"]
        assert "spring" in c.valid_seasons
        assert "plain" in c.valid_terrains


class TestPerformanceConfig:
    def test_defaults(self):
        c = PerformanceConfig()
        assert c.max_prediction_latency_ms == 1000.0
        assert c.performance_report_frequency == 100


class TestFeatureEngineeringConfig:
    def test_default_soil_quality(self):
        c = FeatureEngineeringConfig()
        assert c.soil_quality_scores["plain"] == 0.9
        assert c.weather_irrigation_modifiers["stormy"] == 0.7
        assert c.trend_periods_months == [3, 6, 12]


# ---------------------------------------------------------------------------
# AlgorithmConfig composite
# ---------------------------------------------------------------------------

class TestAlgorithmConfig:
    def test_defaults_nested(self):
        cfg = AlgorithmConfig()
        assert isinstance(cfg.sgd, SGDConfig)
        assert isinstance(cfg.ensemble, EnsembleConfig)
        assert cfg.random_seed == 42
        assert cfg.debug_mode is False

    def test_custom_sub_config(self):
        custom_sgd = SGDConfig(base_learning_rate=0.1)
        cfg = AlgorithmConfig(sgd=custom_sgd)
        assert cfg.sgd.base_learning_rate == 0.1


# ---------------------------------------------------------------------------
# ConfigManager — save / load round-trip
# ---------------------------------------------------------------------------

class TestConfigManager:
    def test_creates_default_config_file(self, tmp_path):
        cfg_path = str(tmp_path / "cfg" / "algo.json")
        mgr = ConfigManager(config_path=cfg_path)
        assert os.path.exists(cfg_path)
        assert mgr.config.random_seed == 42

    def test_round_trip(self, tmp_path):
        cfg_path = str(tmp_path / "algo.json")
        mgr = ConfigManager(config_path=cfg_path)
        mgr.config.sgd.base_learning_rate = 0.99
        mgr.save_config()

        mgr2 = ConfigManager(config_path=cfg_path)
        assert mgr2.config.sgd.base_learning_rate == 0.99

    def test_update_config(self, tmp_path):
        cfg_path = str(tmp_path / "algo.json")
        mgr = ConfigManager(config_path=cfg_path)
        mgr.update_config(random_seed=123)
        assert mgr.config.random_seed == 123

    def test_reset_to_defaults(self, tmp_path):
        cfg_path = str(tmp_path / "algo.json")
        mgr = ConfigManager(config_path=cfg_path)
        mgr.config.random_seed = 999
        mgr.reset_to_defaults()
        assert mgr.config.random_seed == 42

    def test_export_import(self, tmp_path):
        cfg_path = str(tmp_path / "algo.json")
        export_path = str(tmp_path / "exported.json")
        mgr = ConfigManager(config_path=cfg_path)
        mgr.config.debug_mode = True
        mgr.export_config(export_path)

        mgr2 = ConfigManager(config_path=str(tmp_path / "algo2.json"))
        mgr2.import_config(export_path)
        assert mgr2.config.debug_mode is True

    def test_config_to_dict_keys(self, tmp_path):
        cfg_path = str(tmp_path / "algo.json")
        mgr = ConfigManager(config_path=cfg_path)
        d = mgr._config_to_dict(mgr.config)
        assert "sgd" in d
        assert "ensemble" in d
        assert "drift_detection" in d
        assert "data_validation" in d
        assert "performance" in d
        assert "feature_engineering" in d

    def test_getter_helpers(self, tmp_path):
        cfg_path = str(tmp_path / "algo.json")
        mgr = ConfigManager(config_path=cfg_path)
        assert isinstance(mgr.get_sgd_config(), SGDConfig)
        assert isinstance(mgr.get_ensemble_config(), EnsembleConfig)
        assert isinstance(mgr.get_drift_detection_config(), DriftDetectionConfig)
        assert isinstance(mgr.get_data_validation_config(), DataValidationConfig)
        assert isinstance(mgr.get_performance_config(), PerformanceConfig)
        assert isinstance(mgr.get_feature_engineering_config(), FeatureEngineeringConfig)

    def test_corrupt_file_falls_back_to_default(self, tmp_path):
        cfg_path = str(tmp_path / "algo.json")
        os.makedirs(os.path.dirname(cfg_path), exist_ok=True)
        with open(cfg_path, "w") as f:
            f.write("NOT VALID JSON!!!")
        mgr = ConfigManager(config_path=cfg_path)
        assert mgr.config.random_seed == 42  # fell back to default
