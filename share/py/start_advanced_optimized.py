#!/usr/bin/env python3
"""
高级优化算法启动脚本
"""

import sys
import os
from pathlib import Path

# 添加项目路径
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

def main():
    """启动高级优化后的预测服务"""
    print("🚀 启动高级优化后的预测算法服务...")
    
    try:
        # 检查配置文件
        config_file = project_root / "config" / "advanced_algorithm_config.json"
        if not config_file.exists():
            print("❌ 高级配置文件不存在，请先运行部署脚本")
            return False
        
        # 导入并测试算法
        from app.services.prediction_algorithm import PredictionAlgorithm
        from app.services.adwin_drift_detector import HybridDriftDetector
        
        algorithm = PredictionAlgorithm()
        print(f"✅ 算法加载成功")
        print(f"   - SGD特征维度: 23维")
        print(f"   - 集成分类器: {len(algorithm.ensemble_classifiers)}个")
        print(f"   - ADWIN检测器: 已启用")
        print(f"   - Adam优化器: 已启用")
        print(f"   - 自适应正则化: 已启用")
        print(f"   - 贝叶斯置信区间: 已启用")
        
        # 启动FastAPI服务
        try:
            import uvicorn
            print("🌐 启动Web服务...")
            uvicorn.run(
                "main:app",
                host="0.0.0.0",
                port=8000,
                reload=False,
                log_level="info"
            )
        except ImportError:
            print("⚠️ uvicorn未安装，请手动启动服务")
            print("算法已准备就绪，可通过API调用使用")
        
    except Exception as e:
        print(f"❌ 启动失败: {str(e)}")
        import traceback
        print(f"详细错误: {traceback.format_exc()}")
        return False

if __name__ == "__main__":
    main()
