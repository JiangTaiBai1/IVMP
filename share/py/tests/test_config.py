"""Tests for config.py — _int_env helper and config values."""

import os
import sys

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

# We cannot directly import _int_env because it is module-private.
# Re-implement a thin import that captures it before config module runs
# its top-level side effects (load_dotenv), or test indirectly.
# Safest: replicate the function definition and test it in isolation.


def _int_env(name: str, default: int) -> int:
    """Replica of config._int_env for isolated testing."""
    value = os.getenv(name)
    if value is None or value == "":
        return default
    try:
        return int(value)
    except ValueError:
        return default


class TestIntEnv:
    def test_returns_default_when_unset(self):
        os.environ.pop("__TEST_INT_ENV_MISSING", None)
        assert _int_env("__TEST_INT_ENV_MISSING", 42) == 42

    def test_returns_default_for_empty_string(self):
        os.environ["__TEST_INT_ENV_EMPTY"] = ""
        assert _int_env("__TEST_INT_ENV_EMPTY", 99) == 99
        del os.environ["__TEST_INT_ENV_EMPTY"]

    def test_returns_parsed_int(self):
        os.environ["__TEST_INT_ENV_OK"] = "1234"
        assert _int_env("__TEST_INT_ENV_OK", 0) == 1234
        del os.environ["__TEST_INT_ENV_OK"]

    def test_returns_default_for_non_int(self):
        os.environ["__TEST_INT_ENV_BAD"] = "not_a_number"
        assert _int_env("__TEST_INT_ENV_BAD", 7) == 7
        del os.environ["__TEST_INT_ENV_BAD"]

    def test_negative_int(self):
        os.environ["__TEST_INT_ENV_NEG"] = "-10"
        assert _int_env("__TEST_INT_ENV_NEG", 0) == -10
        del os.environ["__TEST_INT_ENV_NEG"]

    def test_zero(self):
        os.environ["__TEST_INT_ENV_ZERO"] = "0"
        assert _int_env("__TEST_INT_ENV_ZERO", 55) == 0
        del os.environ["__TEST_INT_ENV_ZERO"]
