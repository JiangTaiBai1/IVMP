import { useState, useCallback, useRef, useEffect } from 'react';
import { createSCIWLearner, OnlineLearner, OnlineLearnResult } from '../services/sciw';

export interface AccuracyRecord {
  timestamp: number;
  accuracy: number;
  sampleCount: number;
  driftDetected: boolean;
  errorRate: number;
}

export interface PredictionRecord {
  id: string;
  timestamp: number;
  features: Record<string, any>;
  predicted: Record<string, number>;
  actual?: Record<string, number>;
  error?: Record<string, number>;
}

export interface SCIWAccuracyStats {
  currentAccuracy: number;
  averageAccuracy: number;
  totalPredictions: number;
  totalCorrect: number;
  totalErrors: number;
  driftCount: number;
  lastUpdate: number;
  accuracyTrend: 'up' | 'down' | 'stable';
  recentAccuracy: number[];
}

const MAX_HISTORY_SIZE = 100;
const ACCURACY_THRESHOLD = 0.1;

export const useSCIWAccuracy = () => {
  const [accuracyRecords, setAccuracyRecords] = useState<AccuracyRecord[]>([]);
  const [predictionHistory, setPredictionHistory] = useState<PredictionRecord[]>([]);
  const [isTracking, setIsTracking] = useState(true);
  const predictorRef = useRef<any>(null);
  const sciwLearnerRef = useRef<OnlineLearner | null>(null);

  const totalPredictionsRef = useRef(0);
  const totalCorrectRef = useRef(0);
  const driftCountRef = useRef(0);
  const lastAccuracyRef = useRef<number>(0);

  // 初始化SCIW学习器
  useEffect(() => {
    const classes = ['high', 'medium', 'low'];
    sciwLearnerRef.current = createSCIWLearner(classes);

    // 监听SCIW事件
    if (sciwLearnerRef.current) {
      sciwLearnerRef.current.on('drift_detected', (event: any) => {
        driftCountRef.current += 1;
        console.log('SCIW Drift detected:', event.data);
      });

      sciwLearnerRef.current.on('weight_updated', (event: any) => {
        console.log('SCIW Weights updated:', event.data);
      });
    }

    return () => {
      // 清理
    };
  }, []);

  const recordPrediction = useCallback((
    features: Record<string, any>,
    predicted: Record<string, number>,
    actual?: Record<string, number>
  ) => {
    const recordId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newRecord: PredictionRecord = {
      id: recordId,
      timestamp: Date.now(),
      features,
      predicted,
      actual,
    };

    let sciwResult: OnlineLearnResult | undefined;
    let driftDetected = false;

    // 使用SCIW学习器处理预测
    if (sciwLearnerRef.current) {
      const sciwFeatures = Object.entries(features).reduce((acc, [key, value]) => {
        acc[key] = typeof value === 'number' ? value : 0;
        return acc;
      }, {} as Record<string, number>);

      try {
        // 简化处理：将预测结果转换为类别
        const predictedValue = Object.values(predicted)[0] || 0;
        const predictedClass = predictedValue > 50 ? 'high' : predictedValue > 20 ? 'medium' : 'low';
        const actualClass = actual ? (Object.values(actual)[0] || 0) > 50 ? 'high' : (Object.values(actual)[0] || 0) > 20 ? 'medium' : 'low' : undefined;

        sciwResult = sciwLearnerRef.current.process(sciwFeatures, actualClass as any);
        driftDetected = sciwResult.driftDetected;

        if (driftDetected) {
          driftCountRef.current += 1;
        }
      } catch (error) {
        console.error('SCIW process error:', error);
      }
    }

    if (actual) {
      const errors: Record<string, number> = {};
      let totalError = 0;
      let count = 0;

      Object.keys(actual).forEach(key => {
        if (predicted[key] !== undefined && actual[key] !== undefined && actual[key] > 0) {
          const error = Math.abs(predicted[key] - actual[key]) / actual[key];
          errors[key] = error;
          totalError += error;
          count++;
        }
      });

      newRecord.error = errors;
      const avgError = count > 0 ? totalError / count : 0;
      const isCorrect = avgError <= ACCURACY_THRESHOLD;

      totalPredictionsRef.current += 1;
      if (isCorrect) {
        totalCorrectRef.current += 1;
      }

      const currentAccuracy = totalCorrectRef.current / totalPredictionsRef.current;
      
      // 使用SCIW的漂移检测结果或回退到简单检测
      const sciwDetected = driftDetected;
      const simpleDetected = Math.abs(currentAccuracy - lastAccuracyRef.current) > 0.05;
      const finalDriftDetected = sciwDetected || (simpleDetected && totalPredictionsRef.current > 10);

      if (finalDriftDetected) {
        driftCountRef.current += 1;
      }
      lastAccuracyRef.current = currentAccuracy;

      const accuracyRecord: AccuracyRecord = {
        timestamp: Date.now(),
        accuracy: currentAccuracy,
        sampleCount: totalPredictionsRef.current,
        driftDetected: finalDriftDetected,
        errorRate: avgError
      };

      setAccuracyRecords(prev => {
        const updated = [...prev, accuracyRecord];
        if (updated.length > MAX_HISTORY_SIZE) {
          return updated.slice(-MAX_HISTORY_SIZE);
        }
        return updated;
      });
    }

    setPredictionHistory(prev => {
      const updated = [...prev, newRecord];
      if (updated.length > MAX_HISTORY_SIZE) {
        return updated.slice(-MAX_HISTORY_SIZE);
      }
      return updated;
    });

    return recordId;
  }, []);

  const updatePredictionWithActual = useCallback((
    recordId: string,
    actual: Record<string, number>
  ) => {
    setPredictionHistory(prev => prev.map(record => {
      if (record.id === recordId) {
        const errors: Record<string, number> = {};
        let totalError = 0;
        let count = 0;

        Object.keys(actual).forEach(key => {
          if (record.predicted[key] !== undefined && actual[key] !== undefined && actual[key] > 0) {
            const error = Math.abs(record.predicted[key] - actual[key]) / actual[key];
            errors[key] = error;
            totalError += error;
            count++;
          }
        });

        const avgError = count > 0 ? totalError / count : 0;
        const isCorrect = avgError <= ACCURACY_THRESHOLD;

        totalPredictionsRef.current += 1;
        if (isCorrect) {
          totalCorrectRef.current += 1;
        }

        const currentAccuracy = totalCorrectRef.current / totalPredictionsRef.current;
        const driftDetected = Math.abs(currentAccuracy - lastAccuracyRef.current) > 0.05;

        if (driftDetected && totalPredictionsRef.current > 10) {
          driftCountRef.current += 1;
        }
        lastAccuracyRef.current = currentAccuracy;

        const accuracyRecord: AccuracyRecord = {
          timestamp: Date.now(),
          accuracy: currentAccuracy,
          sampleCount: totalPredictionsRef.current,
          driftDetected,
          errorRate: avgError
        };

        setAccuracyRecords(prevAccuracy => {
          const updated = [...prevAccuracy, accuracyRecord];
          if (updated.length > MAX_HISTORY_SIZE) {
            return updated.slice(-MAX_HISTORY_SIZE);
          }
          return updated;
        });

        return { ...record, actual, error: errors };
      }
      return record;
    }));
  }, []);

  const getAccuracyStats = useCallback((): SCIWAccuracyStats => {
    const recentRecords = accuracyRecords.slice(-10);
    const recentAccuracy = recentRecords.map(r => r.accuracy);

    let accuracyTrend: 'up' | 'down' | 'stable' = 'stable';
    if (recentAccuracy.length >= 3) {
      const recentAvg = recentAccuracy.slice(-3).reduce((a, b) => a + b, 0) / 3;
      const olderAvg = recentAccuracy.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
      const diff = recentAvg - olderAvg;
      if (diff > 0.02) accuracyTrend = 'up';
      else if (diff < -0.02) accuracyTrend = 'down';
    }

    const averageAccuracy = accuracyRecords.length > 0
      ? accuracyRecords.reduce((sum, r) => sum + r.accuracy, 0) / accuracyRecords.length
      : 0;

    return {
      currentAccuracy: lastAccuracyRef.current,
      averageAccuracy,
      totalPredictions: totalPredictionsRef.current,
      totalCorrect: totalCorrectRef.current,
      totalErrors: totalPredictionsRef.current - totalCorrectRef.current,
      driftCount: driftCountRef.current,
      lastUpdate: accuracyRecords.length > 0 ? accuracyRecords[accuracyRecords.length - 1].timestamp : Date.now(),
      accuracyTrend,
      recentAccuracy
    };
  }, [accuracyRecords]);

  const resetAccuracy = useCallback(() => {
    // 重置SCIW学习器
    if (sciwLearnerRef.current) {
      sciwLearnerRef.current.reset();
    }
    
    setAccuracyRecords([]);
    setPredictionHistory([]);
    totalPredictionsRef.current = 0;
    totalCorrectRef.current = 0;
    driftCountRef.current = 0;
    lastAccuracyRef.current = 0;
  }, []);

  const getSCIWLearner = useCallback((): OnlineLearner | null => {
    return sciwLearnerRef.current;
  }, []);

  const setPredictor = useCallback((predictor: any) => {
    predictorRef.current = predictor;
  }, []);

  const getAccuracyHistory = useCallback(() => {
    return accuracyRecords.map(r => ({
      timestamp: r.timestamp,
      accuracy: r.accuracy,
      driftDetected: r.driftDetected
    }));
  }, [accuracyRecords]);

  return {
    accuracyRecords,
    predictionHistory,
    isTracking,
    setIsTracking,
    recordPrediction,
    updatePredictionWithActual,
    getAccuracyStats,
    resetAccuracy,
    setPredictor,
    getAccuracyHistory,
    getSCIWLearner,
    predictorRef
  };
};

export default useSCIWAccuracy;