"""
生成真实的模拟训练数据
关键：确保效率依赖于特征，不同特征组合有明显差异
"""
import csv
import random
import math
from datetime import datetime, timedelta

# 设置随机种子以便复现
random.seed(42)

# ============================================================
# 核心参数：基于真实农业经验的效率模型
# ============================================================

# 水果基础效率（kg/人/天）
FRUIT_BASE_EFFICIENCY = {
    'strawberry': 45.0,  # 草莓：中等效率
    'grape': 35.0,       # 葡萄：较低（需要精细采摘）
    'apple': 55.0,       # 苹果：较高
    'orange': 50.0,      # 橙子：较高
    'pear': 52.0,        # 梨：较高
}

# 季节因子
SEASON_FACTOR = {
    'spring': 1.2,   # 春季：最佳
    'summer': 1.0,   # 夏季：正常
    'autumn': 1.1,   # 秋季：良好
    'winter': 0.7,   # 冬季：较差
}

# 地形因子
TERRAIN_FACTOR = {
    'plain': 1.3,     # 平原：最佳
    'hilly': 1.0,     # 丘陵：正常
    'mountain': 0.7,  # 山地：困难
}

# 技能因子
SKILL_FACTOR = {
    'high': 1.4,    # 高技能：效率高
    'medium': 1.0,  # 中等技能：正常
    'low': 0.7,     # 低技能：效率低
}

# 天气因子
WEATHER_FACTOR = {
    'sunny': 1.2,    # 晴天：最佳
    'cloudy': 1.0,   # 多云：正常
    'rainy': 0.7,    # 雨天：困难
    'foggy': 0.8,    # 雾天：较差
    'stormy': 0.5,   # 暴风雨：很差
}

# 成本因子（元/kg）
FRUIT_BASE_COST = {
    'strawberry': 0.9,
    'grape': 1.1,
    'apple': 0.7,
    'orange': 0.8,
    'pear': 0.75,
}

# ============================================================
# 数据生成函数
# ============================================================

def calculate_efficiency(fruit_type, season, terrain, skill, weather):
    """
    计算采摘效率（kg/人/天）
    关键：效率必须依赖于所有特征
    """
    base = FRUIT_BASE_EFFICIENCY[fruit_type]
    
    # 所有因子相乘
    efficiency = (
        base *
        SEASON_FACTOR[season] *
        TERRAIN_FACTOR[terrain] *
        SKILL_FACTOR[skill] *
        WEATHER_FACTOR[weather]
    )
    
    # 添加合理的随机噪声（±8%）
    # 注意：噪声要小于系统性差异
    noise = random.uniform(0.92, 1.08)
    efficiency *= noise
    
    return efficiency

def calculate_cost_per_kg(fruit_type, season, urgency, weather):
    """计算成本（元/kg）"""
    base_cost = FRUIT_BASE_COST[fruit_type]
    
    # 季节影响成本
    season_cost_factor = {
        'spring': 1.0,
        'summer': 1.1,
        'autumn': 0.95,
        'winter': 1.2,
    }[season]
    
    # 紧急程度影响成本
    urgency_cost_factor = {
        'normal': 1.0,
        'urgent': 1.3,
        'very_urgent': 1.6,
    }[urgency]
    
    # 天气影响成本
    weather_cost_factor = {
        'sunny': 0.95,
        'cloudy': 1.0,
        'rainy': 1.2,
        'foggy': 1.15,
        'stormy': 1.4,
    }[weather]
    
    cost = base_cost * season_cost_factor * urgency_cost_factor * weather_cost_factor
    cost *= random.uniform(0.95, 1.05)  # ±5%噪声
    
    return cost

def get_season_from_date(date):
    """从日期获取季节"""
    month = date.month
    if month in (3, 4, 5):
        return 'spring'
    elif month in (6, 7, 8):
        return 'summer'
    elif month in (9, 10, 11):
        return 'autumn'
    else:
        return 'winter'

def get_weather_for_date(date, base_weather_probs):
    """根据日期和季节生成天气"""
    season = get_season_from_date(date)
    
    # 不同季节的天气概率
    weather_probs = {
        'spring': {'sunny': 0.4, 'cloudy': 0.3, 'rainy': 0.25, 'foggy': 0.05},
        'summer': {'sunny': 0.6, 'cloudy': 0.25, 'rainy': 0.1, 'stormy': 0.05},
        'autumn': {'sunny': 0.35, 'cloudy': 0.35, 'rainy': 0.25, 'foggy': 0.05},
        'winter': {'cloudy': 0.4, 'foggy': 0.3, 'rainy': 0.2, 'sunny': 0.1},
    }
    
    probs = weather_probs[season]
    weathers = list(probs.keys())
    weights = list(probs.values())
    
    return random.choices(weathers, weights=weights)[0]

# ============================================================
# 生成数据
# ============================================================

def generate_harvest_data(num_records=5000):
    """生成采摘数据"""
    
    print("=" * 60)
    print("生成真实的模拟训练数据")
    print("=" * 60)
    
    # 配置（优化：增加数据多样性）
    fields = [f'F{i:03d}' for i in range(1, 21)]  # 20个地块（增加）
    crops = {
        'C001': 'strawberry',  # 20%
        'C002': 'strawberry',  # 20%
        'C003': 'grape',       # 15%
        'C004': 'grape',       # 15%
        'C005': 'apple',       # 12%
        'C006': 'apple',       # 12%
        'C007': 'orange',      # 8%
        'C008': 'orange',      # 8%
        'C009': 'pear',        # 5%
        'C010': 'pear',        # 5%
    }
    worker_groups = [f'W{i:03d}' for i in range(1, 8)]  # 7个工人组（增加）
    
    # 地块属性（固定）
    field_terrain = {}
    for field in fields:
        # 随机分配地形
        field_terrain[field] = random.choice(['plain', 'hilly', 'mountain'])
    
    # 工人组技能（固定）
    worker_skill = {}
    for worker in worker_groups:
        worker_skill[worker] = random.choice(['high', 'medium', 'low'])
    
    # 生成数据
    records = []
    start_date = datetime(2024, 3, 1)
    
    for i in range(num_records):
        # 随机选择
        date = start_date + timedelta(days=random.randint(0, 150))
        field_id = random.choice(fields)
        crop_id = random.choice(list(crops.keys()))
        worker_group_id = random.choice(worker_groups)
        
        # 特征
        fruit_type = crops[crop_id]
        season = get_season_from_date(date)
        terrain = field_terrain[field_id]
        skill = worker_skill[worker_group_id]
        weather = get_weather_for_date(date, {})
        urgency = random.choices(
            ['normal', 'urgent', 'very_urgent'],
            weights=[0.7, 0.2, 0.1]
        )[0]
        
        # 计算效率和成本
        efficiency = calculate_efficiency(fruit_type, season, terrain, skill, weather)
        cost_per_kg = calculate_cost_per_kg(fruit_type, season, urgency, weather)
        
        # 生成工人数和产量
        workers = random.randint(2, 6)
        work_days = 1
        actual_harvest_kg = efficiency * workers * work_days
        labor_hours = workers * 8  # 每人8小时
        actual_cost = actual_harvest_kg * cost_per_kg
        
        # 记录
        record = {
            'date': date.strftime('%Y-%m-%d'),
            'field_id': field_id,
            'crop_id': crop_id,
            'worker_group_id': worker_group_id,
            'actual_harvest_kg': round(actual_harvest_kg, 1),
            'labor_hours': round(labor_hours, 1),
            'actual_cost': round(actual_cost, 1),
            'weather_condition': weather,
            # 额外信息（用于验证）
            '_fruit_type': fruit_type,
            '_season': season,
            '_terrain': terrain,
            '_skill': skill,
            '_efficiency': round(efficiency, 2),
        }
        
        records.append(record)
    
    return records, field_terrain, worker_skill, crops

# ============================================================
# 主程序
# ============================================================

if __name__ == '__main__':
    # 生成数据
    records, field_terrain, worker_skill, crops = generate_harvest_data(num_records=3000)
    
    print(f"\n生成了 {len(records)} 条记录")
    
    # 统计特征分布
    print("\n特征分布:")
    
    fruit_counts = {}
    season_counts = {}
    terrain_counts = {}
    skill_counts = {}
    weather_counts = {}
    
    for r in records:
        fruit_counts[r['_fruit_type']] = fruit_counts.get(r['_fruit_type'], 0) + 1
        season_counts[r['_season']] = season_counts.get(r['_season'], 0) + 1
        terrain_counts[r['_terrain']] = terrain_counts.get(r['_terrain'], 0) + 1
        skill_counts[r['_skill']] = skill_counts.get(r['_skill'], 0) + 1
        weather_counts[r['weather_condition']] = weather_counts.get(r['weather_condition'], 0) + 1
    
    print(f"  水果类型: {fruit_counts}")
    print(f"  季节: {season_counts}")
    print(f"  地形: {terrain_counts}")
    print(f"  技能: {skill_counts}")
    print(f"  天气: {weather_counts}")
    
    # 统计效率分布
    efficiencies = [r['_efficiency'] for r in records]
    efficiencies.sort()
    
    print(f"\n效率统计:")
    print(f"  最小值: {min(efficiencies):.2f} kg/人/天")
    print(f"  最大值: {max(efficiencies):.2f} kg/人/天")
    print(f"  平均值: {sum(efficiencies)/len(efficiencies):.2f} kg/人/天")
    print(f"  中位数: {efficiencies[len(efficiencies)//2]:.2f} kg/人/天")
    print(f"  范围: {max(efficiencies) - min(efficiencies):.2f} kg/人/天")
    print(f"  变异系数: {(max(efficiencies) - min(efficiencies)) / (sum(efficiencies)/len(efficiencies)) * 100:.1f}%")
    
    # 按特征分组统计效率
    print(f"\n按水果类型分组的平均效率:")
    for fruit in sorted(fruit_counts.keys()):
        fruit_effs = [r['_efficiency'] for r in records if r['_fruit_type'] == fruit]
        print(f"  {fruit}: {sum(fruit_effs)/len(fruit_effs):.2f} kg/人/天")
    
    print(f"\n按地形分组的平均效率:")
    for terrain in sorted(terrain_counts.keys()):
        terrain_effs = [r['_efficiency'] for r in records if r['_terrain'] == terrain]
        print(f"  {terrain}: {sum(terrain_effs)/len(terrain_effs):.2f} kg/人/天")
    
    print(f"\n按技能分组的平均效率:")
    for skill in sorted(skill_counts.keys()):
        skill_effs = [r['_efficiency'] for r in records if r['_skill'] == skill]
        print(f"  {skill}: {sum(skill_effs)/len(skill_effs):.2f} kg/人/天")
    
    # 保存到CSV
    output_file = 'data/daily_harvest_realistic.csv'
    
    with open(output_file, 'w', encoding='utf-8', newline='') as f:
        # 只保存必要的字段（不包括_开头的验证字段）
        fieldnames = ['date', 'field_id', 'crop_id', 'worker_group_id', 
                     'actual_harvest_kg', 'labor_hours', 'actual_cost', 'weather_condition']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        
        for record in records:
            # 只写入必要字段
            row = {k: v for k, v in record.items() if not k.startswith('_')}
            writer.writerow(row)
    
    print(f"\n✅ 数据已保存到: {output_file}")
    
    # 同时保存一个带验证信息的版本
    output_file_debug = 'data/daily_harvest_realistic_debug.csv'
    
    with open(output_file_debug, 'w', encoding='utf-8', newline='') as f:
        fieldnames = list(records[0].keys())
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(records)
    
    print(f"✅ 调试数据已保存到: {output_file_debug}")
    
    print("\n" + "=" * 60)
    print("关键改进:")
    print("  1. 效率依赖于所有特征（水果、季节、地形、技能、天气）")
    print("  2. 不同特征组合的效率有明显差异（变异系数>50%）")
    print("  3. 随机噪声（±8%）小于系统性差异（>50%）")
    print("  4. 特征分布更均衡，包含多种水果类型")
    print("\n下一步:")
    print("  1. 运行: python train_sciw_improved.py")
    print("     （将 data_source 改为 'data/daily_harvest_realistic.csv'）")
    print("  2. 预期 R² > 0.6（良好）")
    print("=" * 60)
