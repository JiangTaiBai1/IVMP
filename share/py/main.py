import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

import config
from app.api.prediction_api import router as prediction_router
from app.database.repository import PredictionRepository

# GNN 模块延迟导入，避免 torch 未安装时影响主服务启动
try:
    from app.api.gnn_api import router as gnn_router
    _GNN_AVAILABLE = True
except Exception:
    _GNN_AVAILABLE = False


app = FastAPI(title="Harvest Prediction System", version="1.1.0")
APP_VERSION = "2026.04.22-mysql-fixed"

_ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ALLOWED_ORIGINS",
        "http://localhost:8000,http://localhost:3000",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(prediction_router, prefix="/api/prediction", tags=["prediction"])

if _GNN_AVAILABLE:
    app.include_router(gnn_router, prefix="/api/gnn", tags=["gnn"])


@app.get("/")
def root():
    return {"message": "Harvest prediction service is running", "status": "ok"}


@app.get("/health")
def health():
    repo = PredictionRepository()
    return {
        "status": "healthy",
        "app_version": APP_VERSION,
        "database": repo.health_check(),
        "service": {
            "host": config.SERVICE_HOST,
            "port": config.SERVICE_PORT,
            "model_dir": config.MODEL_DIR,
        },
    }


@app.get("/api/prediction/test")
def test():
    return {"code": 200, "message": "API test success", "data": {"version": APP_VERSION}}


if __name__ == "__main__":
    print("=" * 50)
    print("Harvest prediction service starting...")
    print("=" * 50)
    print(f"App version: {APP_VERSION}")
    print(f"Service URL: http://{config.SERVICE_HOST}:{config.SERVICE_PORT}")
    print(f"API docs: http://{config.SERVICE_HOST}:{config.SERVICE_PORT}/docs")
    print("=" * 50)
    uvicorn.run(
        "main:app",
        host=config.SERVICE_HOST,
        port=config.SERVICE_PORT,
        reload=True,
    )
