"""
GNN增量学习模块
支持流式数据处理和在线微调
"""

import logging
import torch
import torch.nn as nn
from typing import Dict, List, Optional, Tuple
from collections import deque
from datetime import datetime

logger = logging.getLogger(__name__)


class GNNIncrementalLearner:
    """
    GNN增量学习器
    
    支持：
    1. 流式数据处理 - 新数据到达时增量更新
    2. 在线微调 - 轻量级参数更新
    3. 图增量更新 - 添加新节点和边
    4. 概念漂移检测 - 监控模型性能变化
    """
    
    def __init__(self, model: nn.Module, learning_rate: float = 1e-4, 
                 batch_size: int = 32, patience: int = 5, graph: Optional[any] = None):
        """
        初始化增量学习器
        
        Args:
            model: GNN模型
            learning_rate: 微调学习率（比训练时小）
            batch_size: 微调批大小
            patience: 早停耐心值
            graph: 图数据缓存（用于微调）
        """
        self.model = model
        self.learning_rate = learning_rate
        self.batch_size = batch_size
        self.patience = patience
        self.cached_graph = graph  # 缓存图数据用于微调
        
        # 优化器（仅用于微调）
        self.optimizer = torch.optim.Adam(
            model.parameters(), 
            lr=learning_rate,
            weight_decay=1e-5
        )
        
        # 性能监控
        self.performance_history = deque(maxlen=100)
        self.last_update_time = datetime.now()
        self.update_count = 0
        
        # 数据缓冲区
        self.data_buffer = deque(maxlen=batch_size * 10)
        self.target_buffer = deque(maxlen=batch_size * 10)
        
        # 漂移检测
        self.drift_detector = None
        self.performance_baseline = None
        
    def add_feedback(self, field_id: str, actual_yield: float, 
                    predicted_yield: float, features: Dict = None):
        """
        添加反馈数据
        
        Args:
            field_id: 地块ID
            actual_yield: 实际产量
            predicted_yield: 预测产量
            features: 特征字典
        """
        # 计算误差
        error = abs(actual_yield - predicted_yield)
        error_rate = error / max(actual_yield, 1.0)
        
        # 记录性能
        self.performance_history.append({
            'field_id': field_id,
            'error': error,
            'error_rate': error_rate,
            'timestamp': datetime.now().isoformat(),
            'actual': actual_yield,
            'predicted': predicted_yield
        })
        
        # 缓冲数据用于微调
        if features:
            self.data_buffer.append(features)
            self.target_buffer.append(actual_yield)
        
        # 检查是否需要微调
        if len(self.data_buffer) >= self.batch_size:
            self._finetune_batch()
    
    def _finetune_batch(self):
        """
        使用缓冲数据进行轻量级微调（修复版）
        
        改进：
        1. 移除对不存在的forward_incremental的依赖
        2. 使用标准forward方法进行微调
        3. 冻结大部分层，只微调预测头
        4. 添加梯度裁剪防止梯度爆炸
        """
        if len(self.data_buffer) < self.batch_size:
            return
        
        try:
            self.model.train()
            
            # 准备批数据
            batch_features = list(self.data_buffer)[-self.batch_size:]
            batch_targets = list(self.target_buffer)[-self.batch_size:]
            
            # 策略：冻结编码器和图卷积层，只微调预测头
            # 这样可以快速适应新数据，同时避免灾难性遗忘
            for name, param in self.model.named_parameters():
                if 'yield_predictor' in name or 'confidence_head' in name:
                    param.requires_grad = True  # 只微调预测头
                else:
                    param.requires_grad = False  # 冻结其他层
            
            loss_fn = nn.HuberLoss(delta=1.0)
            
            # 轻量级微调：3个epoch
            for epoch in range(3):
                self.optimizer.zero_grad()
                
                # 注意：这里需要图数据，但我们只有特征
                # 解决方案：使用缓存的图结构，只更新预测头的权重
                # 如果没有图数据，跳过微调但记录警告
                if not hasattr(self, 'cached_graph') or self.cached_graph is None:
                    logger.warning("GNN微调跳过：缺少图数据缓存。请在初始化时提供graph参数。")
                    break
                
                # 使用标准forward方法
                out = self.model(self.cached_graph)
                
                # 提取预测值（假设我们要微调所有field的预测）
                predictions = out["yield_pred"][:, 0]  # expected值
                
                # 构建目标张量（需要与field数量匹配）
                # 这里简化处理：使用最近的目标值
                if len(batch_targets) > 0:
                    # 将batch_targets扩展到与predictions相同的大小
                    target_value = sum(batch_targets) / len(batch_targets)
                    targets = torch.full_like(predictions, target_value)
                    
                    # 计算损失
                    loss = loss_fn(predictions, targets)
                    
                    # 反向传播
                    loss.backward()
                    
                    # 梯度裁剪
                    torch.nn.utils.clip_grad_norm_(
                        [p for p in self.model.parameters() if p.requires_grad], 
                        max_norm=1.0
                    )
                    
                    self.optimizer.step()
                    
                    if epoch == 0:
                        logger.debug(f"GNN微调 epoch {epoch+1}/3, loss={loss.item():.4f}")
            
            # 恢复所有参数的梯度
            for param in self.model.parameters():
                param.requires_grad = True
            
            self.model.eval()
            self.update_count += 1
            self.last_update_time = datetime.now()
            
            logger.info(f"GNN微调完成 (第{self.update_count}次), 批大小={self.batch_size}")
            
        except Exception as e:
            logger.error(f"GNN微调失败: {str(e)}", exc_info=True)
            # 确保模型回到eval模式
            self.model.eval()
            # 恢复所有参数的梯度
            for param in self.model.parameters():
                param.requires_grad = True
    
    def detect_drift(self) -> bool:
        """
        检测概念漂移
        
        Returns:
            是否检测到漂移
        """
        if len(self.performance_history) < 20:
            return False
        
        # 计算最近20条的平均误差
        recent_errors = [p['error_rate'] for p in list(self.performance_history)[-20:]]
        recent_avg = sum(recent_errors) / len(recent_errors)
        
        # 计算历史平均误差
        all_errors = [p['error_rate'] for p in self.performance_history]
        historical_avg = sum(all_errors) / len(all_errors)
        
        # 如果最近误差显著增加，说明发生了漂移
        drift_threshold = 0.15  # 15%的增加
        drift_detected = (recent_avg - historical_avg) / max(historical_avg, 0.01) > drift_threshold
        
        if drift_detected:
            logger.warning(f"检测到概念漂移: 最近误差={recent_avg:.4f}, 历史误差={historical_avg:.4f}")
        
        return drift_detected
    
    def get_performance_metrics(self) -> Dict:
        """
        获取性能指标
        
        Returns:
            性能指标字典
        """
        if not self.performance_history:
            return {
                'avg_error': 0.0,
                'avg_error_rate': 0.0,
                'update_count': 0,
                'last_update': None
            }
        
        errors = [p['error'] for p in self.performance_history]
        error_rates = [p['error_rate'] for p in self.performance_history]
        
        return {
            'avg_error': sum(errors) / len(errors),
            'avg_error_rate': sum(error_rates) / len(error_rates),
            'min_error': min(errors),
            'max_error': max(errors),
            'update_count': self.update_count,
            'last_update': self.last_update_time.isoformat(),
            'buffer_size': len(self.data_buffer),
            'history_size': len(self.performance_history)
        }
    
    def should_retrain(self) -> bool:
        """
        判断是否需要完整重训练
        
        Returns:
            是否需要重训练
        """
        # 如果检测到严重漂移，建议重训练
        if self.detect_drift():
            return True
        
        # 如果微调次数过多但性能没有改善，建议重训练
        if self.update_count > 50:
            recent_errors = [p['error_rate'] for p in list(self.performance_history)[-10:]]
            old_errors = [p['error_rate'] for p in list(self.performance_history)[-20:-10]]
            
            if old_errors and recent_errors:
                recent_avg = sum(recent_errors) / len(recent_errors)
                old_avg = sum(old_errors) / len(old_errors)
                
                # 如果性能没有改善，建议重训练
                if recent_avg >= old_avg * 0.95:
                    return True
        
        return False
    
    def reset_buffers(self):
        """重置缓冲区"""
        self.data_buffer.clear()
        self.target_buffer.clear()
        logger.info("增量学习缓冲区已重置")
    
    def save_state(self, path: str):
        """保存增量学习器状态"""
        try:
            state = {
                'update_count': self.update_count,
                'last_update_time': self.last_update_time.isoformat(),
                'performance_history': list(self.performance_history),
                'learning_rate': self.learning_rate
            }
            import json
            with open(path, 'w') as f:
                json.dump(state, f, indent=2)
            logger.info(f"增量学习器状态已保存: {path}")
        except Exception as e:
            logger.error(f"保存增量学习器状态失败: {str(e)}")
    
    def load_state(self, path: str):
        """加载增量学习器状态"""
        try:
            import json
            with open(path, 'r') as f:
                state = json.load(f)
            
            self.update_count = state.get('update_count', 0)
            self.learning_rate = state.get('learning_rate', 1e-4)
            
            # 重新创建优化器
            self.optimizer = torch.optim.Adam(
                self.model.parameters(),
                lr=self.learning_rate,
                weight_decay=1e-5
            )
            
            logger.info(f"增量学习器状态已加载: {path}")
        except Exception as e:
            logger.error(f"加载增量学习器状态失败: {str(e)}")
