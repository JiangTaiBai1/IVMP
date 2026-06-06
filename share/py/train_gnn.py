"""
GNN 模型训练脚本 — 直接运行此文件即可训练。

用法：
    cd py/prediction_service
    python train_gnn.py

可选参数（修改下方 CONFIG 即可）：
    DATA_DIR       - CSV 数据目录
    PRETRAIN_EPOCHS - 掩码预训练轮数（越多越好，但越慢）
    FINETUNE_EPOCHS - 产量预测微调轮数
    MODEL_DIR      - 模型保存目录
"""

import logging
import sys
from pathlib import Path

# 配置日志，方便看训练进度
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger(__name__)

# ── 训练配置（按需修改） ──────────────────────────────────────────────
CONFIG = {
    "DATA_DIR":        Path(__file__).parent / "data",
    "MODEL_DIR":       Path(__file__).parent / "models" / "gnn",
    "PRETRAIN_EPOCHS": 20,    # 掩码预训练轮数，建议 15-30
    "FINETUNE_EPOCHS": 80,    # 产量预测微调轮数，建议 50-100
    "WINDOW_DAYS":     30,    # 滑动窗口天数（目标变量取最近N天均值）
}
# ─────────────────────────────────────────────────────────────────────


def main():
    logger.info("=" * 60)
    logger.info("GNN 模型训练开始")
    logger.info("数据目录: %s", CONFIG["DATA_DIR"])
    logger.info("模型目录: %s", CONFIG["MODEL_DIR"])
    logger.info("预训练轮数: %d  微调轮数: %d", CONFIG["PRETRAIN_EPOCHS"], CONFIG["FINETUNE_EPOCHS"])
    logger.info("=" * 60)

    # ── 1. 检查依赖 ───────────────────────────────────────────────
    try:
        import torch
        logger.info("✅ PyTorch 版本: %s", torch.__version__)
    except ImportError:
        logger.error("❌ PyTorch 未安装！请先运行：")
        logger.error("   pip install torch --index-url https://download.pytorch.org/whl/cpu")
        logger.error("   pip install torch_geometric")
        sys.exit(1)

    try:
        import torch_geometric
        logger.info("✅ PyG 版本: %s", torch_geometric.__version__)
    except ImportError:
        logger.error("❌ torch_geometric 未安装！请先运行：")
        logger.error("   pip install torch_geometric")
        sys.exit(1)

    # ── 2. 检查数据文件 ───────────────────────────────────────────
    data_dir = CONFIG["DATA_DIR"]
    required = ["fields.csv", "crops.csv", "daily_harvest.csv", "daily_weather.csv", "edges_planted.csv"]
    missing = [f for f in required if not (data_dir / f).exists()]
    if missing:
        logger.error("❌ 缺少数据文件: %s", missing)
        logger.error("   请确认 data/ 目录下有这些文件")
        sys.exit(1)
    logger.info("✅ 数据文件检查通过")

    # ── 3. 加载数据 ───────────────────────────────────────────────
    logger.info("正在加载数据...")
    from app.services.gnn.data_pipeline import DataPipeline
    from app.services.gnn.phenology_model import PhenologyModel

    pipeline = DataPipeline(data_dir=data_dir)
    dfs = pipeline.load_all()

    logger.info("  地块数: %d", len(dfs.fields_df))
    logger.info("  品类数: %d", len(dfs.crops_df))
    logger.info("  时间节点数: %d", len(dfs.time_df))
    logger.info("  工人组数: %d", len(dfs.workers_df))
    logger.info("  采摘记录数: %d", len(dfs.records_df))
    logger.info("  种植边数: %d", len(dfs.edges_planted_df))

    # 成熟度数据（缺失时自动生成）
    if dfs.maturity_missing:
        logger.info("daily_maturity.csv 不存在，正在用 PhenologyModel 自动生成...")
        pm = PhenologyModel()
        maturity_df = pm.generate_all_maturity(
            dfs.weather_df, dfs.edges_planted_df, dfs.crops_df
        )
        logger.info("  自动生成成熟度记录数: %d", len(maturity_df))
    else:
        maturity_df = dfs.maturity_df
        logger.info("  成熟度记录数: %d", len(maturity_df))

    # ── 4. 初始化服务并训练 ───────────────────────────────────────
    logger.info("正在初始化 GNN 服务...")
    from app.services.gnn.gnn_service import GNNPredictionService

    service = GNNPredictionService(model_dir=CONFIG["MODEL_DIR"])

    logger.info("开始训练...")
    result = service.train_raw(
        fields_df        = dfs.fields_df,
        crops_df         = dfs.crops_df,
        time_df          = dfs.time_df,
        workers_df       = dfs.workers_df,
        records_df       = dfs.records_df,
        edges_planted_df = dfs.edges_planted_df,
        maturity_df      = maturity_df,
        pretrain_epochs  = CONFIG["PRETRAIN_EPOCHS"],
        finetune_epochs  = CONFIG["FINETUNE_EPOCHS"],
        window_days      = CONFIG["WINDOW_DAYS"],
    )

    # ── 5. 输出结果 ───────────────────────────────────────────────
    logger.info("=" * 60)
    logger.info("✅ 训练完成！")
    logger.info("  版本号:    %s", result["version_code"])
    logger.info("  总轮数:    %d", result["epochs"])
    logger.info("  训练损失:  %.6f", result["train_loss"])
    logger.info("  最佳 R²:   %.4f  %s",
        result["best_r2"],
        "（优秀）" if result["best_r2"] >= 0.8
        else "（良好）" if result["best_r2"] >= 0.6
        else "（一般，建议增加训练轮数或补充更多数据）"
    )
    logger.info("  节点统计:")
    for node_type, count in result["node_counts"].items():
        logger.info("    %s: %d 个节点", node_type, count)
    logger.info("  模型保存至: %s", CONFIG["MODEL_DIR"])
    logger.info("=" * 60)

    # ── 6. 快速推理测试 ───────────────────────────────────────────
    logger.info("正在进行推理测试...")
    try:
        import torch
        # 取第一个地块做测试
        first_field = list(service.graph_builder.field_id_map.keys())[0]
        test_result = service.predict_raw(
            field_id=first_field,
            crop_id=list(service.graph_builder.crop_id_map.keys())[0],
            target_date="2024-05-01",
        )
        logger.info("推理测试通过:")
        logger.info("  地块 %s 预测产量: %.1f kg (p10=%.1f, p90=%.1f, 置信度=%.2f)",
            first_field,
            test_result["expected"],
            test_result["p10"],
            test_result["p90"],
            test_result["confidence"],
        )
    except Exception as e:
        logger.warning("推理测试失败（不影响模型保存）: %s", e)

    logger.info("训练脚本执行完毕。")


if __name__ == "__main__":
    main()
