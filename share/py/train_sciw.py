"""
SCIW 主模型训练脚本
用法: python train_sciw.py
"""
import sys
import csv
import math
import json
import logging
import random
import statistics
from pathlib import Path
from datetime import datetime

sys.path.insert(0, '.')
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

from app.services.prediction_algorithm import PredictionAlgorithm

algo = PredictionAlgorithm()

# ── 加载数据 ──────────────────────────────────────────────────────────
logger.info("加载数据: data/daily_harvest.csv")
rows = []
with open('data/daily_harvest.csv', encoding='utf-8') as f:
    for row in csv.DictReader(f):
        mapped = dict(row)
        # actual_weight = 当天实际采摘量
        mapped['actual_weight']    = float(row.get('actual_harvest_kg') or 0)
        # 用 labor_hours 推算工人数（假设每人每天8小时）
        labor_h = float(row.get('labor_hours') or 8)
        workers = max(1, round(labor_h / 8))
        mapped['actual_workers']   = workers
        mapped['actual_work_days'] = 1
        mapped['total_cost']       = float(row.get('actual_cost') or 0)
        # 补充算法需要的字段（从 fields.csv 和 crops.csv 可以获取，这里用默认值）
        mapped.setdefault('fruit_type',         'strawberry')
        mapped.setdefault('season',             'spring')
        mapped.setdefault('terrain_type',       'plain')
        mapped.setdefault('worker_skill_level', 'medium')
        mapped.setdefault('urgency',            'normal')
        if mapped['actual_weight'] > 0:
            rows.append(mapped)

logger.info("有效记录: %d 条", len(rows))

# ── 训练 ──────────────────────────────────────────────────────────────
result = algo.train_model(
    data_source='data/daily_harvest.csv',
    hyper_params={},
    model_type='sciw',
    history_data=rows,
)

# ── 把模型注册到数据库（如果数据库可用） ──────────────────────────────
try:
    from app.database.repository import PredictionRepository
    repo = PredictionRepository()
    version_id = repo.create_model_version(
        version_code=result['version_code'],
        version_name=result['version_name'],
        model_type=result['model_type'],
        model_path=result['model_path'],
        train_rmse=result.get('train_rmse'),
        train_mae=result.get('train_mae'),
        test_rmse=result.get('test_rmse'),
        test_mae=result.get('test_mae'),
        r2_score=result.get('r2_score'),
        train_data_count=result['train_data_count'],
        test_data_count=result['test_data_count'],
        is_active=True,
        hyper_params=result.get('hyper_params', {}),
        feature_importance=result.get('feature_importance', {}),
        train_user_id='admin',
        train_start_time=result.get('train_start_time'),
        train_end_time=result.get('train_end_time'),
        remark=result.get('remark'),
    )
    logger.info("模型已注册到数据库，version_id: %s", version_id)
except Exception as e:
    logger.warning("数据库注册失败（不影响模型文件）: %s", e)

# ── 输出结果 ──────────────────────────────────────────────────────────
print("\n" + "=" * 50)
print("✅ SCIW 模型训练完成")
print("=" * 50)
print(f"版本号:    {result['version_code']}")
print(f"训练样本:  {result['train_data_count']} 条")
print(f"测试样本:  {result['test_data_count']} 条")
r2 = result.get('r2_score')
if r2 is not None:
    level = "优秀" if r2 >= 0.8 else "良好" if r2 >= 0.6 else "一般" if r2 >= 0.4 else "较差"
    print(f"R2 分数:   {r2:.4f}  ({level})")
else:
    print("R2 分数:   暂无（需要完整反馈数据）")
print(f"RMSE:      {result.get('test_rmse')}")
print(f"MAE:       {result.get('test_mae')}")
print(f"模型路径:  {result['model_path']}")
print("=" * 50)
print("\n提示：R² 越接近 1 说明模型越准。")
print("要提升 R²，请在「预测管理」填写更多真实反馈数据后重新训练。")
