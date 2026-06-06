"""
模型解释性和性能监控模块
提供预测结果的可解释性分析和系统性能监控
"""

import json
import math
from datetime import datetime, timedelta
from typing import Dict, List, Any, Tuple, Optional
from collections import defaultdict, deque


class ModelExplainer:
    """模型解释性分析器"""
    
    def __init__(self):
        self.feature_importance_cache = {}
        self.explanation_history = deque(maxlen=1000)
    
    def explain_prediction(
        self, 
        prediction_result: Dict[str, Any], 
        feature_row: Dict[str, Any],
        algorithm_summary: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        解释预测结果
        
        Args:
            prediction_result: 预测结果
            feature_row: 输入特征
            algorithm_summary: 算法摘要信息
            
        Returns:
            包含解释信息的字典
        """
        
        # 1. 特征重要性分析
        feature_importance = self._calculate_feature_importance(feature_row, algorithm_summary)
        
        # 2. 预测置信度分析
        confidence_analysis = self._analyze_prediction_confidence(prediction_result, algorithm_summary)
        
        # 3. 关键因素识别
        key_factors = self._identify_key_factors(feature_row, feature_importance)
        
        # 4. 风险因素分析
        risk_factors = self._analyze_risk_factors(feature_row, prediction_result)
        
        # 5. 改进建议
        improvement_suggestions = self._generate_improvement_suggestions(
            feature_row, prediction_result, risk_factors
        )
        
        explanation = {
            "prediction_id": prediction_result.get("prediction_id", "unknown"),
            "timestamp": datetime.now().isoformat(),
            "feature_importance": feature_importance,
            "confidence_analysis": confidence_analysis,
            "key_factors": key_factors,
            "risk_factors": risk_factors,
            "improvement_suggestions": improvement_suggestions,
            "model_status": self._get_model_status(algorithm_summary),
            "explanation_summary": self._generate_explanation_summary(
                key_factors, confidence_analysis, risk_factors
            )
        }
        
        self.explanation_history.append(explanation)
        return explanation
    
    def _calculate_feature_importance(
        self, 
        feature_row: Dict[str, Any], 
        algorithm_summary: Dict[str, Any]
    ) -> Dict[str, float]:
        """计算特征重要性"""
        
        # 基础特征重要性（基于领域知识）
        base_importance = {
            "fruit_type": 0.25,
            "season": 0.15,
            "terrain_type": 0.12,
            "worker_skill_level": 0.15,
            "weather_condition": 0.10,
            "urgency": 0.08,
            "requested_weight": 0.10,
            "historical_performance": 0.05
        }
        
        # 根据SGD权重调整重要性
        sgd_feedback_count = algorithm_summary.get("sgd_feedback_count", 0)
        if sgd_feedback_count > 50:
            # 有足够反馈时，提高自适应特征的重要性
            base_importance["historical_performance"] += 0.10
            base_importance["fruit_type"] -= 0.05
            base_importance["season"] -= 0.05
        
        # 根据天气条件调整
        weather = feature_row.get("weather_condition", "sunny")
        if weather in ["rainy", "stormy"]:
            base_importance["weather_condition"] += 0.05
            base_importance["terrain_type"] += 0.03
        
        # 根据紧急程度调整
        urgency = feature_row.get("urgency", "normal")
        if urgency in ["high", "urgent"]:
            base_importance["urgency"] += 0.05
            base_importance["worker_skill_level"] += 0.03
        
        # 归一化
        total = sum(base_importance.values())
        return {k: round(v / total, 3) for k, v in base_importance.items()}
    
    def _analyze_prediction_confidence(
        self, 
        prediction_result: Dict[str, Any], 
        algorithm_summary: Dict[str, Any]
    ) -> Dict[str, Any]:
        """分析预测置信度"""
        
        # 基础置信度
        base_confidence = 0.7
        
        # 根据反馈数量调整
        feedback_count = algorithm_summary.get("sgd_feedback_count", 0)
        if feedback_count > 100:
            feedback_boost = 0.2
        elif feedback_count > 50:
            feedback_boost = 0.15
        elif feedback_count > 20:
            feedback_boost = 0.1
        else:
            feedback_boost = -0.1
        
        # 根据集成大小调整
        ensemble_size = algorithm_summary.get("ensemble_size", 1)
        ensemble_boost = min(0.1, ensemble_size * 0.02)
        
        # 根据漂移状态调整
        drift_info = algorithm_summary.get("drift_info", {})
        if isinstance(drift_info, dict) and drift_info.get("drift_detected"):
            drift_penalty = -0.15
        else:
            drift_penalty = 0.0
        
        # 根据SGD MAE调整
        sgd_mae = algorithm_summary.get("sgd_running_mae", 0)
        mae_penalty = -min(sgd_mae / 10.0, 0.2)
        
        final_confidence = base_confidence + feedback_boost + ensemble_boost + drift_penalty + mae_penalty
        final_confidence = max(0.1, min(1.0, final_confidence))
        
        # 置信区间分析
        confidence_lower = prediction_result.get("confidence_lower", 0)
        confidence_upper = prediction_result.get("confidence_upper", 0)
        predicted_weight = prediction_result.get("predicted_harvest_weight", 0)
        
        if predicted_weight > 0:
            uncertainty_range = (confidence_upper - confidence_lower) / predicted_weight
        else:
            uncertainty_range = 0.2
        
        return {
            "overall_confidence": round(final_confidence, 3),
            "confidence_level": (
                "高" if final_confidence > 0.8 else 
                "中" if final_confidence > 0.6 else "低"
            ),
            "uncertainty_range": round(uncertainty_range, 3),
            "factors": {
                "feedback_count_boost": round(feedback_boost, 3),
                "ensemble_boost": round(ensemble_boost, 3),
                "drift_penalty": round(drift_penalty, 3),
                "mae_penalty": round(mae_penalty, 3)
            }
        }
    
    def _identify_key_factors(
        self, 
        feature_row: Dict[str, Any], 
        feature_importance: Dict[str, float]
    ) -> List[Dict[str, Any]]:
        """识别关键影响因素"""
        
        factors = []
        
        # 按重要性排序
        sorted_features = sorted(
            feature_importance.items(), 
            key=lambda x: x[1], 
            reverse=True
        )
        
        for feature_name, importance in sorted_features[:5]:  # 取前5个
            if importance < 0.05:  # 忽略重要性太低的特征
                continue
                
            feature_value = feature_row.get(feature_name, "unknown")
            impact_description = self._describe_feature_impact(feature_name, feature_value)
            
            factors.append({
                "feature": feature_name,
                "value": str(feature_value),
                "importance": importance,
                "impact": impact_description,
                "category": self._get_feature_category(feature_name)
            })
        
        return factors
    
    def _describe_feature_impact(self, feature_name: str, feature_value: Any) -> str:
        """描述特征对预测的影响"""
        
        impact_descriptions = {
            ("fruit_type", "apple"): "苹果采摘效率较高，成本适中",
            ("fruit_type", "grape"): "葡萄采摘难度大，需要更多人工",
            ("fruit_type", "strawberry"): "草莓采摘精细度要求高，效率较低",
            ("season", "autumn"): "秋季是最佳采摘季节，效率最高",
            ("season", "winter"): "冬季采摘条件较差，效率降低",
            ("terrain_type", "mountain"): "山地地形增加采摘难度和成本",
            ("terrain_type", "plain"): "平原地形有利于提高采摘效率",
            ("worker_skill_level", "high"): "高技能工人显著提升采摘效率",
            ("worker_skill_level", "low"): "低技能工人可能影响采摘质量和效率",
            ("weather_condition", "rainy"): "雨天严重影响采摘效率和安全",
            ("weather_condition", "sunny"): "晴天提供最佳采摘条件",
            ("urgency", "urgent"): "紧急任务需要更多资源投入",
            ("urgency", "low"): "低紧急度允许更灵活的资源配置"
        }
        
        key = (feature_name, str(feature_value).lower())
        return impact_descriptions.get(key, f"{feature_name}={feature_value} 对预测有一定影响")
    
    def _get_feature_category(self, feature_name: str) -> str:
        """获取特征类别"""
        categories = {
            "fruit_type": "产品特性",
            "season": "时间因素", 
            "terrain_type": "环境条件",
            "worker_skill_level": "人力资源",
            "weather_condition": "环境条件",
            "urgency": "任务特性",
            "requested_weight": "规模因素",
            "historical_performance": "历史经验"
        }
        return categories.get(feature_name, "其他")
    
    def _analyze_risk_factors(
        self, 
        feature_row: Dict[str, Any], 
        prediction_result: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """分析风险因素"""
        
        risks = []
        
        # 天气风险
        weather = feature_row.get("weather_condition", "sunny")
        if weather in ["rainy", "stormy"]:
            risks.append({
                "type": "天气风险",
                "level": "高" if weather == "stormy" else "中",
                "description": f"{weather}天气可能导致采摘效率下降20-50%",
                "mitigation": "建议准备雨具，考虑延期或增加人手"
            })
        
        # 地形风险
        terrain = feature_row.get("terrain_type", "plain")
        if terrain == "mountain":
            risks.append({
                "type": "地形风险", 
                "level": "中",
                "description": "山地地形增加作业难度和安全风险",
                "mitigation": "增加安全措施，适当延长作业时间"
            })
        
        # 技能风险
        skill = feature_row.get("worker_skill_level", "medium")
        if skill == "low":
            risks.append({
                "type": "人力风险",
                "level": "中", 
                "description": "低技能工人可能影响采摘质量和效率",
                "mitigation": "加强培训或配备经验丰富的领队"
            })
        
        # 规模风险
        predicted_weight = prediction_result.get("predicted_harvest_weight", 0)
        if predicted_weight > 10000:
            risks.append({
                "type": "规模风险",
                "level": "中",
                "description": "大规模采摘任务协调难度增加",
                "mitigation": "分阶段执行，加强现场管理"
            })
        
        # 成本风险
        total_cost = prediction_result.get("total_cost", 0)
        if total_cost > 50000:
            risks.append({
                "type": "成本风险",
                "level": "中",
                "description": "高成本项目需要严格的成本控制",
                "mitigation": "制定详细预算计划，设置成本监控点"
            })
        
        return risks
    
    def _generate_improvement_suggestions(
        self, 
        feature_row: Dict[str, Any], 
        prediction_result: Dict[str, Any],
        risk_factors: List[Dict[str, Any]]
    ) -> List[str]:
        """生成改进建议"""
        
        suggestions = []
        
        # 基于风险因素的建议
        high_risk_count = sum(1 for risk in risk_factors if risk["level"] == "高")
        if high_risk_count > 0:
            suggestions.append("检测到高风险因素，建议重新评估执行计划")
        
        # 基于天气的建议
        weather = feature_row.get("weather_condition", "sunny")
        if weather in ["rainy", "stormy"]:
            suggestions.append("恶劣天气条件下，建议增加20-30%的时间缓冲")
        
        # 基于技能水平的建议
        skill = feature_row.get("worker_skill_level", "medium")
        if skill == "low":
            suggestions.append("建议安排技能培训或配备经验丰富的指导员")
        
        # 基于紧急程度的建议
        urgency = feature_row.get("urgency", "normal")
        if urgency == "urgent":
            suggestions.append("紧急任务建议预留应急资源，确保按时完成")
        
        # 基于预测置信度的建议
        confidence_lower = prediction_result.get("confidence_lower", 0)
        confidence_upper = prediction_result.get("confidence_upper", 0)
        predicted_weight = prediction_result.get("predicted_harvest_weight", 0)
        
        if predicted_weight > 0:
            uncertainty = (confidence_upper - confidence_lower) / predicted_weight
            if uncertainty > 0.3:
                suggestions.append("预测不确定性较高，建议制定多个备选方案")
        
        # 通用建议
        suggestions.extend([
            "建议在执行过程中及时记录实际数据，以改进预测准确性",
            "定期评估实际进度与预测的偏差，及时调整计划"
        ])
        
        return suggestions[:5]  # 最多返回5条建议
    
    def _get_model_status(self, algorithm_summary: Dict[str, Any]) -> Dict[str, Any]:
        """获取模型状态信息"""
        
        sgd_stage = algorithm_summary.get("sgd_stage", "未知")
        feedback_count = algorithm_summary.get("sgd_feedback_count", 0)
        ensemble_size = algorithm_summary.get("ensemble_size", 0)
        
        # 模型成熟度评估
        if feedback_count > 100:
            maturity = "成熟"
        elif feedback_count > 50:
            maturity = "发展中"
        elif feedback_count > 20:
            maturity = "初期"
        else:
            maturity = "新建"
        
        return {
            "maturity_level": maturity,
            "sgd_stage": sgd_stage,
            "feedback_count": feedback_count,
            "ensemble_size": ensemble_size,
            "learning_status": "正常" if feedback_count > 0 else "等待反馈"
        }
    
    def _generate_explanation_summary(
        self, 
        key_factors: List[Dict[str, Any]], 
        confidence_analysis: Dict[str, Any],
        risk_factors: List[Dict[str, Any]]
    ) -> str:
        """生成解释摘要"""
        
        # 主要影响因素
        if key_factors:
            main_factor = key_factors[0]
            factor_desc = f"主要影响因素是{main_factor['feature']}({main_factor['value']})"
        else:
            factor_desc = "基于多个因素综合分析"
        
        # 置信度描述
        confidence_level = confidence_analysis.get("confidence_level", "中")
        confidence_desc = f"预测置信度为{confidence_level}"
        
        # 风险描述
        high_risks = [r for r in risk_factors if r["level"] == "高"]
        medium_risks = [r for r in risk_factors if r["level"] == "中"]
        
        if high_risks:
            risk_desc = f"存在{len(high_risks)}个高风险因素"
        elif medium_risks:
            risk_desc = f"存在{len(medium_risks)}个中等风险因素"
        else:
            risk_desc = "风险水平较低"
        
        return f"{factor_desc}，{confidence_desc}，{risk_desc}。建议关注关键风险因素并制定相应的应对措施。"


class PerformanceMonitor:
    """性能监控器"""
    
    def __init__(self):
        self.metrics_history = deque(maxlen=1000)
        self.alert_thresholds = {
            "prediction_latency": 1000,  # ms
            "accuracy_drop": 0.15,       # 15%
            "error_rate_spike": 0.3      # 30%
        }
    
    def record_prediction_metrics(
        self, 
        prediction_time: float,
        prediction_result: Dict[str, Any],
        algorithm_summary: Dict[str, Any]
    ):
        """记录预测性能指标"""
        
        metrics = {
            "timestamp": datetime.now().isoformat(),
            "prediction_latency_ms": prediction_time * 1000,
            "ensemble_size": algorithm_summary.get("ensemble_size", 0),
            "sgd_feedback_count": algorithm_summary.get("sgd_feedback_count", 0),
            "sgd_running_mae": algorithm_summary.get("sgd_running_mae", 0),
            "predicted_weight": prediction_result.get("predicted_harvest_weight", 0),
            "confidence_range": (
                prediction_result.get("confidence_upper", 0) - 
                prediction_result.get("confidence_lower", 0)
            )
        }
        
        self.metrics_history.append(metrics)
        
        # 检查性能告警
        alerts = self._check_performance_alerts(metrics)
        
        return {
            "metrics": metrics,
            "alerts": alerts,
            "performance_summary": self._generate_performance_summary()
        }
    
    def _check_performance_alerts(self, current_metrics: Dict[str, Any]) -> List[Dict[str, Any]]:
        """检查性能告警"""
        
        alerts = []
        
        # 延迟告警
        latency = current_metrics.get("prediction_latency_ms", 0)
        if latency > self.alert_thresholds["prediction_latency"]:
            alerts.append({
                "type": "高延迟",
                "severity": "警告",
                "message": f"预测延迟{latency:.0f}ms超过阈值{self.alert_thresholds['prediction_latency']}ms",
                "suggestion": "检查系统负载和算法复杂度"
            })
        
        # MAE 告警
        mae = current_metrics.get("sgd_running_mae", 0)
        if mae > 5.0:
            alerts.append({
                "type": "预测误差",
                "severity": "警告", 
                "message": f"SGD运行MAE为{mae:.2f}，可能存在模型性能问题",
                "suggestion": "检查输入数据质量和模型参数"
            })
        
        return alerts
    
    def _generate_performance_summary(self) -> Dict[str, Any]:
        """生成性能摘要"""
        
        if len(self.metrics_history) < 10:
            return {"status": "数据不足", "sample_count": len(self.metrics_history)}
        
        recent_metrics = list(self.metrics_history)[-50:]  # 最近50条
        
        # 计算平均延迟
        avg_latency = sum(m.get("prediction_latency_ms", 0) for m in recent_metrics) / len(recent_metrics)
        
        # 计算平均MAE
        avg_mae = sum(m.get("sgd_running_mae", 0) for m in recent_metrics) / len(recent_metrics)
        
        # 计算平均置信区间
        avg_confidence_range = sum(m.get("confidence_range", 0) for m in recent_metrics) / len(recent_metrics)
        
        return {
            "status": "正常",
            "sample_count": len(recent_metrics),
            "avg_prediction_latency_ms": round(avg_latency, 2),
            "avg_mae": round(avg_mae, 3),
            "avg_confidence_range": round(avg_confidence_range, 2),
            "performance_trend": self._calculate_performance_trend(recent_metrics)
        }
    
    def _calculate_performance_trend(self, metrics: List[Dict[str, Any]]) -> str:
        """计算性能趋势"""
        
        if len(metrics) < 20:
            return "数据不足"
        
        # 比较前半段和后半段的平均延迟
        mid_point = len(metrics) // 2
        first_half_latency = sum(m.get("prediction_latency_ms", 0) for m in metrics[:mid_point]) / mid_point
        second_half_latency = sum(m.get("prediction_latency_ms", 0) for m in metrics[mid_point:]) / (len(metrics) - mid_point)
        
        latency_change = (second_half_latency - first_half_latency) / first_half_latency
        
        if latency_change > 0.2:
            return "性能下降"
        elif latency_change < -0.2:
            return "性能改善"
        else:
            return "性能稳定"