"""
特征重要性分析
使用随机森林分析哪些特征最重要
"""
import csv
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split

print("=" * 60)
print("特征重要性分析")
print("=" * 60)

# 加载数据
print("\n加载数据...")
rows = []
with open('data/daily_harvest_realistic_debug.csv', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        rows.append(row)

print(f"总记录数: {len(rows)}")

# 提取特征和目标
print("\n提取特征...")

# 特征映射
fruit_map = {'strawberry': 0, 'grape': 1, 'apple': 2, 'orange': 3, 'pear': 4}
season_map = {'spring': 0, 'summer': 1, 'autumn': 2, 'winter': 3}
terrain_map = {'plain': 0, 'hilly': 1, 'mountain': 2}
skill_map = {'low': 0, 'medium': 1, 'high': 2}
weather_map = {'sunny': 0, 'cloudy': 1, 'rainy': 2, 'foggy': 3, 'stormy': 4}

X = []
y = []
feature_names = [
    'fruit_type', 'season', 'terrain', 'skill', 'weather',
    'workers', 'labor_hours'
]

for row in rows:
    features = [
        fruit_map.get(row['_fruit_type'], 0),
        season_map.get(row['_season'], 0),
        terrain_map.get(row['_terrain'], 0),
        skill_map.get(row['_skill'], 0),
        weather_map.get(row['weather_condition'], 0),
        float(row['labor_hours']) / 8,  # 工人数
        float(row['labor_hours']),
    ]
    X.append(features)
    y.append(float(row['_efficiency']))

X = np.array(X)
y = np.array(y)

print(f"特征矩阵: {X.shape}")
print(f"目标向量: {y.shape}")

# 划分训练集和测试集
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print(f"\n训练集: {X_train.shape[0]} 条")
print(f"测试集: {X_test.shape[0]} 条")

# 训练随机森林
print("\n训练随机森林...")
rf = RandomForestRegressor(
    n_estimators=100,
    max_depth=15,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42
)

rf.fit(X_train, y_train)

# 评估性能
train_score = rf.score(X_train, y_train)
test_score = rf.score(X_test, y_test)

print(f"\n随机森林性能:")
print(f"  训练集 R²: {train_score:.4f}")
print(f"  测试集 R²: {test_score:.4f}")

# 特征重要性
importances = rf.feature_importances_
indices = np.argsort(importances)[::-1]

print(f"\n特征重要性排名:")
print(f"{'排名':<6} {'特征':<20} {'重要性':<12} {'累积':<12}")
print("-" * 60)

cumulative = 0
for i, idx in enumerate(indices):
    cumulative += importances[idx]
    print(f"{i+1:<6} {feature_names[idx]:<20} {importances[idx]:<12.4f} {cumulative:<12.4f}")

# 建议
print("\n" + "=" * 60)
print("优化建议:")
print("=" * 60)

important_features = [feature_names[i] for i in indices if importances[i] > 0.05]
unimportant_features = [feature_names[i] for i in indices if importances[i] < 0.05]

if important_features:
    print(f"\n✅ 重要特征（保留）:")
    for feat in important_features:
        idx = feature_names.index(feat)
        print(f"   - {feat}: {importances[idx]:.4f}")

if unimportant_features:
    print(f"\n⚠️ 不重要特征（可考虑移除）:")
    for feat in unimportant_features:
        idx = feature_names.index(feat)
        print(f"   - {feat}: {importances[idx]:.4f}")

print("\n" + "=" * 60)
