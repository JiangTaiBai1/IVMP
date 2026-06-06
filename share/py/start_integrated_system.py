#!/usr/bin/env python3
"""
整合系统启动脚本
启动修复后的统一预测服务
"""

import sys
import os
from pathlib import Path

# 添加项目路径
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

def main():
    """启动整合后的预测系统"""
    print("🚀 启动整合后的预测系统...")
    
    try:
        # 检查配置文件
        config_file = project_root / "config" / "integration_config.json"
        if not config_file.exists():
            print("❌ 整合配置文件不存在，请先运行部署脚本")
            return False
        
        # 导入并测试统一预测服务
        from app.services.unified_prediction_service import UnifiedPredictionService
        
        unified_service = UnifiedPredictionService()
        print("✅ 统一预测服务加载成功")
        
        # 显示系统状态
        status = unified_service.get_system_status()
        print("\n📊 系统状态:")
        print(f"   SGD服务:")
        print(f"     - 反馈数量: {status['sgd_service']['feedback_count']}")
        print(f"     - 集成分类器: {status['sgd_service']['ensemble_size']}个")
        print(f"     - 运行阶段: {status['sgd_service']['stage']}")
        print(f"   GNN服务:")
        print(f"     - 模型状态: {'已加载' if status['gnn_service']['model_loaded'] else '未加载'}")
        print(f"     - 数据状态: {'可用' if status['gnn_service']['data_available'] else '不可用'}")
        print(f"   性能统计:")
        print(f"     - SGD预测次数: {status['performance_stats']['sgd_predictions']}")
        print(f"     - GNN预测次数: {status['performance_stats']['gnn_predictions']}")
        print(f"     - 集成预测次数: {status['performance_stats']['ensemble_predictions']}")
        
        # 测试预测功能
        print("\n🧪 测试预测功能...")
        test_result = unified_service.predict(
            mode="target",
            fruit_type="apple", 
            target_weight=5000,
            season="autumn",
            terrain_type="plain",
            worker_skill_level="medium",
            urgency="normal",
            weather_condition="sunny"
        )
        
        print("✅ 预测测试成功:")
        print(f"   预测方法: {test_result.get('prediction_method', 'unknown')}")
        print(f"   预测重量: {test_result.get('predicted_harvest_weight', 0):.2f} kg")
        print(f"   预测成本: {test_result.get('total_cost', 0):.2f} 元")
        print(f"   选择原因: {test_result.get('model_selection', {}).get('selection_reason', 'unknown')}")
        
        # 启动FastAPI服务
        try:
            import uvicorn
            print("\n🌐 启动Web服务...")
            print("   API文档: http://localhost:8000/docs")
            print("   系统状态: http://localhost:8000/api/system/status")
            
            uvicorn.run(
                "main:app",
                host="0.0.0.0",
                port=8000,
                reload=False,
                log_level="info"
            )
        except ImportError:
            print("⚠️ uvicorn未安装，请手动启动服务")
            print("整合系统已准备就绪，可通过API调用使用")
        
    except Exception as e:
        print(f"❌ 启动失败: {str(e)}")
        import traceback
        print(f"详细错误: {traceback.format_exc()}")
        return False

if __name__ == "__main__":
    main()
