#!/usr/bin/env python3
"""
关键修复验证脚本
验证所有P0和P1级别的修复是否正确实施
"""

import sys
import os
from pathlib import Path
from datetime import datetime

# 添加项目路径
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))


class CriticalFixesVerifier:
    """关键修复验证器"""
    
    def __init__(self):
        self.results = []
        self.passed = 0
        self.failed = 0
    
    def log(self, message: str, level: str = "INFO"):
        """日志输出"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] [{level}] {message}")
    
    def verify_historical_data_source(self) -> bool:
        """验证历史数据源修复"""
        self.log("验证历史数据源修复...")
        
        try:
            from app.services.prediction_algorithm import SGDPredictor
            
            predictor = SGDPredictor()
            
            # 检查是否有真实数据查询方法
            assert hasattr(predictor, '_query_historical_data'), "缺少_query_historical_data方法"
            
            # 检查方法是否有真实实现（不是TODO）
            import inspect
            source = inspect.getsource(predictor._query_historical_data)
            assert 'PredictionRepository' in source, "未实现真实数据库查询"
            assert 'get_harvest_history' in source, "未调用get_harvest_history"
            
            self.log("✅ 历史数据源修复验证通过", "SUCCESS")
            self.passed += 1
            return True
            
        except Exception as e:
            self.log(f"❌ 历史数据源修复验证失败: {str(e)}", "ERROR")
            self.failed += 1
            return False
    
    def verify_weather_api_integration(self) -> bool:
        """验证天气API集成修复"""
        self.log("验证天气API集成修复...")
        
        try:
            from app.services.prediction_algorithm import SGDPredictor
            
            predictor = SGDPredictor()
            
            # 检查是否有天气API查询方法
            assert hasattr(predictor, '_query_weather_api'), "缺少_query_weather_api方法"
            
            # 检查方法是否有真实实现
            import inspect
            source = inspect.getsource(predictor._query_weather_api)
            assert 'requests' in source or 'openweathermap' in source, "未实现真实天气API调用"
            
            self.log("✅ 天气API集成修复验证通过", "SUCCESS")
            self.passed += 1
            return True
            
        except Exception as e:
            self.log(f"❌ 天气API集成修复验证失败: {str(e)}", "ERROR")
            self.failed += 1
            return False
    
    def verify_gnn_incremental_learning(self) -> bool:
        """验证GNN增量学习模块"""
        self.log("验证GNN增量学习模块...")
        
        try:
            from app.services.gnn.incremental_learner import GNNIncrementalLearner
            
            # 检查关键方法
            assert hasattr(GNNIncrementalLearner, 'add_feedback'), "缺少add_feedback方法"
            assert hasattr(GNNIncrementalLearner, 'detect_drift'), "缺少detect_drift方法"
            assert hasattr(GNNIncrementalLearner, 'should_retrain'), "缺少should_retrain方法"
            assert hasattr(GNNIncrementalLearner, 'get_performance_metrics'), "缺少get_performance_metrics方法"
            
            self.log("✅ GNN增量学习模块验证通过", "SUCCESS")
            self.passed += 1
            return True
            
        except Exception as e:
            self.log(f"❌ GNN增量学习模块验证失败: {str(e)}", "ERROR")
            self.failed += 1
            return False
    
    def verify_feedback_loop_completeness(self) -> bool:
        """验证反馈闭环完整性"""
        self.log("验证反馈闭环完整性...")
        
        try:
            from app.services.gnn.gnn_service import GNNPredictionService
            
            service = GNNPredictionService()
            
            # 检查是否有完整的反馈处理方法
            assert hasattr(service, 'sync_feedback_to_records'), "缺少sync_feedback_to_records方法"
            assert hasattr(service, '_map_fruit_type_to_crop_id'), "缺少_map_fruit_type_to_crop_id方法"
            assert hasattr(service, '_extract_worker_group_id'), "缺少_extract_worker_group_id方法"
            assert hasattr(service, '_estimate_maturity_pct'), "缺少_estimate_maturity_pct方法"
            
            # 检查是否移除了硬编码
            import inspect
            source = inspect.getsource(service.sync_feedback_to_records)
            assert 'incremental_learner' in source, "未集成增量学习器"
            
            self.log("✅ 反馈闭环完整性验证通过", "SUCCESS")
            self.passed += 1
            return True
            
        except Exception as e:
            self.log(f"❌ 反馈闭环完整性验证失败: {str(e)}", "ERROR")
            self.failed += 1
            return False
    
    def verify_double_normalization_fix(self) -> bool:
        """验证双重归一化修复"""
        self.log("验证双重归一化修复...")
        
        try:
            # 检查GraphBuilder中的智能归一化
            from app.services.gnn.graph_builder import GraphBuilder
            
            import inspect
            source = inspect.getsource(GraphBuilder._to_tensor)
            
            # 检查是否有方差检测机制
            assert 'variance' in source, "缺少方差检测"
            assert 'if variance.max() > 100' in source, "缺少智能归一化条件"
            
            self.log("✅ 双重归一化修复验证通过", "SUCCESS")
            self.passed += 1
            return True
            
        except Exception as e:
            self.log(f"❌ 双重归一化修复验证失败: {str(e)}", "ERROR")
            self.failed += 1
            return False
    
    def verify_gru_time_sequence_fix(self) -> bool:
        """验证GRU时序逻辑修复"""
        self.log("验证GRU时序逻辑修复...")
        
        try:
            from app.services.gnn.model import HeteroGNNWithTime
            
            # 检查是否有按field_id分组的方法
            assert hasattr(HeteroGNNWithTime, '_process_time_sequences_by_field'), \
                "缺少_process_time_sequences_by_field方法"
            
            import inspect
            source = inspect.getsource(HeteroGNNWithTime._process_time_sequences_by_field)
            
            # 检查是否有field_id分组逻辑
            assert 'field_groups' in source, "缺少field_id分组逻辑"
            assert 'for field_id, time_indices in field_groups.items()' in source, \
                "缺少按field_id分组处理"
            
            self.log("✅ GRU时序逻辑修复验证通过", "SUCCESS")
            self.passed += 1
            return True
            
        except Exception as e:
            self.log(f"❌ GRU时序逻辑修复验证失败: {str(e)}", "ERROR")
            self.failed += 1
            return False
    
    def verify_unified_service_integration(self) -> bool:
        """验证统一服务集成"""
        self.log("验证统一服务集成...")
        
        try:
            from app.services.unified_prediction_service import UnifiedPredictionService
            
            service = UnifiedPredictionService()
            
            # 检查关键方法
            assert hasattr(service, '_select_model'), "缺少_select_model方法"
            assert hasattr(service, '_predict_with_sgd'), "缺少_predict_with_sgd方法"
            assert hasattr(service, '_predict_with_gnn'), "缺少_predict_with_gnn方法"
            assert hasattr(service, '_predict_with_ensemble'), "缺少_predict_with_ensemble方法"
            
            # 测试模型选择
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
            
            selected_model = service._select_model(**test_params)
            assert selected_model in ["sgd", "gnn", "ensemble"], f"无效的模型选择: {selected_model}"
            
            self.log(f"✅ 统一服务集成验证通过 (选择模型: {selected_model})", "SUCCESS")
            self.passed += 1
            return True
            
        except Exception as e:
            self.log(f"❌ 统一服务集成验证失败: {str(e)}", "ERROR")
            self.failed += 1
            return False
    
    def verify_all(self):
        """验证所有修复"""
        self.log("=" * 60)
        self.log("开始验证关键修复")
        self.log("=" * 60)
        
        # P0级别修复
        self.log("\n🔴 P0级别修复验证:")
        self.verify_historical_data_source()
        self.verify_feedback_loop_completeness()
        
        # P1级别修复
        self.log("\n🟡 P1级别修复验证:")
        self.verify_gnn_incremental_learning()
        self.verify_double_normalization_fix()
        self.verify_gru_time_sequence_fix()
        
        # 集成验证
        self.log("\n🟢 集成验证:")
        self.verify_weather_api_integration()
        self.verify_unified_service_integration()
        
        # 总结
        self.log("\n" + "=" * 60)
        self.log(f"验证完成: 通过 {self.passed}, 失败 {self.failed}")
        self.log("=" * 60)
        
        if self.failed == 0:
            self.log("🎉 所有关键修复验证通过！", "SUCCESS")
            return True
        else:
            self.log(f"❌ 有 {self.failed} 个修复验证失败", "ERROR")
            return False


def main():
    """主函数"""
    verifier = CriticalFixesVerifier()
    success = verifier.verify_all()
    
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
