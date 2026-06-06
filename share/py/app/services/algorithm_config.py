"""
算法配置管理模块
集中管理所有算法的超参数和配置选项
"""

import json
import os
from dataclasses import dataclass, asdict
from typing import Dict, Any, Optional
from pathlib import Path


@dataclass
class SGDConfig:
    """SGD预测器配置"""
    base_learning_rate: float = 0.01
    l2_reg: float = 0.001
    min_samples_start: int = 20
    min_samples_full: int = 100
    max_alpha: float = 0.70
    mae_alpha: float = 0.1
    performance_window_size: int = 50
    
    # 自适应学习率参数
    lr_increase_factor: float = 1.1
    lr_decrease_factor: float = 0.95
    lr_max_multiplier: float = 2.0
    lr_min_multiplier: float = 0.1
    
    # 特征归一化参数
    feature_update_alpha_threshold: int = 100
    feature_update_alpha: float = 0.01


@dataclass
class EnsembleConfig:
    """集成学习配置"""
    max_ensemble_size: int = 5
    concept_drift_threshold: float = 0.15
    drift_check_frequency: int = 25  # 每N次反馈检查一次漂移
    
    # 分类器类型权重
    classifier_type_weights: Dict[str, float] = None
    
    # 权重更新参数
    weight_increase_factor: float = 1.05
    weight_decrease_min: float = 0.85
    weight_max: float = 2.0
    weight_min: float = 0.1
    
    # 分类器淘汰条件
    retirement_accuracy_threshold: float = 0.4
    retirement_min_predictions: int = 50
    retirement_weight_threshold: float = 0.15
    
    def __post_init__(self):
        if self.classifier_type_weights is None:
            self.classifier_type_weights = {
                "heuristic": 1.0,
                "linear": 1.2,
                "random_forest": 1.5,
                "xgboost": 1.8,
            }


@dataclass
class DriftDetectionConfig:
    """概念漂移检测配置"""
    min_history_size: int = 100
    recent_window_size: int = 100
    
    # 漂移类型检测参数
    gradual_drift_slope_threshold: float = 0.01
    gradual_drift_variance_threshold: float = 0.1
    abrupt_drift_variance_threshold: float = 0.2
    periodic_correlation_threshold: float = 0.1
    periodic_check_period: int = 7
    
    # 置信度计算参数
    confidence_base: float = 0.7
    feedback_confidence_boost_rates: Dict[str, float] = None
    ensemble_confidence_factor: float = 0.02
    drift_confidence_penalty: float = -0.15
    mae_confidence_penalty_factor: float = 0.1
    
    def __post_init__(self):
        if self.feedback_confidence_boost_rates is None:
            self.feedback_confidence_boost_rates = {
                "100+": 0.2,
                "50-99": 0.15,
                "20-49": 0.1,
                "0-19": -0.1
            }


@dataclass
class DataValidationConfig:
    """数据验证配置"""
    # 数值范围限制
    max_target_weight: float = 100000.0
    max_budget: float = 1000000.0
    min_positive_value: float = 0.0
    
    # 异常值检测参数
    outlier_iqr_multiplier: float = 1.5
    outlier_min_history_size: int = 10
    
    # 效率范围限制
    min_efficiency: float = 1.0
    max_efficiency: float = 200.0
    
    # 支持的枚举值
    valid_modes: list = None
    valid_seasons: list = None
    valid_terrains: list = None
    valid_skills: list = None
    valid_urgencies: list = None
    valid_weathers: list = None
    
    def __post_init__(self):
        if self.valid_modes is None:
            self.valid_modes = ["target", "budget", "demand"]
        if self.valid_seasons is None:
            self.valid_seasons = ["spring", "summer", "autumn", "winter"]
        if self.valid_terrains is None:
            self.valid_terrains = ["plain", "hilly", "mountain"]
        if self.valid_skills is None:
            self.valid_skills = ["low", "medium", "high"]
        if self.valid_urgencies is None:
            self.valid_urgencies = ["low", "normal", "high", "urgent"]
        if self.valid_weathers is None:
            self.valid_weathers = ["sunny", "cloudy", "rainy", "foggy", "stormy"]


@dataclass
class PerformanceConfig:
    """性能监控配置"""
    metrics_history_size: int = 1000
    
    # 性能告警阈值
    max_prediction_latency_ms: float = 1000.0
    max_accuracy_drop: float = 0.15
    max_error_rate_spike: float = 0.3
    max_acceptable_mae: float = 5.0
    
    # 性能趋势分析参数
    trend_analysis_min_samples: int = 20
    trend_significant_change_threshold: float = 0.2
    
    # 监控报告频率
    performance_report_frequency: int = 100  # 每N次预测生成一次报告


@dataclass
class FeatureEngineeringConfig:
    """特征工程配置"""
    # 特征维度
    total_feature_dimensions: int = 23
    
    # 历史趋势特征参数
    trend_periods_months: list = None
    
    # 季节性特征参数
    seasonal_encoding_periods: Dict[str, int] = None
    
    # 交互特征权重
    interaction_feature_weights: Dict[str, float] = None
    
    # 质量特征参数
    soil_quality_scores: Dict[str, float] = None
    irrigation_base_efficiency: Dict[str, float] = None
    weather_irrigation_modifiers: Dict[str, float] = None
    
    def __post_init__(self):
        if self.trend_periods_months is None:
            self.trend_periods_months = [3, 6, 12]
        
        if self.seasonal_encoding_periods is None:
            self.seasonal_encoding_periods = {
                "month": 12,
                "day_of_year": 365
            }
        
        if self.interaction_feature_weights is None:
            self.interaction_feature_weights = {
                "fruit_season": 1.0,
                "terrain_weather": 1.0
            }
        
        if self.soil_quality_scores is None:
            self.soil_quality_scores = {
                "plain": 0.9,
                "hilly": 0.7,
                "mountain": 0.5
            }
        
        if self.irrigation_base_efficiency is None:
            self.irrigation_base_efficiency = {
                "plain": 0.9,
                "hilly": 0.7,
                "mountain": 0.5
            }
        
        if self.weather_irrigation_modifiers is None:
            self.weather_irrigation_modifiers = {
                "sunny": 1.1,
                "cloudy": 1.0,
                "rainy": 0.8,
                "foggy": 0.9,
                "stormy": 0.7
            }


@dataclass
class AlgorithmConfig:
    """完整的算法配置"""
    sgd: SGDConfig = None
    ensemble: EnsembleConfig = None
    drift_detection: DriftDetectionConfig = None
    data_validation: DataValidationConfig = None
    performance: PerformanceConfig = None
    feature_engineering: FeatureEngineeringConfig = None
    
    # 全局配置
    random_seed: int = 42
    debug_mode: bool = False
    enable_model_explanation: bool = True
    enable_performance_monitoring: bool = True
    
    def __post_init__(self):
        if self.sgd is None:
            self.sgd = SGDConfig()
        if self.ensemble is None:
            self.ensemble = EnsembleConfig()
        if self.drift_detection is None:
            self.drift_detection = DriftDetectionConfig()
        if self.data_validation is None:
            self.data_validation = DataValidationConfig()
        if self.performance is None:
            self.performance = PerformanceConfig()
        if self.feature_engineering is None:
            self.feature_engineering = FeatureEngineeringConfig()


class ConfigManager:
    """配置管理器"""
    
    def __init__(self, config_path: Optional[str] = None):
        self.config_path = config_path or "config/algorithm_config.json"
        self.config = self.load_config()
    
    def load_config(self) -> AlgorithmConfig:
        """加载配置"""
        if os.path.exists(self.config_path):
            try:
                with open(self.config_path, 'r', encoding='utf-8') as f:
                    config_dict = json.load(f)
                return self._dict_to_config(config_dict)
            except Exception as e:
                print(f"加载配置文件失败: {e}，使用默认配置")
                return AlgorithmConfig()
        else:
            # 创建默认配置文件
            default_config = AlgorithmConfig()
            self.save_config(default_config)
            return default_config
    
    def save_config(self, config: AlgorithmConfig = None):
        """保存配置"""
        if config is None:
            config = self.config
        
        # 确保目录存在
        os.makedirs(os.path.dirname(self.config_path), exist_ok=True)
        
        config_dict = self._config_to_dict(config)
        with open(self.config_path, 'w', encoding='utf-8') as f:
            json.dump(config_dict, f, indent=2, ensure_ascii=False)
    
    def _config_to_dict(self, config: AlgorithmConfig) -> Dict[str, Any]:
        """将配置对象转换为字典"""
        return {
            "sgd": asdict(config.sgd),
            "ensemble": asdict(config.ensemble),
            "drift_detection": asdict(config.drift_detection),
            "data_validation": asdict(config.data_validation),
            "performance": asdict(config.performance),
            "feature_engineering": asdict(config.feature_engineering),
            "random_seed": config.random_seed,
            "debug_mode": config.debug_mode,
            "enable_model_explanation": config.enable_model_explanation,
            "enable_performance_monitoring": config.enable_performance_monitoring
        }
    
    def _dict_to_config(self, config_dict: Dict[str, Any]) -> AlgorithmConfig:
        """将字典转换为配置对象"""
        return AlgorithmConfig(
            sgd=SGDConfig(**config_dict.get("sgd", {})),
            ensemble=EnsembleConfig(**config_dict.get("ensemble", {})),
            drift_detection=DriftDetectionConfig(**config_dict.get("drift_detection", {})),
            data_validation=DataValidationConfig(**config_dict.get("data_validation", {})),
            performance=PerformanceConfig(**config_dict.get("performance", {})),
            feature_engineering=FeatureEngineeringConfig(**config_dict.get("feature_engineering", {})),
            random_seed=config_dict.get("random_seed", 42),
            debug_mode=config_dict.get("debug_mode", False),
            enable_model_explanation=config_dict.get("enable_model_explanation", True),
            enable_performance_monitoring=config_dict.get("enable_performance_monitoring", True)
        )
    
    def update_config(self, **kwargs):
        """更新配置"""
        for key, value in kwargs.items():
            if hasattr(self.config, key):
                setattr(self.config, key, value)
        self.save_config()
    
    def get_sgd_config(self) -> SGDConfig:
        """获取SGD配置"""
        return self.config.sgd
    
    def get_ensemble_config(self) -> EnsembleConfig:
        """获取集成学习配置"""
        return self.config.ensemble
    
    def get_drift_detection_config(self) -> DriftDetectionConfig:
        """获取漂移检测配置"""
        return self.config.drift_detection
    
    def get_data_validation_config(self) -> DataValidationConfig:
        """获取数据验证配置"""
        return self.config.data_validation
    
    def get_performance_config(self) -> PerformanceConfig:
        """获取性能配置"""
        return self.config.performance
    
    def get_feature_engineering_config(self) -> FeatureEngineeringConfig:
        """获取特征工程配置"""
        return self.config.feature_engineering
    
    def reset_to_defaults(self):
        """重置为默认配置"""
        self.config = AlgorithmConfig()
        self.save_config()
    
    def export_config(self, export_path: str):
        """导出配置到指定路径"""
        config_dict = self._config_to_dict(self.config)
        with open(export_path, 'w', encoding='utf-8') as f:
            json.dump(config_dict, f, indent=2, ensure_ascii=False)
    
    def import_config(self, import_path: str):
        """从指定路径导入配置"""
        with open(import_path, 'r', encoding='utf-8') as f:
            config_dict = json.load(f)
        self.config = self._dict_to_config(config_dict)
        self.save_config()


# 全局配置管理器实例
config_manager = ConfigManager()


def get_config() -> AlgorithmConfig:
    """获取全局配置"""
    return config_manager.config


def update_config(**kwargs):
    """更新全局配置"""
    config_manager.update_config(**kwargs)


def save_config():
    """保存全局配置"""
    config_manager.save_config()