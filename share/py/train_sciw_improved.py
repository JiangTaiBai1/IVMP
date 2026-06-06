"""
改进的SCIW模型训练脚本
从CSV文件中读取完整的特征信息，而不是使用默认值
用法: python train_sciw_improved.py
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

# ── 加载辅助数据 ──────────────────────────────────────────────────────────
def load_csv_dict(filename, key_field):
    """加载CSV文件为字典"""
    result = {}
    try:
        with open(f'data/{filename}', encoding='utf-8') as f:
            for row in csv.DictReader(f):
                key = row.get(key_field)
                if key:
                    result[key] = row
    except Exception as e:
        logger.warning(f"加载 {filename} 失败: {e}")
    return result

logger.info("加载辅助数据...")
fields_dict = load_csv_dict('fields.csv', 'field_id')
crops_dict = load_csv_dict('crops.csv', 'crop_id')
workers_dict = load_csv_dict('workers.csv', 'worker_group_id')
weather_dict = {}  # 天气数据需要 (date, field_id) 组合键

try:
    with open('data/daily_weather.csv', encoding='utf-8') as f:
        for row in csv.DictReader(f):
            key = (row.get('date'), row.get('field_id'))
            if key[0] and key[1]:
                weather_dict[key] = row
except Exception as e:
    logger.warning(f"加载天气数据失败: {e}")

logger.info(f"  地块数: {len(fields_dict)}")
logger.info(f"  作物数: {len(crops_dict)}")
logger.info(f"  工人组数: {len(workers_dict)}")
logger.info(f"  天气记录数: {len(weather_dict)}")

# ── 特征映射函数 ──────────────────────────────────────────────────────────
def get_fruit_type(crop_id, crop_name=None):
    """从作物ID推断水果类型"""
    crop_id = str(crop_id or "")
    if crop_id == "C006":
        return "grape"
    if crop_id in {"C001", "C002", "C003", "C004"}:
        return "strawberry"
    if crop_name and "orange" in str(crop_name).lower():
        return "orange"
    return "strawberry"

def get_season(date_str):
    """从日期推断季节"""
    if not date_str:
        return "spring"
    try:
        month = int(date_str.split('-')[1])
        if month in (3, 4, 5):
            return "spring"
        elif month in (6, 7, 8):
            return "summer"
        elif month in (9, 10, 11):
            return "autumn"
        else:
            return "winter"
    except:
        return "spring"

def get_terrain(slope_degree):
    """从坡度推断地形"""
    try:
        slope = float(slope_degree or 0)
        if slope >= 10:
            return "mountain"
        elif slope >= 5:
            return "hilly"
        else:
            return "plain"
    except:
        return "plain"

def get_skill_level(skill_encoded):
    """从编码值推断技能等级"""
    try:
        skill = float(skill_encoded or 1.0)
        if skill >= 1.5:
            return "high"
        elif skill >= 0.5:
            return "medium"
        else:
            return "low"
    except:
        return "medium"

def normalize_weather(weather_str):
    """归一化天气条件"""
    if not weather_str:
        return "sunny"
    
    weather = str(weather_str).strip().lower()
    
    # 中文映射
    weather_map = {
        "晴朗": "sunny",
        "晴": "sunny",
        "多云": "cloudy",
        "阴天": "cloudy",
        "阴": "cloudy",
        "小雨": "rainy",
        "中雨": "rainy",
        "大雨": "rainy",
        "阵雨": "rainy",
        "暴雨": "stormy",
        "雷雨": "stormy",
        "雾": "foggy",
        "大雾": "foggy",
    }
    
    for key, value in weather_map.items():
        if key in weather:
            return value
    
    # 英文映射
    if "sunny" in weather or "clear" in weather:
        return "sunny"
    elif "cloud" in weather or "overcast" in weather:
        return "cloudy"
    elif "rain" in weather:
        return "stormy" if "storm" in weather or "heavy" in weather else "rainy"
    elif "fog" in weather:
        return "foggy"
    
    return "sunny"

# ── 加载训练数据 ──────────────────────────────────────────────────────────
logger.info("加载训练数据: data/daily_harvest_realistic.csv")
rows = []
skipped = 0

with open('data/daily_harvest_realistic.csv', encoding='utf-8') as f:
    for row in csv.DictReader(f):
        # 基础数据
        actual_weight = float(row.get('actual_harvest_kg') or 0)
        if actual_weight <= 0:
            skipped += 1
            continue
        
        labor_h = float(row.get('labor_hours') or 8)
        workers = max(1, round(labor_h / 8))
        
        # 获取关联数据
        field_id = row.get('field_id')
        crop_id = row.get('crop_id')
        worker_group_id = row.get('worker_group_id')
        date = row.get('date')
        
        field_info = fields_dict.get(field_id, {})
        crop_info = crops_dict.get(crop_id, {})
        worker_info = workers_dict.get(worker_group_id, {})
        weather_info = weather_dict.get((date, field_id), {})
        
        # 构建完整特征
        mapped = {
            'actual_weight': actual_weight,
            'actual_workers': workers,
            'actual_work_days': 1,
            'total_cost': float(row.get('actual_cost') or 0),
            'date': date,
            'field_id': field_id,
            'crop_id': crop_id,
            'worker_group_id': worker_group_id,
            
            # 从关联表获取特征
            'fruit_type': get_fruit_type(crop_id, crop_info.get('crop_name')),
            'season': get_season(date),
            'terrain_type': get_terrain(field_info.get('slope_degree')),
            'worker_skill_level': get_skill_level(worker_info.get('skill_level_encoded')),
            'urgency': 'normal',  # 默认值
            'weather_condition': normalize_weather(
                weather_info.get('weather_condition') or row.get('weather_condition')
            ),
            
            # 额外特征
            'area_acres': field_info.get('area_acres'),
            'soil_ph': field_info.get('soil_ph'),
            'organic_matter_pct': field_info.get('organic_matter_pct'),
            'elevation_m': field_info.get('elevation_m'),
            'slope_degree': field_info.get('slope_degree'),
            'irrigation_score': field_info.get('irrigation_score'),
            'last_3y_avg_yield': field_info.get('last_3y_avg_yield'),
            
            'avg_maturity_days': crop_info.get('avg_maturity_days'),
            'yield_per_plant_kg': crop_info.get('yield_per_plant_kg'),
            'plants_per_acre': crop_info.get('plants_per_acre'),
            'harvest_efficiency_kg_per_manhour': crop_info.get('harvest_efficiency_kg_per_manhour'),
            
            'worker_count': worker_info.get('worker_count'),
            'availability_ratio': worker_info.get('availability_ratio'),
            'years_experience': worker_info.get('years_experience'),
            
            'temp_max_c': weather_info.get('temp_max_c'),
            'temp_min_c': weather_info.get('temp_min_c'),
            'rainfall_mm': weather_info.get('rainfall_mm'),
            'humidity_pct': weather_info.get('humidity_pct'),
            'sunshine_hours': weather_info.get('sunshine_hours'),
            'wind_speed_ms': weather_info.get('wind_speed_ms'),
        }
        
        rows.append(mapped)

logger.info(f"有效记录: {len(rows)} 条（跳过 {skipped} 条无效记录）")

# 统计特征分布
fruit_types = {}
seasons = {}
terrains = {}
skills = {}
weathers = {}

for row in rows:
    fruit_types[row['fruit_type']] = fruit_types.get(row['fruit_type'], 0) + 1
    seasons[row['season']] = seasons.get(row['season'], 0) + 1
    terrains[row['terrain_type']] = terrains.get(row['terrain_type'], 0) + 1
    skills[row['worker_skill_level']] = skills.get(row['worker_skill_level'], 0) + 1
    weathers[row['weather_condition']] = weathers.get(row['weather_condition'], 0) + 1

logger.info("特征分布:")
logger.info(f"  水果类型: {fruit_types}")
logger.info(f"  季节: {seasons}")
logger.info(f"  地形: {terrains}")
logger.info(f"  技能等级: {skills}")
logger.info(f"  天气: {weathers}")

# ── 训练 ──────────────────────────────────────────────────────────────
logger.info("开始训练模型...")
result = algo.train_model(
    data_source='data/daily_harvest_realistic.csv',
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
    logger.info(f"模型已注册到数据库，version_id: {version_id}")
except Exception as e:
    logger.warning(f"数据库注册失败（不影响模型文件）: {e}")

# ── 输出结果 ──────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("✅ 改进的SCIW模型训练完成")
print("=" * 60)
print(f"版本号:    {result['version_code']}")
print(f"训练样本:  {result['train_data_count']} 条")
print(f"测试样本:  {result['test_data_count']} 条")
r2 = result.get('r2_score')
if r2 is not None:
    level = "优秀" if r2 >= 0.8 else "良好" if r2 >= 0.6 else "一般" if r2 >= 0.4 else "较差"
    print(f"R² 分数:   {r2:.4f}  ({level})")
else:
    print("R² 分数:   暂无（需要完整反馈数据）")
print(f"RMSE:      {result.get('test_rmse')}")
print(f"MAE:       {result.get('test_mae')}")
print(f"模型路径:  {result['model_path']}")
print("=" * 60)
print("\n📊 训练数据特征分布:")
print(f"  水果类型: {fruit_types}")
print(f"  季节分布: {seasons}")
print(f"  地形分布: {terrains}")
print(f"  技能等级: {skills}")
print(f"  天气条件: {weathers}")
print("\n💡 提示：")
print("  - R² 越接近 1 说明模型越准确")
print("  - 特征多样性越高，模型泛化能力越强")
print("  - 继续收集真实反馈数据可以进一步提升模型性能")
