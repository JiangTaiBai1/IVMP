"""
ADWIN (Adaptive Windowing) 概念漂移检测器
基于统计学的在线概念漂移检测算法
"""

import math
from typing import List, Tuple, Optional
from collections import deque


class ADWINDriftDetector:
    """
    ADWIN概念漂移检测器
    
    ADWIN维护一个自适应大小的滑动窗口，当检测到统计显著的变化时
    自动调整窗口大小并报告概念漂移
    """
    
    def __init__(self, delta: float = 0.002):
        """
        初始化ADWIN检测器
        
        Args:
            delta: 置信度参数，越小越敏感 (默认0.002表示99.8%置信度)
        """
        self.delta = delta
        self.window = deque()  # 滑动窗口
        self.total = 0.0  # 窗口内元素总和
        self.variance = 0.0  # 窗口内方差
        self.width = 0  # 窗口大小
        self.drift_detected = False
        self.warning_detected = False
        
        # 用于计算方差的辅助变量
        self.sum_squares = 0.0
        
    def add_element(self, value: float) -> bool:
        """
        添加新元素到窗口并检测漂移
        
        Args:
            value: 新的观测值（通常是预测误差）
            
        Returns:
            bool: 是否检测到概念漂移
        """
        self.drift_detected = False
        self.warning_detected = False
        
        # 添加新元素
        self.window.append(value)
        self.total += value
        self.sum_squares += value * value
        self.width += 1
        
        # 检查是否需要缩减窗口
        self._detect_change()
        
        return self.drift_detected
    
    def _detect_change(self):
        """检测概念漂移"""
        if self.width < 2:
            return
        
        # 计算当前窗口的均值和方差
        mean = self.total / self.width
        self.variance = (self.sum_squares / self.width) - (mean * mean)
        
        # 检查所有可能的分割点
        n0 = 1
        sum0 = 0.0
        sum_squares0 = 0.0
        
        for i in range(self.width - 1):
            sum0 += self.window[i]
            sum_squares0 += self.window[i] * self.window[i]
            n0 += 1
            
            n1 = self.width - n0
            if n1 < 1:
                break
                
            sum1 = self.total - sum0
            sum_squares1 = self.sum_squares - sum_squares0
            
            # 计算两个子窗口的均值
            mean0 = sum0 / n0
            mean1 = sum1 / n1
            
            # 计算两个子窗口的方差
            var0 = (sum_squares0 / n0) - (mean0 * mean0)
            var1 = (sum_squares1 / n1) - (mean1 * mean1)
            
            # ADWIN统计检验
            if self._adwin_test(n0, n1, mean0, mean1, var0, var1):
                # 检测到变化，删除旧数据
                self._shrink_window(i + 1)
                self.drift_detected = True
                return
    
    def _adwin_test(self, n0: int, n1: int, mean0: float, mean1: float, 
                    var0: float, var1: float) -> bool:
        """
        ADWIN统计检验
        
        检验两个子窗口是否来自不同的分布
        """
        if n0 < 2 or n1 < 2:
            return False
        
        # 计算合并方差
        pooled_var = ((n0 - 1) * var0 + (n1 - 1) * var1) / (n0 + n1 - 2)
        pooled_var = max(pooled_var, 1e-10)  # 避免除零
        
        # 计算标准误差
        se = math.sqrt(pooled_var * (1.0/n0 + 1.0/n1))
        
        if se == 0:
            return False
        
        # 计算临界值
        m = 1.0 / (1.0/n0 + 1.0/n1)
        epsilon = math.sqrt((2.0 * pooled_var * math.log(2.0/self.delta)) / m)
        
        # 检验统计量
        diff = abs(mean0 - mean1)
        
        # 如果差异显著，返回True
        return diff > epsilon
    
    def _shrink_window(self, cut_point: int):
        """缩减窗口，删除旧数据"""
        # 删除前cut_point个元素
        removed_sum = 0.0
        removed_sum_squares = 0.0
        
        for _ in range(cut_point):
            if self.window:
                removed_value = self.window.popleft()
                removed_sum += removed_value
                removed_sum_squares += removed_value * removed_value
        
        # 更新统计量
        self.total -= removed_sum
        self.sum_squares -= removed_sum_squares
        self.width -= cut_point
        
        # 确保数值稳定性
        if self.width == 0:
            self.total = 0.0
            self.sum_squares = 0.0
    
    def get_window_size(self) -> int:
        """获取当前窗口大小"""
        return self.width
    
    def get_window_mean(self) -> float:
        """获取当前窗口均值"""
        if self.width == 0:
            return 0.0
        return self.total / self.width
    
    def get_window_variance(self) -> float:
        """获取当前窗口方差"""
        if self.width < 2:
            return 0.0
        mean = self.get_window_mean()
        return (self.sum_squares / self.width) - (mean * mean)
    
    def reset(self):
        """重置检测器"""
        self.window.clear()
        self.total = 0.0
        self.sum_squares = 0.0
        self.variance = 0.0
        self.width = 0
        self.drift_detected = False
        self.warning_detected = False


class DDMDriftDetector:
    """
    DDM (Drift Detection Method) 概念漂移检测器
    
    基于预测错误率的统计控制图方法
    """
    
    def __init__(self, alpha_warning: float = 2.0, alpha_drift: float = 3.0):
        """
        初始化DDM检测器
        
        Args:
            alpha_warning: 警告阈值（标准差倍数）
            alpha_drift: 漂移阈值（标准差倍数）
        """
        self.alpha_warning = alpha_warning
        self.alpha_drift = alpha_drift
        
        # 统计量
        self.error_rate = 0.0
        self.std_error = 0.0
        self.min_error_rate = float('inf')
        self.min_std_error = float('inf')
        
        # 计数器
        self.total_count = 0
        self.error_count = 0
        
        # 状态
        self.drift_detected = False
        self.warning_detected = False
    
    def add_element(self, is_error: bool) -> bool:
        """
        添加新的预测结果
        
        Args:
            is_error: 预测是否错误
            
        Returns:
            bool: 是否检测到概念漂移
        """
        self.drift_detected = False
        self.warning_detected = False
        
        self.total_count += 1
        if is_error:
            self.error_count += 1
        
        # 更新错误率和标准差
        self.error_rate = self.error_count / self.total_count
        self.std_error = math.sqrt(self.error_rate * (1 - self.error_rate) / self.total_count)
        
        # 更新最小值
        if self.error_rate + self.std_error < self.min_error_rate + self.min_std_error:
            self.min_error_rate = self.error_rate
            self.min_std_error = self.std_error
        
        # 检测漂移
        current_level = self.error_rate + self.std_error
        min_level = self.min_error_rate + self.min_std_error
        
        if current_level > min_level + self.alpha_drift * self.min_std_error:
            self.drift_detected = True
            self.reset()
        elif current_level > min_level + self.alpha_warning * self.min_std_error:
            self.warning_detected = True
        
        return self.drift_detected
    
    def reset(self):
        """重置检测器"""
        self.error_rate = 0.0
        self.std_error = 0.0
        self.min_error_rate = float('inf')
        self.min_std_error = float('inf')
        self.total_count = 0
        self.error_count = 0
        self.drift_detected = False
        self.warning_detected = False


class HybridDriftDetector:
    """
    混合概念漂移检测器
    
    结合ADWIN和DDM的优势，提供更鲁棒的漂移检测
    """
    
    def __init__(self, adwin_delta: float = 0.002, ddm_alpha_warning: float = 2.0, 
                 ddm_alpha_drift: float = 3.0):
        """
        初始化混合检测器
        """
        self.adwin = ADWINDriftDetector(adwin_delta)
        self.ddm = DDMDriftDetector(ddm_alpha_warning, ddm_alpha_drift)
        
        self.drift_detected = False
        self.warning_detected = False
        
    def add_element(self, error_value: float, is_error: bool) -> bool:
        """
        添加新元素到两个检测器
        
        Args:
            error_value: 预测误差值
            is_error: 预测是否错误
            
        Returns:
            bool: 是否检测到概念漂移
        """
        # 使用ADWIN检测误差值的变化
        adwin_drift = self.adwin.add_element(error_value)
        
        # 使用DDM检测错误率的变化
        ddm_drift = self.ddm.add_element(is_error)
        
        # 任一检测器报告漂移即认为发生漂移
        self.drift_detected = adwin_drift or ddm_drift
        self.warning_detected = self.ddm.warning_detected
        
        return self.drift_detected
    
    def get_drift_info(self) -> dict:
        """获取详细的漂移信息"""
        return {
            "drift_detected": self.drift_detected,
            "warning_detected": self.warning_detected,
            "adwin_window_size": self.adwin.get_window_size(),
            "adwin_mean": self.adwin.get_window_mean(),
            "adwin_variance": self.adwin.get_window_variance(),
            "ddm_error_rate": self.ddm.error_rate,
            "ddm_std_error": self.ddm.std_error,
            "detector_type": "hybrid_adwin_ddm"
        }
    
    def reset(self):
        """重置所有检测器"""
        self.adwin.reset()
        self.ddm.reset()
        self.drift_detected = False
        self.warning_detected = False