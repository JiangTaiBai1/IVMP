import { message } from 'antd';

export const handleParameterChange = (parameter: string, value: number, modelParameters: any, setModelParameters: any) => {
  setModelParameters(prev => ({
    ...prev,
    [parameter]: value
  }));
};

export const handleParameterAfterChange = (parameter: string, value: number, originalParameters: any) => {
  const changePercentage = Math.abs((value - originalParameters[parameter]) / originalParameters[parameter]);
  if (changePercentage > 0.2) {
    showParameterConfirm(parameter, value, changePercentage);
  }
};

export const showParameterConfirm = (parameter: string, value: number, changePercentage: number) => {
  message.warning({
    content: `参数 ${getParameterName(parameter)} 调整幅度较大 (${(changePercentage * 100).toFixed(0)}%)，可能影响模型性能`,
    duration: 3
  });
};

export const applyParameterChange = (parameter: string, value: number, modelParameters: any, setModelParameters: any) => {
  setModelParameters(prev => ({
    ...prev,
    [parameter]: value
  }));
  message.success(`参数 ${getParameterName(parameter)} 已更新为 ${value}`);
};

export const simulateParameterEffect = (parameter: string, value: number, originalParameters: any) => {
  const changePercentage = (value - originalParameters[parameter]) / originalParameters[parameter];
  
  // 模拟参数调整的效果
  let accuracyChange = 0;
  let driftDetectionChange = 0;
  let speedChange = 0;
  let parameterImpact = '';
  let parameterSuggestion = '';
  
  switch (parameter) {
    case 'learningRate':
      accuracyChange = changePercentage * 5;
      speedChange = -changePercentage * 10;
      parameterImpact = `学习率调整为 ${value}，模型学习速度${changePercentage > 0 ? '加快' : '减慢'}`;
      parameterSuggestion = changePercentage > 0 ? '学习率增加可能导致过拟合，建议密切关注模型性能' : '学习率降低可能导致收敛缓慢，建议增加训练时间';
      break;
    case 'confidence':
      accuracyChange = changePercentage * 3;
      driftDetectionChange = changePercentage > 0 ? -1 : 1;
      parameterImpact = `置信度调整为 ${value}，模型决策${changePercentage > 0 ? '更保守' : '更激进'}`;
      parameterSuggestion = changePercentage > 0 ? '置信度增加可能降低召回率，建议在准确性要求高的场景使用' : '置信度降低可能增加误判，建议在召回率要求高的场景使用';
      break;
    case 'driftThreshold':
      driftDetectionChange = changePercentage > 0 ? -1 : 1;
      speedChange = changePercentage * 5;
      parameterImpact = `漂移阈值调整为 ${value}，概念漂移检测${changePercentage > 0 ? '更保守' : '更敏感'}`;
      parameterSuggestion = changePercentage > 0 ? '漂移阈值增加可能错过真正的漂移，建议在数据稳定时使用' : '漂移阈值降低可能产生更多误报，建议在数据变化快时使用';
      break;
    case 'windowSize':
      accuracyChange = changePercentage * 2;
      speedChange = -changePercentage * 8;
      parameterImpact = `窗口大小调整为 ${value}，模型考虑的历史数据${changePercentage > 0 ? '增加' : '减少'}`;
      parameterSuggestion = changePercentage > 0 ? '窗口大小增加可能提高稳定性，但响应速度减慢' : '窗口大小减少可能提高响应速度，但稳定性降低';
      break;
    case 'maxEnsembleSize':
      accuracyChange = changePercentage * 4;
      speedChange = -changePercentage * 12;
      parameterImpact = `最大集成大小调整为 ${value}，模型复杂度${changePercentage > 0 ? '增加' : '减少'}`;
      parameterSuggestion = changePercentage > 0 ? '集成大小增加可能提高性能，但计算开销增加' : '集成大小减少可能提高速度，但性能可能降低';
      break;
    case 'minEnsembleSize':
      accuracyChange = changePercentage * 1;
      speedChange = -changePercentage * 5;
      parameterImpact = `最小集成大小调整为 ${value}，模型启动速度${changePercentage > 0 ? '减慢' : '加快'}`;
      parameterSuggestion = changePercentage > 0 ? '最小集成大小增加可能提高稳定性，但启动时间增加' : '最小集成大小减少可能提高启动速度，但稳定性可能降低';
      break;
    default:
      break;
  }
  
  return {
    accuracyChange,
    driftDetectionChange,
    speedChange,
    parameterImpact,
    parameterSuggestion
  };
};

export const applyParameters = async (modelParameters: any, setApplyingParameters: any, setShowMonitoringCard: any, setParameterEffect: any) => {
  setApplyingParameters(true);
  
  try {
    // 模拟参数应用过程
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 模拟参数效果
    const effect = {
      accuracyChange: 1.2,
      driftDetectionChange: 0,
      speedChange: -0.5,
      parameterImpact: '参数调整完成，模型性能得到优化',
      parameterSuggestion: '建议观察一段时间，确保模型性能稳定'
    };
    
    setParameterEffect(effect);
    setShowMonitoringCard(true);
    message.success('参数应用成功');
  } catch (error) {
    console.error('参数应用失败:', error);
    message.error('参数应用失败，请重试');
  } finally {
    setApplyingParameters(false);
  }
};

export const resetParameters = (originalParameters: any, setModelParameters: any) => {
  setModelParameters(originalParameters);
  message.success('参数已恢复默认值');
};

export const getParameterName = (parameter: string): string => {
  const parameterNames: Record<string, string> = {
    learningRate: '学习率 (β)',
    confidence: '置信度 (δ)',
    driftThreshold: '漂移阈值 (τ)',
    windowSize: '窗口大小 (π)',
    maxEnsembleSize: '最大集成大小',
    minEnsembleSize: '最小集成大小'
  };
  return parameterNames[parameter] || parameter;
};

export const getParameterImpact = (parameter: string, value: number): string => {
  // 根据参数类型和值返回影响描述
  switch (parameter) {
    case 'learningRate':
      return value > 0.9 ? '学习率较高，模型学习速度快但可能过拟合' : '学习率较低，模型学习速度慢但更稳定';
    case 'confidence':
      return value > 0.3 ? '置信度较高，模型决策保守' : '置信度较低，模型决策激进';
    case 'driftThreshold':
      return value > 0.1 ? '漂移阈值较高，检测保守' : '漂移阈值较低，检测敏感';
    case 'windowSize':
      return value > 150 ? '窗口大小较大，考虑更多历史数据' : '窗口大小较小，对新数据反应快';
    case 'maxEnsembleSize':
      return value > 10 ? '集成大小较大，模型性能好但计算开销大' : '集成大小较小，计算速度快但性能可能降低';
    case 'minEnsembleSize':
      return value > 3 ? '最小集成大小较大，稳定性好但启动慢' : '最小集成大小较小，启动快但稳定性可能降低';
    default:
      return '参数调整可能影响模型性能';
  }
};