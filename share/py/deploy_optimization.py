#!/usr/bin/env python3
"""
算法优化部署脚本
自动检查环境、安装依赖、配置系统
"""

import os
import sys
import json
import subprocess
import shutil
from pathlib import Path
from datetime import datetime


class OptimizationDeployer:
    """优化算法部署器"""
    
    def __init__(self):
        self.project_root = Path(__file__).parent
        self.backup_dir = self.project_root / "backup" / f"backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        self.config_dir = self.project_root / "config"
        
    def log(self, message: str, level: str = "INFO"):
        """日志输出"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] [{level}] {message}")
    
    def check_python_version(self):
        """检查Python版本"""
        self.log("检查Python版本...")
        version = sys.version_info
        if version.major < 3 or (version.major == 3 and version.minor < 8):
            self.log(f"Python版本过低: {version.major}.{version.minor}, 需要Python 3.8+", "ERROR")
            return False
        self.log(f"Python版本检查通过: {version.major}.{version.minor}.{version.micro}")
        return True
    
    def backup_existing_files(self):
        """备份现有文件"""
        self.log("备份现有算法文件...")
        
        # 创建备份目录
        self.backup_dir.mkdir(parents=True, exist_ok=True)
        
        # 需要备份的文件
        files_to_backup = [
            "app/services/prediction_algorithm.py",
            "models/sgd_model.json",
            "models/active_model.json"
        ]
        
        for file_path in files_to_backup:
            source = self.project_root / file_path
            if source.exists():
                dest = self.backup_dir / file_path
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, dest)
                self.log(f"已备份: {file_path}")
        
        self.log(f"备份完成，备份目录: {self.backup_dir}")
    
    def install_dependencies(self):
        """安装依赖包"""
        self.log("安装优化算法依赖包...")
        
        requirements_file = self.project_root / "requirements_optimized.txt"
        if not requirements_file.exists():
            self.log("requirements_optimized.txt 不存在", "ERROR")
            return False
        
        try:
            # 尝试安装依赖
            result = subprocess.run([
                sys.executable, "-m", "pip", "install", "-r", str(requirements_file)
            ], capture_output=True, text=True, cwd=self.project_root)
            
            if result.returncode == 0:
                self.log("依赖包安装成功")
                return True
            else:
                self.log(f"依赖包安装失败: {result.stderr}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"安装依赖包时出错: {str(e)}", "ERROR")
            return False
    
    def check_dependencies(self):
        """检查关键依赖包"""
        self.log("检查关键依赖包...")
        
        required_packages = [
            "sklearn",
            "pandas", 
            "numpy",
            "scipy"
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
            self.log(f"缺少依赖包: {missing_packages}", "WARNING")
            return False
        
        self.log("所有关键依赖包检查通过")
        return True
    
    def create_config_files(self):
        """创建配置文件"""
        self.log("创建配置文件...")
        
        # 创建配置目录
        self.config_dir.mkdir(exist_ok=True)
        
        # 默认配置
        default_config = {
            "sgd": {
                "base_learning_rate": 0.01,
                "l2_reg": 0.001,
                "min_samples_start": 20,
                "min_samples_full": 100,
                "max_alpha": 0.70,
                "mae_alpha": 0.1,
                "performance_window_size": 50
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
                }
            },
            "drift_detection": {
                "min_history_size": 100,
                "recent_window_size": 100,
                "confidence_base": 0.7
            },
            "data_validation": {
                "max_target_weight": 100000.0,
                "max_budget": 1000000.0,
                "outlier_iqr_multiplier": 1.5
            },
            "performance": {
                "metrics_history_size": 1000,
                "max_prediction_latency_ms": 1000.0,
                "max_acceptable_mae": 5.0
            },
            "feature_engineering": {
                "total_feature_dimensions": 23,
                "trend_periods_months": [3, 6, 12]
            },
            "random_seed": 42,
            "debug_mode": False,
            "enable_model_explanation": True,
            "enable_performance_monitoring": True
        }
        
        config_file = self.config_dir / "algorithm_config.json"
        with open(config_file, 'w', encoding='utf-8') as f:
            json.dump(default_config, f, indent=2, ensure_ascii=False)
        
        self.log(f"配置文件已创建: {config_file}")
    
    def test_optimized_algorithm(self):
        """测试优化后的算法"""
        self.log("测试优化后的算法...")
        
        try:
            # 导入优化后的算法
            sys.path.insert(0, str(self.project_root))
            from app.services.prediction_algorithm import PredictionAlgorithm, SGDPredictor
            
            # 测试SGD预测器
            sgd = SGDPredictor()
            self.log(f"✓ SGD预测器初始化成功，特征维度: {sgd.N_FEATURES}")
            
            # 测试主算法
            algorithm = PredictionAlgorithm()
            self.log(f"✓ 主算法初始化成功，集成分类器数量: {len(algorithm.ensemble_classifiers)}")
            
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
            
            return True
            
        except Exception as e:
            self.log(f"算法测试失败: {str(e)}", "ERROR")
            return False
    
    def create_startup_script(self):
        """创建启动脚本"""
        self.log("创建启动脚本...")
        
        startup_script = self.project_root / "start_optimized.py"
        
        script_content = '''#!/usr/bin/env python3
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
'''
        
        with open(startup_script, 'w', encoding='utf-8') as f:
            f.write(script_content)
        
        self.log(f"启动脚本已创建: {startup_script}")
    
    def deploy(self, skip_backup=False, skip_dependencies=False):
        """执行完整部署"""
        self.log("=" * 60)
        self.log("开始部署算法优化")
        self.log("=" * 60)
        
        # 1. 检查Python版本
        if not self.check_python_version():
            return False
        
        # 2. 备份现有文件
        if not skip_backup:
            self.backup_existing_files()
        
        # 3. 安装依赖包
        if not skip_dependencies:
            if not self.install_dependencies():
                self.log("依赖包安装失败，尝试跳过...", "WARNING")
        
        # 4. 检查依赖包
        if not self.check_dependencies():
            self.log("关键依赖包缺失，但继续部署...", "WARNING")
        
        # 5. 创建配置文件
        self.create_config_files()
        
        # 6. 测试算法
        if not self.test_optimized_algorithm():
            self.log("算法测试失败，请检查代码", "ERROR")
            return False
        
        # 7. 创建启动脚本
        self.create_startup_script()
        
        self.log("=" * 60)
        self.log("🎉 算法优化部署完成！")
        self.log("=" * 60)
        self.log("下一步操作:")
        self.log("1. 运行 'python start_optimized.py' 启动服务")
        self.log("2. 访问 http://localhost:8000/docs 查看API文档")
        self.log("3. 使用前端界面测试预测功能")
        self.log(f"4. 如有问题，可恢复备份: {self.backup_dir}")
        
        return True


def main():
    """主函数"""
    import argparse
    
    parser = argparse.ArgumentParser(description="部署算法优化")
    parser.add_argument("--skip-backup", action="store_true", help="跳过备份")
    parser.add_argument("--skip-dependencies", action="store_true", help="跳过依赖安装")
    
    args = parser.parse_args()
    
    deployer = OptimizationDeployer()
    success = deployer.deploy(
        skip_backup=args.skip_backup,
        skip_dependencies=args.skip_dependencies
    )
    
    if not success:
        print("\n❌ 部署失败，请检查错误信息")
        sys.exit(1)
    else:
        print("\n✅ 部署成功！")


if __name__ == "__main__":
    main()