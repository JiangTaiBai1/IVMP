"""
果蔬视觉模型训练脚本
标准：果蔬视觉数据采集与标注标准 V1.0

三个任务按顺序执行，也可单独注释掉不需要的部分：
  1. 种类检测   fruit_detect
  2. 品质分级   fruit_quality（分类任务）
  3. 缺陷识别   fruit_defect

使用方式：
  python train_fruit.py
"""

from ultralytics import YOLO

# ────────────────────────────────────────────────
# 公共训练参数
# 根据实际硬件调整 device 和 batch
# ────────────────────────────────────────────────
DEVICE = 0          # GPU 编号；无 GPU 时改为 "cpu"
WORKERS = 4         # 数据加载线程数；根据 CPU 核数调整，过多可能反而慢（windows 一般为 0 或 2）

# ────────────────────────────────────────────────
# 任务一：种类检测
# 输入：多果图、单果图、分果带图
# 输出：边界框 + 品类标签
# ────────────────────────────────────────────────
def train_detect():
    model = YOLO("yolo11s.pt")          # 以预训练权重为起点
    results = model.train(
        data="datasets/fruit_detect/fruit_detect.yaml",
        epochs=100,
        imgsz=640,
        batch=16,
        device=DEVICE,
        workers=WORKERS,
        project="runs/fruit_detect",    # 训练结果保存目录
        name="exp",
        patience=20,                    # 连续 20 epoch 无提升则提前停止
    )
    return results


# ────────────────────────────────────────────────
# 任务二：品质分级（分类任务）
# 输入：单果清晰图（A / B / C / NG 各一个文件夹）
# 输出：品质等级标签
# 注意：每个品类单独训一个品质分级模型
# ────────────────────────────────────────────────
def train_quality():
    model = YOLO("yolo11s-cls.pt")      # 分类专用预训练权重
    results = model.train(
        data="datasets/fruit_quality",  # 直接指向数据集根目录
        epochs=100,
        imgsz=224,
        batch=64,
        device=DEVICE,
        workers=WORKERS,
        project="runs/fruit_quality",
        name="exp",
        patience=20,
        # 品质任务不建议使用过强颜色增强，颜色是判级关键信号
        hsv_h=0.01,
        hsv_s=0.3,
        hsv_v=0.3,
    )
    return results


# ────────────────────────────────────────────────
# 任务三：缺陷识别（检测任务）
# 输入：单果清晰图 + 缺陷边界框标注
# 输出：缺陷类型 + 缺陷位置
# ────────────────────────────────────────────────
def train_defect():
    model = YOLO("yolo11s.pt")
    results = model.train(
        data="datasets/fruit_defect/fruit_defect.yaml",
        epochs=100,
        imgsz=640,
        batch=16,
        device=DEVICE,
        workers=WORKERS,
        project="runs/fruit_defect",
        name="exp",
        patience=20,
    )
    return results


# ────────────────────────────────────────────────
# 主入口：按需开启或关闭各任务
# ────────────────────────────────────────────────
if __name__ == "__main__":
    # 阶段一：先训种类检测（数据准备好后取消注释）
    # train_detect()

    # 阶段二：再训品质分级（数据准备好后取消注释）
    # train_quality()

    # 阶段三：最后训缺陷识别（数据准备好后取消注释）
    # train_defect()

    print("请确认数据已按标准准备好后，取消对应训练函数的注释再执行。")
    print("数据目录说明：")
    print("  种类检测  → datasets/fruit_detect/")
    print("  品质分级  → datasets/fruit_quality/")
    print("  缺陷识别  → datasets/fruit_defect/")
