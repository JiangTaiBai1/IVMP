import os
from pathlib import Path

from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


def _int_env(name: str, default: int) -> int:
    value = os.getenv(name)
    if value is None or value == "":
        return default
    try:
        return int(value)
    except ValueError:
        return default


# 数据库配置
DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://user:password@localhost:3306/prediction?charset=utf8mb4")
DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
DB_PORT = _int_env("DB_PORT", 3306)
DB_USER = os.getenv("DB_USER", "user")
DB_PASSWORD = os.getenv("DB_PASSWORD", "password")
DB_NAME = os.getenv("DB_NAME", "prediction")

# 服务配置
SERVICE_HOST = os.getenv("SERVICE_HOST", "127.0.0.1")
SERVICE_PORT = _int_env("SERVICE_PORT", 8000)
WEATHER_API_URL = os.getenv("WEATHER_API_URL", "https://api.asilu.com/weather/")
DEFAULT_WEATHER_CITY = os.getenv("DEFAULT_WEATHER_CITY", "重庆")
WEATHER_API_TIMEOUT = _int_env("WEATHER_API_TIMEOUT", 5)

# 模型配置
MODEL_DIR = os.getenv("MODEL_DIR", str(BASE_DIR / "models"))
DEFAULT_MODEL_TYPE = os.getenv("DEFAULT_MODEL_TYPE", "sciw")

# 日志配置
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
