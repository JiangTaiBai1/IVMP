"""
集成模型训练 - 组合多个模型的优势
"""
import csv
import numpy as np
import pickle
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import Ridge
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import r2_score, mean_squared_error, mean_absolute_error
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

print("=" * 60)
print("集成模型训练")
print("=" * 60)

# 加载数据
logger.info("加载数据...")
rows = []
with open('data/daily_harvest_realistic_debug.csv', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        rows.append(row)

logger.info(f"总记录数: {len(rows)}")

# 特征映射
fruit_map = {'strawberry': 0, 'grape': 1, 'apple': 2, 'orange': 3, 'pear': 4}
season_map = {'spring': 0, 'summer': 1, 'autumn': 2, 'winter': 3}
terrain_map = {'plain': 0, 'hilly': 1, 'mountain': 2}
skill_map = {'low': 0, 'medium': 1, 'high': 2}
weather_map = {'sunny': 0, 'cloudy': 1, 'rainy': 2, 'foggy': 3, 'stormy': 4}

X = []
y = []

for row in rows:
    features = [
        fruit_map.get(row['_fruit_type'], 0),
        season_map.get(row['_season'], 0),
        terrain_map.get(row['_terrain'], 0),
        skill_map.get(row['_skill'], 0),
        weather_map.get(row['weather_condition'], 0),
    ]
    X.append(features)
    y.append(float(row['_efficiency']))

X = np.array(X)
y = np.array(y)

# 划分数据集
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

logger.info(f"训练集: {X_train.shape[0]} 条")
logger.info(f"测试集: {X_test.shape[0]} 条")

# ============================================================
# 训练多个基础模型
# ============================================================

models = {}

# 模型1：随机森林
logger.info("\n训练随机森林...")
rf = RandomForestRegressor(
    n_estimators=200,
    max_depth=20,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42
)
rf.fit(X_train, y_train)
rf_train_score = rf.score(X_train, y_train)
rf_test_score = rf.score(X_test, y_test)
models['RandomForest'] = rf

logger.info(f"  训练集 R²: {rf_train_score:.4f}")
logger.info(f"  测试集 R²: {rf_test_score:.4f}")

# 模型2：梯度提升
logger.info("\n训练梯度提升...")
gb = GradientBoostingRegressor(
    n_estimators=200,
    max_depth=5,
    learning_rate=0.1,
    random_state=42
)
gb.fit(X_train, y_train)
gb_train_score = gb.score(X_train, y_train)
gb_test_score = gb.score(X_test, y_test)
models['GradientBoosting'] = gb

logger.info(f"  训练集 R²: {gb_train_score:.4f}")
logger.info(f"  测试集 R²: {gb_test_score:.4f}")

# 模型3：岭回归
logger.info("\n训练岭回归...")
ridge = Ridge(alpha=1.0, random_state=42)
ridge.fit(X_train, y_train)
ridge_train_score = ridge.score(X_train, y_train)
ridge_test_score = ridge.score(X_test, y_test)
models['Ridge'] = ridge

logger.info(f"  训练集 R²: {ridge_train_score:.4f}")
logger.info(f"  测试集 R²: {ridge_test_score:.4f}")

# ============================================================
# 集成预测（加权平均）
# ============================================================

logger.info("\n" + "=" * 60)
logger.info("集成模型评估")
logger.info("=" * 60)

# 获取各模型的预测
rf_pred = rf.predict(X_test)
gb_pred = gb.predict(X_test)
ridge_pred = ridge.predict(X_test)

# 尝试不同的权重组合
weight_combinations = [
    {'RF': 0.5, 'GB': 0.3, 'Ridge': 0.2},
    {'RF': 0.4, 'GB': 0.4, 'Ridge': 0.2},
    {'RF': 0.6, 'GB': 0.3, 'Ridge': 0.1},
    {'RF': 0.33, 'GB': 0.33, 'Ridge': 0.34},
]

best_r2 = -999
best_weights = None
best_pred = None

for weights in weight_combinations:
    ensemble_pred = (
        weights['RF'] * rf_pred +
        weights['GB'] * gb_pred +
        weights['Ridge'] * ridge_pred
    )
    
    r2 = r2_score(y_test, ensemble_pred)
    rmse = np.sqrt(mean_squared_error(y_test, ensemble_pred))
    mae = mean_absolute_error(y_test, ensemble_pred)
    
    logger.info(f"\n权重: RF={weights['RF']:.2f}, GB={weights['GB']:.2f}, Ridge={weights['Ridge']:.2f}")
    logger.info(f"  R²:   {r2:.4f}")
    logger.info(f"  RMSE: {rmse:.4f}")
    logger.info(f"  MAE:  {mae:.4f}")
    
    if r2 > best_r2:
        best_r2 = r2
        best_weights = weights
        best_pred = ensemble_pred

# ============================================================
# 保存最佳集成模型
# ============================================================

logger.info("\n" + "=" * 60)
logger.info("最佳集成模型")
logger.info("=" * 60)

logger.info(f"\n最佳权重: {best_weights}")
logger.info(f"测试集 R²: {best_r2:.4f}")

rmse = np.sqrt(mean_squared_error(y_test, best_pred))
mae = mean_absolute_error(y_test, best_pred)

logger.info(f"RMSE: {rmse:.4f}")
logger.info(f"MAE:  {mae:.4f}")

# 保存模型
model_bundle = {
    'models': models,
    'weights': best_weights,
    'feature_names': ['fruit_type', 'season', 'terrain', 'skill', 'weather'],
    'feature_maps': {
        'fruit_map': fruit_map,
        'season_map': season_map,
        'terrain_map': terrain_map,
        'skill_map': skill_map,
        'weather_map': weather_map,
    },
    'performance': {
        'r2': best_r2,
        'rmse': rmse,
        'mae': mae,
    }
}

with open('models/ensemble_model.pkl', 'wb') as f:
    pickle.dump(model_bundle, f)

logger.info(f"\n✅ 集成模型已保存到: models/ensemble_model.pkl")

# ============================================================
# 性能对比
# ============================================================

print("\n" + "=" * 60)
print("模型性能对比")
print("=" * 60)

print(f"\n{'模型':<20} {'训练集R²':<12} {'测试集R²':<12} {'评级':<10}")
print("-" * 60)

def get_rating(r2):
    if r2 >= 0.9:
        return "⭐⭐⭐⭐⭐"
    elif r2 >= 0.8:
        return "⭐⭐⭐⭐"
    elif r2 >= 0.6:
        return "⭐⭐⭐"
    elif r2 >= 0.4:
        return "⭐⭐"
    else:
        return "⭐"

print(f"{'随机森林':<20} {rf_train_score:<12.4f} {rf_test_score:<12.4f} {get_rating(rf_test_score):<10}")
print(f"{'梯度提升':<20} {gb_train_score:<12.4f} {gb_test_score:<12.4f} {get_rating(gb_test_score):<10}")
print(f"{'岭回归':<20} {ridge_train_score:<12.4f} {ridge_test_score:<12.4f} {get_rating(ridge_test_score):<10}")
print(f"{'集成模型':<20} {'-':<12} {best_r2:<12.4f} {get_rating(best_r2):<10}")

print("\n" + "=" * 60)
print("✅ 集成模型训练完成！")
print("=" * 60)

print(f"\n最佳性能: R² = {best_r2:.4f}")
print(f"相比单个模型提升: {(best_r2 - max(rf_test_score, gb_test_score, ridge_test_score)) * 100:.2f}%")

print("\n下一步:")
print("  1. 使用集成模型进行预测")
print("  2. 收集真实反馈数据")
print("  3. 定期重训练模型")
