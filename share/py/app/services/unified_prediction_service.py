"""
统一预测服务
智能选择SGD+集成学习或GNN模型进行预测
"""

import logging
from typing import Dict, Any, Optional, List
from datetime import datetime
import json

from .prediction_algorithm import PredictionAlgorithm
from .gnn.gnn_service import GNNPredictionService
from .model_explainer import ModelExplainer, PerformanceMonitor

logger = logging.getLogger(__name__)


class UnifiedPredictionService:
    """
    统一预测服务
    
    根据数据量、场景复杂度等因素智能选择最适合的预测模型：
    - 数据量少、需要快速响应：使用SGD+集成学习
    - 数据量大、关系复杂：使用GNN模型
    - 混合场景：使用集成预测
    """
    
    def __init__(self):
        # 初始化两个预测服务
        self.sgd_service = PredictionAlgorithm()
        self.gnn_service = GNNPredictionService()
        
        # 模型解释和监控
        self.explainer = ModelExplainer()
        self.monitor = PerformanceMonitor()
        
        # 模型选择策略配置
        self.selection_config = {
            "sgd_threshold_data_points": 100,  # 少于100个数据点优先用SGD
            "gnn_threshold_fields": 10,       # 多于10个地块优先用GNN
            "ensemble_weight_sgd": 0.6,       # 集成预测中SGD权重
            "ensemble_weight_gnn": 0.4,       # 集成预测中GNN权重
            "response_time_threshold_ms": 500, # 响应时间阈值
        }
        
        # 性能统计
        self.performance_stats = {
            "sgd_predictions": 0,
            "gnn_predictions": 0,
            "ensemble_predictions": 0,
            "sgd_avg_time": 0.0,
            "gnn_avg_time": 0.0,
        }
    
    def predict(self, **kwargs) -> Dict[str, Any]:
        """
        统一预测接口
        
        Args:
            **kwargs: 预测参数
            
        Returns:
            预测结果，包含模型选择信息和解释
        """
        import time
        start_time = time.time()
        
        # 1. 智能模型选择
        selected_model = self._select_model(**kwargs)
        
        # 2. 执行预测
        if selected_model == "sgd":
            prediction_result = self._predict_with_sgd(**kwargs)
        elif selected_model == "gnn":
            prediction_result = self._predict_with_gnn(**kwargs)
        else:  # ensemble
            prediction_result = self._predict_with_ensemble(**kwargs)
        
        prediction_time = time.time() - start_time
        
        # 3. 添加模型选择信息
        prediction_result["model_selection"] = {
            "selected_model": selected_model,
            "selection_reason": self._get_selection_reason(selected_model, **kwargs),
            "prediction_time_ms": prediction_time * 1000,
            "alternative_models": self._get_alternative_models(selected_model)
        }
        
        # 4. 生成预测解释
        if kwargs.get("enable_explanation", True):
            try:
                feature_row = self._extract_feature_row(**kwargs)
                algorithm_summary = json.loads(prediction_result.get("algorithm_summary_json", "{}"))
                explanation = self.explainer.explain_prediction(
                    prediction_result, feature_row, algorithm_summary
                )
                prediction_result["prediction_explanation"] = explanation
            except Exception as e:
                logger.warning(f"生成预测解释失败: {e}")
        
        # 5. 记录性能监控
        try:
            algorithm_summary = json.loads(prediction_result.get("algorithm_summary_json", "{}"))
            performance_result = self.monitor.record_prediction_metrics(
                prediction_time, prediction_result, algorithm_summary
            )
            prediction_result["performance_metrics"] = performance_result
        except Exception as e:
            logger.warning(f"记录性能监控失败: {e}")
        
        # 6. 更新性能统计
        self._update_performance_stats(selected_model, prediction_time)
        
        return prediction_result
    
    def _select_model(self, **kwargs) -> str:
        """
        智能模型选择逻辑
        
        Returns:
            "sgd", "gnn", 或 "ensemble"
        """
        # 获取上下文信息
        field_id = kwargs.get("field_id")
        requested_weight = kwargs.get("target_weight", kwargs.get("budget", 0))
        urgency = kwargs.get("urgency", "normal")
        
        # 1. 检查数据可用性
        sgd_data_points = self.sgd_service.sgd.feedback_count
        gnn_has_data = self._check_gnn_data_availability(field_id)
        
        # 2. 紧急情况优先SGD（响应快）
        if urgency in ["urgent", "high"]:
            return "sgd"
        
        # 3. 数据量判断
        if sgd_data_points < self.selection_config["sgd_threshold_data_points"]:
            if gnn_has_data:
                return "gnn"  # SGD数据不足，用GNN
            else:
                return "sgd"  # 都不足，用SGD（至少有规则兜底）
        
        # 4. 复杂度判断
        if self._is_complex_scenario(**kwargs):
            if gnn_has_data:
                return "ensemble"  # 复杂场景用集成
            else:
                return "sgd"
        
        # 5. 默认策略：根据历史性能选择
        if self._get_historical_performance("sgd") > self._get_historical_performance("gnn"):
            return "sgd"
        else:
            return "gnn" if gnn_has_data else "sgd"
    
    def _predict_with_sgd(self, **kwargs) -> Dict[str, Any]:
        """使用SGD+集成学习进行预测"""
        try:
            result = self.sgd_service.predict(**kwargs)
            result["prediction_method"] = "sgd_ensemble"
            return result
        except Exception as e:
            logger.error(f"SGD预测失败: {e}")
            # 回退到基础规则
            return self._fallback_prediction(**kwargs)
    
    def _predict_with_gnn(self, **kwargs) -> Dict[str, Any]:
        """使用GNN进行预测"""
        try:
            # 转换参数格式
            gnn_params = self._convert_to_gnn_params(**kwargs)
            gnn_result = self.gnn_service.predict_raw(**gnn_params)
            
            # 转换回标准格式
            result = self._convert_from_gnn_result(gnn_result, **kwargs)
            result["prediction_method"] = "gnn"
            return result
        except Exception as e:
            logger.error(f"GNN预测失败: {e}")
            # 回退到SGD
            return self._predict_with_sgd(**kwargs)
    
    def _predict_with_ensemble(self, **kwargs) -> Dict[str, Any]:
        """使用集成预测（SGD+GNN）"""
        try:
            # 获取两个模型的预测
            sgd_result = self._predict_with_sgd(**kwargs)
            gnn_result = self._predict_with_gnn(**kwargs)
            
            # 加权融合
            sgd_weight = self.selection_config["ensemble_weight_sgd"]
            gnn_weight = self.selection_config["ensemble_weight_gnn"]
            
            # 融合关键指标
            ensemble_result = sgd_result.copy()
            ensemble_result["predicted_harvest_weight"] = (
                sgd_result["predicted_harvest_weight"] * sgd_weight +
                gnn_result["predicted_harvest_weight"] * gnn_weight
            )
            ensemble_result["total_cost"] = (
                sgd_result["total_cost"] * sgd_weight +
                gnn_result["total_cost"] * gnn_weight
            )
            
            # 添加集成信息
            ensemble_result["prediction_method"] = "ensemble"
            ensemble_result["ensemble_details"] = {
                "sgd_prediction": sgd_result["predicted_harvest_weight"],
                "gnn_prediction": gnn_result["predicted_harvest_weight"],
                "sgd_weight": sgd_weight,
                "gnn_weight": gnn_weight,
                "prediction_variance": abs(sgd_result["predicted_harvest_weight"] - gnn_result["predicted_harvest_weight"])
            }
            
            return ensemble_result
            
        except Exception as e:
            logger.error(f"集成预测失败: {e}")
            # 回退到SGD
            return self._predict_with_sgd(**kwargs)
    
    def _check_gnn_data_availability(self, field_id: Optional[str]) -> bool:
        """检查GNN数据可用性"""
        try:
            if not field_id:
                return False
            # 检查是否有足够的图数据
            return hasattr(self.gnn_service, 'data_pipeline') and self.gnn_service.data_pipeline is not None
        except:
            return False
    
    def _is_complex_scenario(self, **kwargs) -> bool:
        """判断是否为复杂场景"""
        # 复杂场景的判断标准
        complexity_factors = 0
        
        # 大规模预测
        requested_weight = kwargs.get("target_weight", kwargs.get("budget", 0))
        if requested_weight and float(requested_weight) > 10000:
            complexity_factors += 1
        
        # 恶劣天气
        weather = kwargs.get("weather_condition", "sunny")
        if weather in ["rainy", "stormy", "foggy"]:
            complexity_factors += 1
        
        # 困难地形
        terrain = kwargs.get("terrain_type", "plain")
        if terrain in ["mountain", "hilly"]:
            complexity_factors += 1
        
        # 多品种需求
        size_demands = kwargs.get("size_demands", [])
        if len(size_demands) > 3:
            complexity_factors += 1
        
        return complexity_factors >= 2
    
    def _get_historical_performance(self, model_type: str) -> float:
        """获取历史性能分数"""
        if model_type == "sgd":
            # 基于SGD的准确率和响应时间
            accuracy = 1.0 - self.sgd_service.sgd.running_mae / 10.0
            speed_score = 1.0  # SGD响应快
            return accuracy * 0.7 + speed_score * 0.3
        elif model_type == "gnn":
            # GNN性能评估（简化）
            return 0.75  # 假设GNN有较好的准确率但响应较慢
        else:
            return 0.5
    
    def _convert_to_gnn_params(self, **kwargs) -> Dict[str, Any]:
        """将标准参数转换为GNN参数格式"""
        return {
            "field_id": kwargs.get("field_id", "default_field"),
            "crop_type": kwargs.get("fruit_type", "apple"),
            "target_yield": kwargs.get("target_weight", 5000),
            "season": kwargs.get("season", "autumn"),
            "weather": kwargs.get("weather_condition", "sunny"),
        }
    
    def _convert_from_gnn_result(self, gnn_result: Dict[str, Any], **kwargs) -> Dict[str, Any]:
        """将GNN结果转换为标准格式"""
        # 简化的转换逻辑
        predicted_yield = gnn_result.get("predicted_yield", 5000)
        
        return {
            "predicted_harvest_weight": predicted_yield,
            "predicted_harvest_count": int(predicted_yield),
            "predicted_workers": max(1, int(predicted_yield / 50)),  # 简化估算
            "predicted_work_days": 2.0,
            "predicted_daily_workers": max(1, int(predicted_yield / 100)),
            "total_cost": predicted_yield * 2.5,  # 简化成本估算
            "labor_cost": predicted_yield * 1.6,
            "material_cost": predicted_yield * 0.6,
            "transport_cost": predicted_yield * 0.3,
            "confidence_lower": predicted_yield * 0.9,
            "confidence_upper": predicted_yield * 1.1,
            "algorithm_summary_json": json.dumps({
                "strategy": "GNN prediction",
                "gnn_confidence": gnn_result.get("confidence", 0.8),
                "gnn_uncertainty": gnn_result.get("uncertainty", 0.1),
            })
        }
    
    def _fallback_prediction(self, **kwargs) -> Dict[str, Any]:
        """回退预测（基础规则）"""
        target_weight = float(kwargs.get("target_weight", 5000))
        
        return {
            "predicted_harvest_weight": target_weight,
            "predicted_harvest_count": int(target_weight),
            "predicted_workers": max(1, int(target_weight / 50)),
            "predicted_work_days": 2.0,
            "predicted_daily_workers": max(1, int(target_weight / 100)),
            "total_cost": target_weight * 3.0,  # 保守估算
            "labor_cost": target_weight * 2.0,
            "material_cost": target_weight * 0.6,
            "transport_cost": target_weight * 0.4,
            "confidence_lower": target_weight * 0.8,
            "confidence_upper": target_weight * 1.2,
            "algorithm_summary_json": json.dumps({
                "strategy": "Fallback rule-based prediction",
                "warning": "Primary prediction methods failed"
            }),
            "prediction_method": "fallback"
        }
    
    def _extract_feature_row(self, **kwargs) -> Dict[str, Any]:
        """提取特征行用于解释"""
        return {
            "fruit_type": kwargs.get("fruit_type", "apple"),
            "season": kwargs.get("season", "autumn"),
            "terrain_type": kwargs.get("terrain_type", "plain"),
            "worker_skill_level": kwargs.get("worker_skill_level", "medium"),
            "urgency": kwargs.get("urgency", "normal"),
            "weather_condition": kwargs.get("weather_condition", "sunny"),
            "requested_weight": kwargs.get("target_weight", kwargs.get("budget", 0)),
        }
    
    def _get_selection_reason(self, selected_model: str, **kwargs) -> str:
        """获取模型选择原因"""
        reasons = {
            "sgd": "数据量适中，需要快速响应，SGD+集成学习最适合",
            "gnn": "复杂关系建模，图神经网络能更好捕捉地块间关系",
            "ensemble": "复杂场景，集成多个模型提高预测准确性",
            "fallback": "主要预测方法失败，使用基础规则兜底"
        }
        return reasons.get(selected_model, "基于历史性能选择")
    
    def _get_alternative_models(self, selected_model: str) -> List[str]:
        """获取备选模型"""
        all_models = ["sgd", "gnn", "ensemble"]
        return [m for m in all_models if m != selected_model]
    
    def _update_performance_stats(self, model_type: str, prediction_time: float):
        """更新性能统计"""
        if model_type == "sgd":
            self.performance_stats["sgd_predictions"] += 1
            # 更新平均时间
            count = self.performance_stats["sgd_predictions"]
            self.performance_stats["sgd_avg_time"] = (
                (self.performance_stats["sgd_avg_time"] * (count - 1) + prediction_time) / count
            )
        elif model_type == "gnn":
            self.performance_stats["gnn_predictions"] += 1
            count = self.performance_stats["gnn_predictions"]
            self.performance_stats["gnn_avg_time"] = (
                (self.performance_stats["gnn_avg_time"] * (count - 1) + prediction_time) / count
            )
        elif model_type == "ensemble":
            self.performance_stats["ensemble_predictions"] += 1
    
    def record_feedback(self, prediction_id: str, actual_value: float, predicted_value: float,
                       model_type: str, **kwargs) -> Dict[str, Any]:
        """记录预测反馈"""
        # 根据使用的模型类型记录反馈
        if model_type in ["sgd", "ensemble", "fallback"]:
            return self.sgd_service.record_prediction_feedback(
                prediction_id, actual_value, predicted_value, **kwargs
            )
        elif model_type == "gnn":
            # GNN反馈记录
            try:
                feedback_data = {
                    "prediction_id": prediction_id,
                    "actual_weight": actual_value,
                    "predicted_weight": predicted_value,
                    **kwargs
                }
                self.gnn_service.sync_feedback_to_records([feedback_data])
                return {"feedback_processed": True, "model_type": "gnn"}
            except Exception as e:
                logger.error(f"GNN反馈记录失败: {e}")
                return {"feedback_processed": False, "error": str(e)}
        
        return {"feedback_processed": False, "error": "Unknown model type"}
    
    def get_system_status(self) -> Dict[str, Any]:
        """获取系统状态"""
        return {
            "sgd_service": {
                "feedback_count": self.sgd_service.sgd.feedback_count,
                "ensemble_size": len(self.sgd_service.ensemble_classifiers),
                "running_mae": self.sgd_service.sgd.running_mae,
                "stage": "成熟期" if self.sgd_service.sgd.feedback_count > 100 else "成长期"
            },
            "gnn_service": {
                "model_loaded": hasattr(self.gnn_service, 'model') and self.gnn_service.model is not None,
                "data_available": hasattr(self.gnn_service, 'data_pipeline') and self.gnn_service.data_pipeline is not None
            },
            "performance_stats": self.performance_stats,
            "selection_config": self.selection_config
        }