#!/usr/bin/env python3
"""
优化算法启动脚本
"""

import sys
import os
from pathlib import Path

# 添加项目路径
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

def main():
    """启动优化后的预测服务"""
    print("🚀 启动优化后的预测算法服务...")
    
    try:
        # 检查配置文件
        config_file = project_root / "config" / "algorithm_config.json"
        if not config_file.exists():
            print("❌ 配置文件不存在，请先运行部署脚本")
            return False
        
        # 导入并测试算法
        from app.services.prediction_algorithm import PredictionAlgorithm
        algorithm = PredictionAlgorithm()
        print(f"✅ 算法加载成功，集成分类器数量: {len(algorithm.ensemble_classifiers)}")
        
        # 启动FastAPI服务
        import uvicorn
        print("🌐 启动Web服务...")
        uvicorn.run(
            "main:app",
            host="0.0.0.0",
            port=8000,
            reload=False,
            log_level="info"
        )
        
    except Exception as e:
        print(f"❌ 启动失败: {str(e)}")
        return False

if __name__ == "__main__":
    main()
