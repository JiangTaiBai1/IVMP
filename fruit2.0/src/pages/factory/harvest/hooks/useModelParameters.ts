import { useState, useEffect } from 'react';
import { simulateParameterEffect, applyParameters as applyModelParameters, resetParameters as resetModelParameters } from '../utils/model';

interface ModelParameters {
  learningRate: number;
  confidence: number;
  driftThreshold: number;
  windowSize: number;
  maxEnsembleSize: number;
  minEnsembleSize: number;
}

interface ParameterEffect {
  accuracyChange: number;
  driftDetectionChange: number;
  speedChange: number;
  parameterImpact: string;
  parameterSuggestion: string;
}

export const useModelParameters = () => {
  const [modelParameters, setModelParameters] = useState<ModelParameters>({
    learningRate: 0.9,
    confidence: 0.1,
    driftThreshold: 0.05,
    windowSize: 100,
    maxEnsembleSize: 10,
    minEnsembleSize: 3
  });

  const originalParameters: ModelParameters = {
    learningRate: 0.9,
    confidence: 0.1,
    driftThreshold: 0.05,
    windowSize: 100,
    maxEnsembleSize: 10,
    minEnsembleSize: 3
  };

  const [applyingParameters, setApplyingParameters] = useState(false);
  const [showMonitoringCard, setShowMonitoringCard] = useState(false);
  const [parameterEffect, setParameterEffect] = useState<ParameterEffect>({
    accuracyChange: 0,
    driftDetectionChange: 0,
    speedChange: 0,
    parameterImpact: '',
    parameterSuggestion: ''
  });

  // 处理参数变化
  const handleParameterChange = (parameter: keyof ModelParameters, value: number) => {
    setModelParameters(prev => ({
      ...prev,
      [parameter]: value
    }));
  };

  // 处理参数调整完成
  const handleParameterAfterChange = (parameter: keyof ModelParameters, value: number) => {
    const effect = simulateParameterEffect(parameter, value, originalParameters);
    setParameterEffect(effect);
  };

  // 应用参数
  const applyParameters = async () => {
    await applyModelParameters(modelParameters, setApplyingParameters, setShowMonitoringCard, setParameterEffect);
  };

  // 重置参数
  const resetParameters = () => {
    resetModelParameters(originalParameters, setModelParameters);
  };

  return {
    modelParameters,
    originalParameters,
    applyingParameters,
    showMonitoringCard,
    parameterEffect,
    setShowMonitoringCard,
    handleParameterChange,
    handleParameterAfterChange,
    applyParameters,
    resetParameters
  };
};