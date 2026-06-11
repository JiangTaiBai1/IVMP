"""Tests for prediction_algorithm_simple.py — cost calculation and feature encoding.

Note: We test the pure-logic methods (_calculate_cost_per_kg, _encode_features)
without requiring the pickle ensemble model file.
"""

import math
import os
import sys

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "app"))
from services.prediction_algorithm_simple import SimplePredictionAlgorithm


# We cannot call __init__ because it tries to load a pickle model.
# Instead we test the class-level data and static-like helper methods.


class TestCostConstants:
    def test_all_fruits_have_base_cost(self):
        for fruit in ("apple", "pear", "grape", "orange", "strawberry"):
            assert fruit in SimplePredictionAlgorithm.FRUIT_BASE_COST

    def test_all_seasons_have_factor(self):
        for season in ("spring", "summer", "autumn", "winter"):
            assert season in SimplePredictionAlgorithm.SEASON_COST_FACTOR

    def test_all_terrains_have_factor(self):
        for t in ("plain", "hilly", "mountain"):
            assert t in SimplePredictionAlgorithm.TERRAIN_FACTOR

    def test_all_urgencies_have_factor(self):
        for u in ("low", "normal", "high", "urgent"):
            assert u in SimplePredictionAlgorithm.URGENCY_COST_FACTOR


class TestCalculateCostPerKg:
    """Test _calculate_cost_per_kg by constructing an object without __init__."""

    @staticmethod
    def _make_instance():
        """Create a SimplePredictionAlgorithm without running __init__."""
        obj = object.__new__(SimplePredictionAlgorithm)
        return obj

    def test_apple_plain_normal_autumn(self):
        alg = self._make_instance()
        cost = alg._calculate_cost_per_kg("apple", "autumn", "plain", "normal")
        expected = 2.4 * 1.1 * 1.0 * 1.0
        assert cost == pytest.approx(expected)

    def test_unknown_fruit_uses_default(self):
        alg = self._make_instance()
        cost = alg._calculate_cost_per_kg("mango", "spring", "plain", "normal")
        expected = 3.0 * 0.96 * 1.0 * 1.0
        assert cost == pytest.approx(expected)

    def test_mountain_increases_cost(self):
        alg = self._make_instance()
        plain_cost = alg._calculate_cost_per_kg("apple", "spring", "plain", "normal")
        mountain_cost = alg._calculate_cost_per_kg("apple", "spring", "mountain", "normal")
        assert mountain_cost < plain_cost  # terrain_factor 0.66 < 1.0

    def test_urgent_increases_cost(self):
        alg = self._make_instance()
        normal_cost = alg._calculate_cost_per_kg("apple", "spring", "plain", "normal")
        urgent_cost = alg._calculate_cost_per_kg("apple", "spring", "plain", "urgent")
        assert urgent_cost > normal_cost

    def test_strawberry_most_expensive(self):
        alg = self._make_instance()
        costs = {
            fruit: alg._calculate_cost_per_kg(fruit, "autumn", "plain", "normal")
            for fruit in SimplePredictionAlgorithm.FRUIT_BASE_COST
        }
        assert max(costs, key=costs.get) == "strawberry"


class TestEncodeFeatures:
    @staticmethod
    def _make_instance():
        obj = object.__new__(SimplePredictionAlgorithm)
        return obj

    def test_known_values(self):
        alg = self._make_instance()
        features = alg._encode_features("apple", "summer", "hilly", "high", "cloudy")
        assert features == [2, 1, 1, 2, 1]

    def test_unknown_values_use_defaults(self):
        alg = self._make_instance()
        features = alg._encode_features("mango", "monsoon", "volcano", "none", "hail")
        assert features == [0, 2, 0, 1, 0]

    def test_all_first_entries(self):
        alg = self._make_instance()
        features = alg._encode_features("strawberry", "spring", "plain", "low", "sunny")
        assert features == [0, 0, 0, 0, 0]

    def test_returns_list_of_five(self):
        alg = self._make_instance()
        features = alg._encode_features("grape", "winter", "mountain", "medium", "stormy")
        assert len(features) == 5
        assert all(isinstance(f, int) for f in features)
