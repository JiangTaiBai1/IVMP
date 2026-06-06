import { Modal, message } from 'antd';
import dayjs from 'dayjs';
import { runReversePrediction } from '@/services/harvesting/reversePrediction';
import { DayWeather } from '@/services/weatherApi';

export interface PredictionResult {
  resources: {
    workers: number;
    drones: number;
    trucks: number;
    boxes: number;
    packers: number;
    shippers: number;
  };
  cost: {
    totalCost: number;
    laborCost: number;
    energyCost: number;
    materialCost: number;
  };
  weight: string;
  time: {
    days: number;
    hours: number;
  };
  fruitQuantity?: {
    large: number;
    mid: number;
    small: number;
  };
  environment?: {
    terrain: string;
    weather: string;
  };
  warning?: string;
  scenarioResult?: {
    workerAlert?: boolean;
    maxWorkers?: number;
  };
}

export const getBackendData = async () => {
  try {
    const response = await fetch('/api/harvesting/sciw-data');
    return await response.json();
  } catch (error) {
    console.warn('后端SCIW参数获取失败，使用默认数据');
    return { data: {} };
  }
};

export const runPrediction = async (predictionParams: any, backendResponse: any) => {
  try {
    const result = await runReversePrediction(predictionParams, backendResponse);
    return result;
  } catch (error) {
    console.error('预测失败:', error);
    message.error('预测失败，请重试');
    throw error;
  }
};

export interface PredictionParams {
  targetQuantity?: number;
  budget?: number;
  dateRange?: any[];
  fruitVarieties?: string;
  largeFruit?: number;
  mediumFruit?: number;
  smallFruit?: number;
  scenario?: string;
  days?: number;
  startDate?: string;
  weatherIndex?: number;
  weatherData?: DayWeather[];
  salaryConfigs?: any[];
  backendData?: any;
}

export const buildPredictionParams = (
  values: any,
  backendResponse: any,
  salaryConfigs: any[],
  weatherIndex: number,
  weatherData: DayWeather[],
  days: number,
  startDate: string
) => {
  const safeWeatherData = Array.isArray(weatherData) ? weatherData : [];
  const weatherMap = {
    0: 'rainy',
    1: 'cloudy',
    2: 'cloudy',
    3: 'sunny'
  };
  const weather = weatherMap[weatherIndex] || 'cloudy';
  
  return {
    ...values,
    days,
    startDate,
    weatherIndex,
    weather,
    weatherData: safeWeatherData,
    salaryConfigs,
    backendData: backendResponse
  };
};

export const showDayDifferenceModal = (
  userSpecifiedDays: number,
  forwardAvgDays: number,
  onOk: () => void,
  onCancel: () => void
) => {
  Modal.confirm({
    title: '天数差异提示',
    content: '天数差异提示内容',
    okText: `使用系统推荐天数 (${Math.round(forwardAvgDays)}天)`,
    cancelText: `使用我指定的天数 (${userSpecifiedDays}天)`,
    onOk,
    onCancel
  });
};
