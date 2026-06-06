"""
增强的概念漂移检测器
基于统计检验的漂移检测实现
"""

import numpy as np
from typing import Dict, List, Tuple, Optional
from scipy import stats
from datetime import datetime
from collections import deque


class ConceptDriftDetector:
    """基于统计检验的概念漂移检测器"""
    
    def __init__(self, window_size: int = 100, significance_level: float = 0.05):
        """
        初始化漂移检测器
        
        Args:
            window_size: 检测窗口大小
            significance_level: 显著性水平（默认 0.05）
        """
        self.window_size = window_size
        self.significance_level = significance_level
        self.reference_data = deque(maxlen=window_size)
        self.recent_data = deque(maxlen=window_size)
        self.error_history = deque(maxlen=window_size)
        self.drift_history = []
    
    def add_observation(self, error: float, value: float):
        """添加观测值"""
        self.error_history.append(error) #历史误差记录
        self.recent_data.append(value) #最近数据记录
        
        # 初始化参考数据
        if len(self.reference_data) < self.window_size:
            self.reference_data.append(value) #参考数据记录
    
    def ks_test(self) -> Dict:
        """
        Kolmogorov-Smirnov 检验
        用于检测两个分布是否显著不同
        """
        if len(self.reference_data) < 10 or len(self.recent_data) < 10:
            return {'test': 'KS', 'drift_detected': False, 'p_value': 1.0} #数据量不足
        
        statistic, p_value = stats.ks_2samp( 
            list(self.reference_data), 
            list(self.recent_data)
        )
        
        return {
            'test': 'KS',
            'statistic': float(statistic),
            'p_value': float(p_value),
            'drift_detected': p_value < self.significance_level
        }
    
    def chi_square_test(self, bins: int = 10) -> Dict:
        """
        卡方检验
        用于检测分类分布的差异
        """
        if len(self.reference_data) < 10 or len(self.recent_data) < 10:
            return {'test': 'Chi-Square', 'drift_detected': False, 'p_value': 1.0}
        
        try:
            # 创建直方图
            hist_ref, edges = np.histogram(list(self.reference_data), bins=bins)
            hist_recent, _ = np.histogram(list(self.recent_data), bins=edges)
            
            # 避免零频率
            hist_ref = np.maximum(hist_ref, 1)
            hist_recent = np.maximum(hist_recent, 1)
            
            # 计算卡方统计量
            chi2, p_value = stats.chisquare(hist_recent, hist_ref)
            
            return {
                'test': 'Chi-Square',
                'statistic': float(chi2),
                'p_value': float(p_value),
                'drift_detected': p_value < self.significance_level
            }
        except Exception as e:
            return {'test': 'Chi-Square', 'drift_detected': False, 'error': str(e)}
    
    def mann_whitney_test(self) -> Dict:
        """
        Mann-Whitney U 检验
        非参数检验，用于检测两个分布的位置差异
        """
        if len(self.reference_data) < 10 or len(self.recent_data) < 10:
            return {'test': 'Mann-Whitney', 'drift_detected': False, 'p_value': 1.0}
        
        statistic, p_value = stats.mannwhitneyu(
            list(self.reference_data),
            list(self.recent_data),
            alternative='two-sided'
        )
        
        return {
            'test': 'Mann-Whitney',
            'statistic': float(statistic),
            'p_value': float(p_value),
            'drift_detected': p_value < self.significance_level
        }
    
    def detect_drift_type(self) -> str:
        """
        检测漂移类型
        
        Returns:
            漂移类型：
            - 'no_drift': 无漂移
            - 'gradual_drift': 渐变漂移
            - 'abrupt_drift': 突变漂移
            - 'periodic_drift': 周期漂移
            - 'temporary_drift': 临时漂移
        """
        if len(self.error_history) < 20:
            return 'insufficient_data'
        
        errors = list(self.error_history)
        
        # 计算误差趋势（线性回归斜率）
        x = np.arange(len(errors))
        slope, _ = np.polyfit(x, errors, 1)
        
        # 计算误差变异性
        variance = np.var(errors)
        mean_error = np.mean(errors)
        
        # 计算最近误差与历史误差的差异
        recent_mean = np.mean(errors[-10:])
        historical_mean = np.mean(errors[:-10]) if len(errors) > 10 else mean_error
        
        # 检测漂移类型
        if abs(slope) > 0.02 and variance < 0.15:
            return 'gradual_drift'  # 渐变漂移
        elif abs(recent_mean - historical_mean) > 0.3 * historical_mean:
            return 'abrupt_drift'   # 突变漂移
        elif variance > 0.25:
            return 'temporary_drift'  # 临时漂移
        elif self._is_periodic(errors):
            return 'periodic_drift'  # 周期漂移
        else:
            return 'no_drift'
    
    def _is_periodic(self, errors: List[float], period: int = 10) -> bool:
        """检测是否存在周期性"""
        if len(errors) < period * 2:
            return False
        
        # 计算自相关
        autocorr = np.correlate(errors, errors, mode='full')
        autocorr = autocorr[len(autocorr) // 2:]
        autocorr = autocorr / autocorr[0]
        
        # 检查周期位置的相关性
        if period < len(autocorr):
            return autocorr[period] > 0.5
        return False
    
    def ensemble_detect(self) -> Dict:
        """
        集成多种检验方法进行漂移检测
        
        Returns:
            包含所有检验结果的字典
        """
        ks_result = self.ks_test()
        chi_result = self.chi_square_test()
        mw_result = self.mann_whitney_test()
        drift_type = self.detect_drift_type()
        
        # 投票决策
        drift_votes = sum([
            ks_result.get('drift_detected', False),
            chi_result.get('drift_detected', False),
            mw_result.get('drift_detected', False)
        ])
        
        # 至少 2 个检验检测到漂移才认为发生了漂移
        ensemble_drift = drift_votes >= 2
        
        result = {
            'timestamp': datetime.now().isoformat(),
            'ensemble_drift_detected': ensemble_drift,
            'drift_type': drift_type,
            'vote_count': drift_votes,
            'tests': {
                'ks': ks_result,
                'chi_square': chi_result,
                'mann_whitney': mw_result
            },
            'statistics': {
                'reference_mean': float(np.mean(list(self.reference_data))) if self.reference_data else 0,
                'recent_mean': float(np.mean(list(self.recent_data))) if self.recent_data else 0,
                'error_variance': float(np.var(list(self.error_history))) if self.error_history else 0,
                'error_mean': float(np.mean(list(self.error_history))) if self.error_history else 0
            }
        }
        
        # 记录漂移事件
        if ensemble_drift:
            self.drift_history.append(result)
        
        return result
    
    def get_drift_summary(self) -> Dict:
        """获取漂移检测摘要"""
        return {
            'total_drifts': len(self.drift_history),
            'recent_drifts': len([d for d in self.drift_history 
                                 if (datetime.now() - datetime.fromisoformat(d['timestamp'])).days < 7]),
            'drift_types': self._count_drift_types(),
            'last_drift': self.drift_history[-1] if self.drift_history else None
        }
    
    def _count_drift_types(self) -> Dict[str, int]:
        """统计各种漂移类型的数量"""
        counts = {}
        for drift in self.drift_history:
            drift_type = drift.get('drift_type', 'unknown')
            counts[drift_type] = counts.get(drift_type, 0) + 1
        return counts


class DiverseClassifierFactory:
    """多样化分类器工厂"""
    
    @staticmethod
    def create_heuristic_classifier(variant: int = 0):
        """创建启发式分类器"""
        return {
            'type': 'heuristic',
            'variant': variant,
            'params': {
                'base_efficiency_scale': 1.0 + variant * 0.1,
                'cost_scale': 1.0 - variant * 0.05
            }
        }
    
    @staticmethod
    def create_linear_classifier():
        """创建线性回归分类器"""
        try:
            from sklearn.linear_model import LinearRegression
            return {
                'type': 'linear',
                'model': LinearRegression(),
                'params': {}
            }
        except ImportError:
            return None
    
    @staticmethod
    def create_tree_classifier():
        """创建决策树分类器"""
        try:
            from sklearn.tree import DecisionTreeRegressor
            return {
                'type': 'tree',
                'model': DecisionTreeRegressor(max_depth=5, random_state=42),
                'params': {}
            }
        except ImportError:
            return None
    
    @staticmethod
    def create_ensemble_classifier():
        """创建随机森林分类器"""
        try:
            from sklearn.ensemble import RandomForestRegressor
            return {
                'type': 'forest',
                'model': RandomForestRegressor(n_estimators=10, max_depth=5, random_state=42),
                'params': {}
            }
        except ImportError:
            return None
    
    @staticmethod
    def create_diverse_ensemble(num_classifiers: int = 5) -> List[Dict]:
        """创建多样化分类器集合"""
        classifiers = []
        
        # 添加启发式分类器（多个变体）
        for i in range(min(2, num_classifiers)):
            classifiers.append(DiverseClassifierFactory.create_heuristic_classifier(i))
        
        # 添加其他类型的分类器
        if len(classifiers) < num_classifiers:
            linear = DiverseClassifierFactory.create_linear_classifier()
            if linear:
                classifiers.append(linear)
        
        if len(classifiers) < num_classifiers:
            tree = DiverseClassifierFactory.create_tree_classifier()
            if tree:
                classifiers.append(tree)
        
        if len(classifiers) < num_classifiers:
            forest = DiverseClassifierFactory.create_ensemble_classifier()
            if forest:
                classifiers.append(forest)
        
        return classifiers[:num_classifiers]
