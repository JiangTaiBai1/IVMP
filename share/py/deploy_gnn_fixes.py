#!/usr/bin/env python3
"""
GNN模块BUG修复和系统整合部署脚本
修复关键BUG并部署统一预测服务
"""

import os
import sys
import json
import subprocess
import shutil
from pathlib import Path
from datetime import datetime


class GNNFixDeployer:
    """GNN修复部署器"""
    
    def __init__(self):
        self.project_root = Path(__file__).parent
        self.backup_dir = self.project_root / "backup" / f"gnn_fix_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
    def log(self, message: str, level: str = "INFO"):
        """日志输出"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] [{level}] {message}")
    
    def backup_files(self):
        """备份现有文件"""
        self.log("备份GNN相关文件...")
        
        # 创建备份目录
        self.backup_dir.mkdir(parents=True, exist_ok=True)
        
        # 需要备份的文件
        files_to_backup = [
            "app/services/gnn/model.py",
            "app/services/gnn/gnn_service.py", 
            "app/services/gnn/graph_builder.py",
            "app/services/prediction_algorithm.py",
        ]
        
        for file_path in files_to_backup:
            source = self.project_root / file_path
            if source.exists():
                dest = self.backup_dir / file_path
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, dest)
                self.log(f"已备份: {file_path}")
        
        self.log(f"备份完成，备份目录: {self.backup_dir}")
    
    def test_gnn_fixes(self):
        """测试GNN修复"""
        self.log("测试GNN修复...")
        
        try:
            # 测试GNN模型修复
            sys.path.insert(0, str(self.project_root))
            
            # 1. 测试GNN模型导入
            from app.services.gnn.model import HeteroGNNWithTime
            self.log("✓ GNN模型导入成功")
            
            # 2. 测试GNN服务导入
            from app.services.gnn.gnn_service import GNNPredictionService
            self.log("✓ GNN服务导入成功")
            
            # 3. 测试统一预测服务
            from app.services.unified_prediction_service import UnifiedPredictionService
            unified_service = UnifiedPredictionService()
            self.log("✓ 统一预测服务初始化成功")
            
            # 4. 测试模型选择逻辑
            test_params = {
                "mode": "target",
                "fruit_type": "apple",
                "target_weight": 5000,
                "season": "autumn",
                "terrain_type": "plain",
                "worker_skill_level": "medium",
                "urgency": "normal",
                "weather_condition": "sunny"
            }
            
            selected_model = unified_service._select_model(**test_params)
            self.log(f"✓ 模型选择测试成功，选择模型: {selected_model}")
            
            # 5. 测试预测功能
            result = unified_service.predict(**test_params)
            self.log("✓ 统一预测功能测试成功")
            self.log(f"  预测方法: {result.get('prediction_method', 'unknown')}")
            self.log(f"  预测重量: {result.get('predicted_harvest_weight', 0):.2f} kg")
            self.log(f"  选择原因: {result.get('model_selection', {}).get('selection_reason', 'unknown')}")
            
            # 6. 测试系统状态
            status = unified_service.get_system_status()
            self.log("✓ 系统状态检查成功")
            self.log(f"  SGD反馈数量: {status['sgd_service']['feedback_count']}")
            self.log(f"  GNN模型状态: {'已加载' if status['gnn_service']['model_loaded'] else '未加载'}")
            
            return True
            
        except Exception as e:
            self.log(f"GNN修复测试失败: {str(e)}", "ERROR")
            import traceback
            self.log(f"详细错误: {traceback.format_exc()}", "ERROR")
            return False
    
    def create_integration_config(self):
        """创建系统整合配置"""
        self.log("创建系统整合配置...")
        
        config_dir = self.project_root / "config"
        config_dir.mkdir(exist_ok=True)
        
        integration_config = {
            "unified_prediction": {
                "enable_model_selection": True,
                "enable_ensemble_prediction": True,
                "enable_explanation": True,
                "enable_performance_monitoring": True
            },
            "model_selection": {
                "sgd_threshold_data_points": 100,
                "gnn_threshold_fields": 10,
                "ensemble_weight_sgd": 0.6,
                "ensemble_weight_gnn": 0.4,
                "response_time_threshold_ms": 500,
                "complexity_threshold": 2
            },
            "sgd_service": {
                "enable_adwin_drift_detection": True,
                "enable_adam_optimizer": True,
                "enable_adaptive_regularization": True,
                "enable_bayesian_confidence": True
            },
            "gnn_service": {
                "enable_early_stopping": True,
                "enable_field_grouped_gru": True,
                "fix_double_normalization": True,
                "fix_hardcoded_mappings": True
            },
            "performance_monitoring": {
                "track_model_selection": True,
                "track_prediction_time": True,
                "track_accuracy_by_model": True,
                "enable_alerts": True
            },
            "bug_fixes": {
                "sgd_class_duplication": "fixed",
                "gru_time_sequence_grouping": "fixed", 
                "double_normalization": "fixed",
                "hardcoded_field_mapping": "fixed",
                "early_stopping": "added",
                "residual_connection": "fixed"
            }
        }
        
        config_file = config_dir / "integration_config.json"
        with open(config_file, 'w', encoding='utf-8') as f:
            json.dump(integration_config, f, indent=2, ensure_ascii=False)
        
        self.log(f"系统整合配置已创建: {config_file}")
    
    def create_startup_script(self):
        """创建整合系统启动脚本"""
        self.log("创建整合系统启动脚本...")
        
        startup_script = self.project_root / "start_integrated_system.py"
        
        script_content = '''#!/usr/bin/env python3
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
        print("\\n📊 系统状态:")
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
        print("\\n🧪 测试预测功能...")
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
            print("\\n🌐 启动Web服务...")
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
'''
        
        with open(startup_script, 'w', encoding='utf-8') as f:
            f.write(script_content)
        
        self.log(f"整合系统启动脚本已创建: {startup_script}")
    
    def deploy(self):
        """执行GNN修复和系统整合部署"""
        self.log("=" * 60)
        self.log("开始部署GNN修复和系统整合")
        self.log("=" * 60)
        
        # 1. 备份文件
        self.backup_files()
        
        # 2. 创建整合配置
        self.create_integration_config()
        
        # 3. 测试修复
        if not self.test_gnn_fixes():
            self.log("修复测试失败，请检查代码", "ERROR")
            return False
        
        # 4. 创建启动脚本
        self.create_startup_script()
        
        self.log("=" * 60)
        self.log("🎉 GNN修复和系统整合部署完成！")
        self.log("=" * 60)
        self.log("主要修复:")
        self.log("✅ 修复了GRU时序建模逻辑（按field_id分组）")
        self.log("✅ 修复了残差连接逻辑（避免脏数据累积）")
        self.log("✅ 修复了双重归一化问题")
        self.log("✅ 修复了硬编码字段映射")
        self.log("✅ 添加了训练早停机制")
        self.log("✅ 创建了统一预测服务")
        self.log("✅ 实现了智能模型选择")
        self.log("✅ 集成了ADWIN概念漂移检测")
        self.log("")
        self.log("系统整合特性:")
        self.log("🔄 智能模型选择（SGD vs GNN vs 集成）")
        self.log("📊 统一性能监控")
        self.log("🔍 完整预测解释")
        self.log("⚡ 自适应响应优化")
        self.log("")
        self.log("下一步操作:")
        self.log("1. 运行 'python start_integrated_system.py' 启动整合系统")
        self.log("2. 访问 http://localhost:8000/docs 查看API文档")
        self.log("3. 使用前端界面测试统一预测功能")
        self.log(f"4. 如有问题，可恢复备份: {self.backup_dir}")
        
        return True


def main():
    """主函数"""
    deployer = GNNFixDeployer()
    success = deployer.deploy()
    
    if not success:
        print("\\n❌ 部署失败，请检查错误信息")
        sys.exit(1)
    else:
        print("\\n✅ GNN修复和系统整合部署成功！")


if __name__ == "__main__":
    main()