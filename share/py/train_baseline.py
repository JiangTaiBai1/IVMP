"""
基线模型训练脚本 - 用于验证数据是否有预测信号
使用简单的分组均值和线性回归作为基线
"""
import csv
import math
from collections import defaultdict

print("=" * 60)
print("基线模型训练 - 数据质量验证")
print("=" * 60)

# 加载数据
rows = []
with open('data/daily_harvest_realistic.csv', encoding='utf-8') as f:
    for row in csv.DictReader(f):
        actual_weight = float(row.get('actual_harvest_kg') or 0)
        labor_h = float(row.get('labor_hours') or 8)
        workers = max(1, round(labor_h / 8))
        
        if actual_weight > 0 and workers > 0:
            efficiency = actual_weight / workers
            rows.append({
                'weight': actual_weight,
                'workers': workers,
                'efficiency': efficiency,
                'field_id': row.get('field_id'),
                'crop_id': row.get('crop_id'),
            })

print(f"\n总记录数: {len(rows)}")

# 按80/20划分训练集和测试集
split_idx = int(len(rows) * 0.8)
train_rows = rows[:split_idx]
test_rows = rows[split_idx:]

print(f"训练集: {len(train_rows)} 条")
print(f"测试集: {len(test_rows)} 条")

# ============================================================
# 基线1：全局均值
# ============================================================
print("\n" + "=" * 60)
print("基线1：全局均值")
print("=" * 60)

train_efficiencies = [r['efficiency'] for r in train_rows]
global_mean = sum(train_efficiencies) / len(train_efficiencies)

print(f"训练集平均效率: {global_mean:.2f} kg/人/天")

# 在测试集上评估
test_true = [r['efficiency'] for r in test_rows]
test_pred = [global_mean] * len(test_rows)

# 计算R²
mean_true = sum(test_true) / len(test_true)
ss_tot = sum((y - mean_true) ** 2 for y in test_true)
ss_res = sum((yt - yp) ** 2 for yt, yp in zip(test_true, test_pred))
r2_baseline1 = 1.0 - ss_res / ss_tot if ss_tot > 0 else 0.0

rmse = math.sqrt(sum((yt - yp) ** 2 for yt, yp in zip(test_true, test_pred)) / len(test_true))
mae = sum(abs(yt - yp) for yt, yp in zip(test_true, test_pred)) / len(test_true)

print(f"\n测试集性能:")
print(f"  R²:   {r2_baseline1:.4f}")
print(f"  RMSE: {rmse:.2f}")
print(f"  MAE:  {mae:.2f}")

# ============================================================
# 基线2：按crop_id分组均值
# ============================================================
print("\n" + "=" * 60)
print("基线2：按crop_id分组均值")
print("=" * 60)

# 计算每个crop_id的平均效率
crop_means = defaultdict(list)
for r in train_rows:
    crop_means[r['crop_id']].append(r['efficiency'])

crop_avg = {}
for crop_id, efficiencies in crop_means.items():
    crop_avg[crop_id] = sum(efficiencies) / len(efficiencies)
    print(f"  {crop_id}: {crop_avg[crop_id]:.2f} kg/人/天 ({len(efficiencies)} 条)")

# 在测试集上评估
test_pred2 = []
for r in test_rows:
    crop_id = r['crop_id']
    pred = crop_avg.get(crop_id, global_mean)  # 如果crop_id未见过，使用全局均值
    test_pred2.append(pred)

ss_res2 = sum((yt - yp) ** 2 for yt, yp in zip(test_true, test_pred2))
r2_baseline2 = 1.0 - ss_res2 / ss_tot if ss_tot > 0 else 0.0

rmse2 = math.sqrt(sum((yt - yp) ** 2 for yt, yp in zip(test_true, test_pred2)) / len(test_true))
mae2 = sum(abs(yt - yp) for yt, yp in zip(test_true, test_pred2)) / len(test_true)

print(f"\n测试集性能:")
print(f"  R²:   {r2_baseline2:.4f}")
print(f"  RMSE: {rmse2:.2f}")
print(f"  MAE:  {mae2:.2f}")

improvement = (r2_baseline2 - r2_baseline1) * 100
print(f"\n相比全局均值提升: {improvement:.2f}%")

# ============================================================
# 基线3：按field_id分组均值
# ============================================================
print("\n" + "=" * 60)
print("基线3：按field_id分组均值")
print("=" * 60)

# 计算每个field_id的平均效率
field_means = defaultdict(list)
for r in train_rows:
    field_means[r['field_id']].append(r['efficiency'])

field_avg = {}
for field_id, efficiencies in field_means.items():
    field_avg[field_id] = sum(efficiencies) / len(efficiencies)
    print(f"  {field_id}: {field_avg[field_id]:.2f} kg/人/天 ({len(efficiencies)} 条)")

# 在测试集上评估
test_pred3 = []
for r in test_rows:
    field_id = r['field_id']
    pred = field_avg.get(field_id, global_mean)
    test_pred3.append(pred)

ss_res3 = sum((yt - yp) ** 2 for yt, yp in zip(test_true, test_pred3))
r2_baseline3 = 1.0 - ss_res3 / ss_tot if ss_tot > 0 else 0.0

rmse3 = math.sqrt(sum((yt - yp) ** 2 for yt, yp in zip(test_true, test_pred3)) / len(test_true))
mae3 = sum(abs(yt - yp) for yt, yp in zip(test_true, test_pred3)) / len(test_true)

print(f"\n测试集性能:")
print(f"  R²:   {r2_baseline3:.4f}")
print(f"  RMSE: {rmse3:.2f}")
print(f"  MAE:  {mae3:.2f}")

improvement3 = (r2_baseline3 - r2_baseline1) * 100
print(f"\n相比全局均值提升: {improvement3:.2f}%")

# ============================================================
# 总结
# ============================================================
print("\n" + "=" * 60)
print("基线模型对比")
print("=" * 60)

print(f"\n{'模型':<20} {'R²':<10} {'RMSE':<10} {'MAE':<10}")
print("-" * 60)
print(f"{'全局均值':<20} {r2_baseline1:<10.4f} {rmse:<10.2f} {mae:<10.2f}")
print(f"{'按crop_id分组':<20} {r2_baseline2:<10.4f} {rmse2:<10.2f} {mae2:<10.2f}")
print(f"{'按field_id分组':<20} {r2_baseline3:<10.4f} {rmse3:<10.2f} {mae3:<10.2f}")

print("\n" + "=" * 60)
print("结论")
print("=" * 60)

if r2_baseline2 > 0.1 or r2_baseline3 > 0.1:
    print("✅ 数据有预测信号！")
    print(f"   - crop_id 可以解释 {r2_baseline2*100:.1f}% 的方差")
    print(f"   - field_id 可以解释 {r2_baseline3*100:.1f}% 的方差")
    print("\n建议：")
    print("   1. 使用更复杂的模型（随机森林、XGBoost）")
    print("   2. 添加更多特征（天气、季节、技能等）")
    print("   3. 特征工程和交互特征")
else:
    print("⚠️ 数据预测信号很弱！")
    print(f"   - crop_id 只能解释 {r2_baseline2*100:.1f}% 的方差")
    print(f"   - field_id 只能解释 {r2_baseline3*100:.1f}% 的方差")
    print("\n可能的原因：")
    print("   1. 数据质量问题（噪声太大）")
    print("   2. 效率受随机因素影响大")
    print("   3. 缺少关键特征")
    print("\n建议：")
    print("   1. 检查数据收集过程")
    print("   2. 增加数据量")
    print("   3. 收集更多特征")

print("\n" + "=" * 60)
