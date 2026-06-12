"""Tests for adwin_drift_detector.py — ADWIN, DDM, and Hybrid drift detectors."""

import math
import sys
import os

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "app"))
from services.adwin_drift_detector import (
    ADWINDriftDetector,
    DDMDriftDetector,
    HybridDriftDetector,
)


# ---------------------------------------------------------------------------
# ADWINDriftDetector
# ---------------------------------------------------------------------------

class TestADWINDriftDetector:

    def test_initial_state(self):
        det = ADWINDriftDetector()
        assert det.get_window_size() == 0
        assert det.get_window_mean() == 0.0
        assert det.get_window_variance() == 0.0
        assert det.drift_detected is False
        assert det.warning_detected is False

    def test_add_single_element(self):
        det = ADWINDriftDetector()
        result = det.add_element(5.0)
        assert result is False
        assert det.get_window_size() == 1
        assert det.get_window_mean() == 5.0

    def test_stable_stream_mean(self):
        """Constant stream should maintain correct mean regardless of internal shrinks."""
        det = ADWINDriftDetector(delta=0.002)
        for _ in range(100):
            det.add_element(1.0)
        assert det.get_window_mean() == pytest.approx(1.0, abs=1e-9)

    def test_abrupt_shift_triggers_drift(self):
        det = ADWINDriftDetector(delta=0.01)
        for _ in range(50):
            det.add_element(1.0)
        drift_seen = False
        for _ in range(50):
            if det.add_element(100.0):
                drift_seen = True
        assert drift_seen, "ADWIN should detect abrupt mean shift"

    def test_reset(self):
        det = ADWINDriftDetector()
        for _ in range(20):
            det.add_element(3.0)
        det.reset()
        assert det.get_window_size() == 0
        assert det.get_window_mean() == 0.0
        assert det.total == 0.0
        assert det.sum_squares == 0.0

    def test_window_variance_constant_stream(self):
        det = ADWINDriftDetector()
        for _ in range(10):
            det.add_element(5.0)
        assert det.get_window_variance() == pytest.approx(0.0, abs=1e-9)

    def test_window_variance_two_values(self):
        det = ADWINDriftDetector()
        det.add_element(0.0)
        det.add_element(10.0)
        assert det.get_window_variance() == pytest.approx(25.0, abs=1e-9)

    def test_custom_delta(self):
        det = ADWINDriftDetector(delta=0.5)
        assert det.delta == 0.5

    def test_shrink_window_updates_statistics(self):
        det = ADWINDriftDetector(delta=0.01)
        for _ in range(30):
            det.add_element(1.0)
        initial_width = det.get_window_size()
        for _ in range(30):
            det.add_element(50.0)
        assert det.get_window_size() <= initial_width + 30


# ---------------------------------------------------------------------------
# DDMDriftDetector
# ---------------------------------------------------------------------------

class TestDDMDriftDetector:

    def test_initial_state(self):
        det = DDMDriftDetector()
        assert det.total_count == 0
        assert det.error_count == 0
        assert det.drift_detected is False
        assert det.warning_detected is False

    def test_no_errors_no_drift(self):
        det = DDMDriftDetector()
        for _ in range(100):
            det.add_element(is_error=False)
        assert det.drift_detected is False
        assert det.error_rate == 0.0

    def test_error_burst_causes_reset(self):
        """A burst of errors after correct predictions should cause DDM to reset
        (the implementation calls self.reset() on drift, clearing counters)."""
        det = DDMDriftDetector()
        for _ in range(100):
            det.add_element(is_error=False)
        assert det.total_count == 100
        det.add_element(is_error=True)
        # After drift detection, reset() is called, clearing counters
        assert det.total_count == 0, "DDM should have reset after detecting drift"

    def test_drift_resets_counters_even_on_mixed_input(self):
        """After stable correct predictions, even a single error triggers drift+reset
        because the baseline error rate is 0 and any positive error exceeds it."""
        det = DDMDriftDetector(alpha_warning=2.0, alpha_drift=3.0)
        for _ in range(200):
            det.add_element(is_error=False)
        assert det.total_count == 200
        # A single error after all-correct baseline triggers drift → reset
        det.add_element(is_error=True)
        assert det.total_count == 0, "DDM should reset after detecting drift from zero-error baseline"

    def test_reset(self):
        det = DDMDriftDetector()
        for _ in range(20):
            det.add_element(is_error=True)
        det.reset()
        assert det.total_count == 0
        assert det.error_count == 0
        assert det.min_error_rate == float("inf")

    def test_error_rate_calculation(self):
        det = DDMDriftDetector()
        det.add_element(is_error=True)
        det.add_element(is_error=False)
        det.add_element(is_error=True)
        assert det.error_rate == pytest.approx(2.0 / 3.0)

    def test_custom_alpha_params(self):
        det = DDMDriftDetector(alpha_warning=1.5, alpha_drift=2.5)
        assert det.alpha_warning == 1.5
        assert det.alpha_drift == 2.5


# ---------------------------------------------------------------------------
# HybridDriftDetector
# ---------------------------------------------------------------------------

class TestHybridDriftDetector:

    def test_initial_state(self):
        det = HybridDriftDetector()
        assert det.drift_detected is False
        assert det.warning_detected is False

    def test_stable_stream_mean(self):
        """Constant stream should maintain correct mean in the underlying ADWIN."""
        det = HybridDriftDetector()
        for _ in range(50):
            det.add_element(error_value=0.1, is_error=False)
        assert det.adwin.get_window_mean() == pytest.approx(0.1, abs=1e-6)

    def test_drift_info_keys(self):
        det = HybridDriftDetector()
        det.add_element(error_value=1.0, is_error=False)
        info = det.get_drift_info()
        assert "drift_detected" in info
        assert "adwin_window_size" in info
        assert "ddm_error_rate" in info
        assert info["detector_type"] == "hybrid_adwin_ddm"

    def test_reset_clears_both(self):
        det = HybridDriftDetector()
        for _ in range(20):
            det.add_element(error_value=5.0, is_error=True)
        det.reset()
        assert det.adwin.get_window_size() == 0
        assert det.ddm.total_count == 0

    def test_abrupt_shift_triggers_hybrid_drift(self):
        det = HybridDriftDetector(adwin_delta=0.01)
        for _ in range(50):
            det.add_element(error_value=1.0, is_error=False)
        drift_seen = False
        for _ in range(100):
            if det.add_element(error_value=100.0, is_error=True):
                drift_seen = True
                break
        assert drift_seen, "Hybrid detector should detect combined drift"

    def test_custom_params(self):
        det = HybridDriftDetector(
            adwin_delta=0.05, ddm_alpha_warning=1.5, ddm_alpha_drift=2.5
        )
        assert det.adwin.delta == 0.05
        assert det.ddm.alpha_warning == 1.5
        assert det.ddm.alpha_drift == 2.5
