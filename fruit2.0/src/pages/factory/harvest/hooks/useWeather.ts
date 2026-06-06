import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import { getWeatherForecast } from '@/services/weatherApi';
import { DayWeather } from '@/services/weatherApi';

const generateMockWeatherData = (startDate: Date, days: number): DayWeather[] => {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const weatherTypes = ['sunny', 'cloudy', 'rainy'];
    const weatherType = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
    const temp = Math.floor(Math.random() * 15) + 15;

    return {
      date: date.toISOString().split('T')[0],
      weather: weatherType,
      temperature: temp,
      weatherIndex: weatherType === 'sunny' ? 3 : weatherType === 'cloudy' ? 2 : 1,
      conditionText: weatherType === 'sunny' ? '晴' : weatherType === 'cloudy' ? '多云' : '雨'
    };
  });
};

export const useWeather = () => {
  const [weatherForecast, setWeatherForecast] = useState<DayWeather[]>([]);
  const [loadingWeather, setLoadingWeather] = useState(false);

  const fetchWeatherDataByDateRange = useCallback(async (startDate: string, endDate: string) => {
    setLoadingWeather(true);
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

      const result = await getWeatherForecast('Chengdu', days);
      const filteredForecast = result.forecast.filter((day: DayWeather) => {
        const dayDate = new Date(day.date);
        return dayDate >= start && dayDate <= end;
      });

      if (filteredForecast.length === 0) {
        const mockWeatherData = generateMockWeatherData(start, days);
        setWeatherForecast(mockWeatherData);
      } else {
        setWeatherForecast(filteredForecast);
      }
    } catch (error) {
      console.warn('获取天气预报失败，使用模拟数据:', error);
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      const mockWeatherData = generateMockWeatherData(start, days);
      setWeatherForecast(mockWeatherData);
    } finally {
      setLoadingWeather(false);
    }
  }, []);

  const fetchWeatherData = useCallback(async (days: number = 5) => {
    setLoadingWeather(true);
    try {
      const result = await getWeatherForecast('Chengdu', days);
      setWeatherForecast(result.forecast);
    } catch (error) {
      console.warn('获取天气预报失败，使用模拟数据:', error);
      const start = new Date();
      const mockWeatherData = generateMockWeatherData(start, days);
      setWeatherForecast(mockWeatherData);
    } finally {
      setLoadingWeather(false);
    }
  }, []);

  useEffect(() => {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 7);
    fetchWeatherDataByDateRange(start.toISOString().split('T')[0], end.toISOString().split('T')[0]);
  }, []);

  return {
    weatherForecast,
    loadingWeather,
    fetchWeatherData,
    fetchWeatherDataByDateRange
  };
};