import { useState, useCallback } from 'react';
import { HoefdingTree, SCIWEnsemble, ResourcePredictor } from '../models/prediction';

interface UseModelParamsReturn {
  showLearningCenter: boolean;
  showMonitoringCard: boolean;
  hasVisitedLearningCenter: boolean;
  learningCenterStartTime: number | null;
  canCloseLearningCenter: boolean;
  resourcePredictor: ResourcePredictor | null;
  setShowLearningCenter: (show: boolean) => void;
  setShowMonitoringCard: (show: boolean) => void;
  setHasVisitedLearningCenter: (visited: boolean) => void;
  setLearningCenterStartTime: (time: number | null) => void;
  setCanCloseLearningCenter: (canClose: boolean) => void;
  initializeResourcePredictor: () => void;
}

export const useModelParams = (): UseModelParamsReturn => {
  const [showLearningCenter, setShowLearningCenter] = useState(false);
  const [showMonitoringCard, setShowMonitoringCard] = useState(false);
  const [hasVisitedLearningCenter, setHasVisitedLearningCenter] = useState(false);
  const [learningCenterStartTime, setLearningCenterStartTime] = useState<number | null>(null);
  const [canCloseLearningCenter, setCanCloseLearningCenter] = useState(false);
  const [resourcePredictor, setResourcePredictor] = useState<ResourcePredictor | null>(null);

  const initializeResourcePredictor = useCallback(() => {
    const predictor = new ResourcePredictor();
    setResourcePredictor(predictor);
  }, []);

  return {
    showLearningCenter,
    showMonitoringCard,
    hasVisitedLearningCenter,
    learningCenterStartTime,
    canCloseLearningCenter,
    resourcePredictor,
    setShowLearningCenter,
    setShowMonitoringCard,
    setHasVisitedLearningCenter,
    setLearningCenterStartTime,
    setCanCloseLearningCenter,
    initializeResourcePredictor
  };
};