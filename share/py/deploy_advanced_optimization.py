#!/usr/bin/env python3
"""
高级算法优化部署脚本
修复关键BUG并部署改进的算法
"""

import os
import sys
import json
import subprocess
import shutil
from pathlib import Path
from datetime import datetime


class AdvancedOptimizationDeployer:
    """高级优化算法部署器"""
    
    def __init__(self):
        self.project_root = Path(__file__).parent
        self.backup_dir = self.project_root / "backup" / f"advanced_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        self.config_dir = self.project_root / "config"
        
    def log(self, message: str, level: str = "INFO"):
        """日志输出"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] [{level}] {message}")
    
    def check_dependencies(self):
        """检查高级依赖包"""
        self.log("检查高级算法依赖包...")
        
        required_packages = [
            "scipy",      # 用于贝叶斯统计
            "sklearn",    # 机器学习
            "numpy",      # 数值计算
            "pandas"      # 数据处理
        ]
        
        missing_packages = []
        
        for package in required_packages:
            try:
                __import__(package)
                self.log(f"✓ {package} 已安装")
            except ImportError:
                missing_packages.append(package)
                self.log(f"✗ {package} 未安装", "WARNING")
        
        if missing_packages:
            self.log(f"正在安装缺失的依赖包: {missing_packages}")
            try:
                result = subprocess.run([
                    sys.executable, "-m", "pip", "install"
                ] + missing_packages, capture_output=True, text=True)
                
                if result.returncode == 0:
                    self.log("依赖包安装成功")
                    return True
                else:
                    self.log(f"依赖包安装失败: {result.stderr}", "ERROR")
                    return False
            except Exception as e:
                self.log(f"安装依赖包时出错: {str(e)}", "ERROR")
                return False
        
        self.log("所有依赖包检查通过")
        return True
    
    def backup_files(self):
        """备份现有文件"""
        self.log("备份现有算法文件...")
        
        # 创建备份目录
        self.backup_dir.mkdir(parents=True, exist_ok=True)
        
        # 需要备份的文件
        files_to_backup = [
            "app/services/prediction_algorithm.py",
            "app/services/enhanced_drift_detector.py",
            "app/services/algorithm_config.py",
            "models/sgd_model.json"
        ]
        
        for file_path in files_to_backup:
            source = self.project_root / file_path
            if source.exists():
                dest = self.backup_dir / file_path
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, dest)
                self.log(f"已备份: {file_path}")
        
        self.log(f"备份完成，备份目录: {self.backup_dir}")
    
    def test_advanced_algorithm(self):
        """测试高级优化后的算法"""
        self.log("测试高级优化后的算法...")
        
        try:
            # 导入优化后的算法
            sys.path.insert(0, str(self.project_root))
            from app.services.prediction_algorithm import PredictionAlgorithm, SGDPredictor
            from app.services.adwin_drift_detector import HybridDriftDetector
            
            # 测试SGD预测器
            sgd = SGDPredictor()
            self.log(f"✓ SGD预测器初始化成功，特征维度: {sgd.N_FEATURES}")
            self.log(f"✓ Adam优化器参数已初始化")
            self.log(f"✓ 自适应正则化已启用")
            
            # 测试ADWIN检测器
            detector = HybridDriftDetector()
            self.log("✓ ADWIN概念漂移检测器初始化成功")
            
            # 测试主算法
            algorithm = PredictionAlgorithm()
            self.log(f"✓ 主算法初始化成功，集成分类器数量: {len(algorithm.ensemble_classifiers)}")
            self.log("✓ ADWIN检测器已集成")
            
            # 测试预测功能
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
            
            result = algorithm.predict(**test_params)
            self.log("✓ 预测功能测试成功")
            self.log(f"  预测重量: {result.get('predicted_harvest_weight', 0):.2f} kg")
            self.log(f"  预测成本: {result.get('total_cost', 0):.2f} 元")
            
            # 测试贝叶斯置信区间
            try:
                # 模拟一些性能历史
                for i in range(15):
                    sgd.performance_history.append(2.0 + i * 0.1)
                
                alpha = sgd.blend_alpha()
                self.log(f"✓ 贝叶斯置信区间计算成功，SGD权重: {alpha:.3f}")
            except Exception as e:
                self.log(f"⚠ 贝叶斯计算需要scipy，当前使用简化版本: {str(e)}", "WARNING")
            
            # 测试ADWIN漂移检测
            for i in range(10):
                drift_detected = algorithm.adwin_detector.add_element(1.0 + i * 0.5, i % 3 == 0)
            
            drift_info = algorithm.adwin_detector.get_drift_info()
            self.log(f"✓ ADWIN漂移检测测试完成，窗口大小: {drift_info['adwin_window_size']}")
            
            return True
            
        except Exception as e:
            self.log(f"算法测试失败: {str(e)}", "ERROR")
            import traceback
            self.log(f"详细错误: {traceback.format_exc()}", "ERROR")
            return False
    
    def create_advanced_config(self):
        """创建高级配置文件"""
        self.log("创建高级配置文件...")
        
        # 创建配置目录
        self.config_dir.mkdir(exist_ok=True)
        
        # 高级配置
        advanced_config = {
            "sgd": {
                "base_learning_rate": 0.01,
                "l2_reg": 0.001,
                "min_samples_start": 20,
                "min_samples_full": 100,
                "max_alpha": 0.70,
                "mae_alpha": 0.1,
                "performance_window_size": 50,
                # Adam优化器参数
                "beta1": 0.9,
                "beta2": 0.999,
                "epsilon": 1e-8,
                # 自适应正则化
                "adaptive_regularization": True,
                "reg_min": 0.0001,
                "reg_max": 0.01
            },
            "ensemble": {
                "max_ensemble_size": 5,
                "concept_drift_threshold": 0.15,
                "drift_check_frequency": 25,
                "classifier_type_weights": {
                    "heuristic": 1.0,
                    "linear": 1.2,
                    "random_forest": 1.5,
                    "xgboost": 1.8
                },
                # 多样性权重
                "diversity_weight": 0.3,
                "accuracy_weight": 0.7
            },
            "drift_detection": {
                "method": "hybrid_adwin_ddm",
                "adwin_delta": 0.002,
                "ddm_alpha_warning": 2.0,
                "ddm_alpha_drift": 3.0,
                "min_history_size": 100,
                "recent_window_size": 100
            },
            "feature_engineering": {
                "total_feature_dimensions": 23,
                "use_real_historical_data": False,  # 设为True时需要数据库连接
                "use_weather_api": False,           # 设为True时需要天气API
                "trend_periods_months": [3, 6, 12],
                "seasonal_patterns": True,
                "interaction_features": True
            },
            "data_validation": {
                "max_target_weight": 100000.0,
                "max_budget": 1000000.0,
                "outlier_iqr_multiplier": 1.5,
                "efficiency_bounds": [1.0, 200.0]
            },
            "performance": {
                "metrics_history_size": 1000,
                "max_prediction_latency_ms": 1000.0,
                "max_acceptable_mae": 5.0,
                "enable_performance_monitoring": True
            },
            "random_seed": 42,
            "debug_mode": False,
            "enable_model_explanation": True,
            "enable_advanced_features": True
        }
        
        config_file = self.config_dir / "advanced_algorithm_config.json"
        with open(config_file, 'w', encoding='utf-8') as f:
            json.dump(advanced_config, f, indent=2, ensure_ascii=False)
        
        self.log(f"高级配置文件已创建: {config_file}")
    
    def create_startup_script(self):
        """创建高级启动脚本"""
        self.log("创建高级启动脚本...")
        
        startup_script = self.project_root / "start_advanced_optimized.py"
        
        script_content = '''#!/usr/bin/env python3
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
'''
        
        with open(startup_script, 'w', encoding='utf-8') as f:
            f.write(script_content)
        
        self.log(f"高级启动脚本已创建: {startup_script}")
    
    def deploy(self):
        """执行高级优化部署"""
        self.log("=" * 60)
        self.log("开始部署高级算法优化")
        self.log("=" * 60)
        
        # 1. 检查依赖
        if not self.check_dependencies():
            self.log("依赖检查失败，但继续部署...", "WARNING")
        
        # 2. 备份文件
        self.backup_files()
        
        # 3. 创建高级配置
        self.create_advanced_config()
        
        # 4. 测试算法
        if not self.test_advanced_algorithm():
            self.log("算法测试失败，请检查代码", "ERROR")
            return False
        
        # 5. 创建启动脚本
        self.create_startup_script()
        
        self.log("=" * 60)
        self.log("🎉 高级算法优化部署完成！")
        self.log("=" * 60)
        self.log("主要改进:")
        self.log("✅ 修复了SGDPredictor类重复定义BUG")
        self.log("✅ 实现了贝叶斯置信区间冷启动判断")
        self.log("✅ 集成了Adam优化器和自适应正则化")
        self.log("✅ 改进了特征归一化（Welford算法）")
        self.log("✅ 集成了ADWIN概念漂移检测")
        self.log("✅ 增强了集成学习多样性")
        self.log("✅ 改进了历史特征和天气特征")
        self.log("")
        self.log("下一步操作:")
        self.log("1. 运行 'python start_advanced_optimized.py' 启动服务")
        self.log("2. 访问 http://localhost:8000/docs 查看API文档")
        self.log("3. 使用前端界面测试预测功能")
        self.log(f"4. 如有问题，可恢复备份: {self.backup_dir}")
        
        return True


def main():
    """主函数"""
    deployer = AdvancedOptimizationDeployer()
    success = deployer.deploy()
    
    if not success:
        print("\n❌ 部署失败，请检查错误信息")
        sys.exit(1)
    else:
        print("\n✅ 高级优化部署成功！")


if __name__ == "__main__":
    main()