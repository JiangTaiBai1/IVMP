"""分析训练数据的效率分布"""
import csv

rows = []
with open('data/daily_harvest.csv', encoding='utf-8') as f:
    for row in csv.DictReader(f):
        actual_weight = float(row.get('actual_harvest_kg') or 0)
        labor_h = float(row.get('labor_hours') or 8)
        workers = max(1, round(labor_h / 8))
        work_days = 1
        
        if actual_weight > 0 and workers > 0:
            efficiency = actual_weight / (workers * work_days)
            rows.append({
                'weight': actual_weight,
                'labor_hours': labor_h,
                'workers': workers,
                'efficiency': efficiency
            })

print(f"总记录数: {len(rows)}")
print(f"\n前10条记录:")
for i, r in enumerate(rows[:10]):
    print(f"  {i+1}. 采摘量:{r['weight']:.1f}kg, 工时:{r['labor_hours']:.1f}h, 工人数:{r['workers']}, 效率:{r['efficiency']:.2f}kg/人/天")

efficiencies = [r['efficiency'] for r in rows]
efficiencies.sort()

print(f"\n效率统计:")
print(f"  最小值: {min(efficiencies):.2f} kg/人/天")
print(f"  最大值: {max(efficiencies):.2f} kg/人/天")
print(f"  平均值: {sum(efficiencies)/len(efficiencies):.2f} kg/人/天")
print(f"  中位数: {efficiencies[len(efficiencies)//2]:.2f} kg/人/天")
print(f"  P25: {efficiencies[len(efficiencies)//4]:.2f} kg/人/天")
print(f"  P75: {efficiencies[len(efficiencies)*3//4]:.2f} kg/人/天")

print(f"\n效率分布:")
ranges = [(0, 50), (50, 100), (100, 150), (150, 200), (200, 300), (300, 1000)]
for low, high in ranges:
    count = sum(1 for e in efficiencies if low <= e < high)
    pct = count / len(efficiencies) * 100
    print(f"  {low}-{high}: {count} 条 ({pct:.1f}%)")
