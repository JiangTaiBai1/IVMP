import {
  ClockCircleOutlined,
  CloudOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { Card, Space, Typography, message } from 'antd';
import React, { useEffect, useState } from 'react';

const { Text } = Typography;

interface WeatherInfo {
  temperature?: number;
  weather?: string;
  city?: string;
}

const GlobalHeader: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [weatherInfo, setWeatherInfo] = useState<WeatherInfo>({});
  const [loading, setLoading] = useState(true);

  // 更新时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 获取真实天气数据
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true);

        // OpenWeatherMap API Key（从环境变量读取，需在 .env 中配置 VITE_WEATHER_API_KEY）
        const API_KEY = import.meta.env.VITE_WEATHER_API_KEY || '';

        // 1. 先获取地理位置
        const position = await new Promise<GeolocationPosition>(
          (resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 5000,
              maximumAge: 0,
            });
          },
        );

        const { latitude, longitude } = position.coords;
        console.log('获取到真实经纬度:', latitude, longitude);

        // 2. 调用 OpenWeatherMap API with Chinese language
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&lang=zh_cn&appid=${API_KEY}`,
        );

        if (!response.ok) {
          throw new Error('天气API请求失败');
        }

        const data = await response.json();
        console.log('天气数据:', data);

        setWeatherInfo({
          temperature: Math.round(data.main.temp),
          weather: data.weather[0].description, // 中文天气描述
          city: data.name, // 城市名称
        });
      } catch (error) {
        console.error('获取天气失败:', error);
        message.warning('无法获取位置信息，使用默认数据');
        // 失败时使用默认数据
        setWeatherInfo({
          temperature: 25,
          weather: '晴',
          city: '本地',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, []);

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekday = weekdays[date.getDay()];
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${weekday} ${hours}:${minutes}:${seconds}`;
  };

  return (
    <Card
      size="small"
      style={{
        marginBottom: 16,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        border: 'none',
      }}
      bodyStyle={{ padding: '12px 24px' }}
    >
      <Space
        split={<Text style={{ color: 'rgba(255,255,255,0.5)' }}>|</Text>}
        size="large"
        wrap
      >
        <Space>
          <EnvironmentOutlined style={{ color: '#fff' }} />
          <Text style={{ color: '#fff' }}>
            {weatherInfo.city || '获取中...'}
          </Text>
        </Space>

        <Space>
          <ClockCircleOutlined style={{ color: '#fff' }} />
          <Text style={{ color: '#fff' }}>{formatDate(currentTime)}</Text>
        </Space>

        <Space>
          <CloudOutlined style={{ color: '#fff' }} />
          <Text style={{ color: '#fff' }}>
            {loading
              ? '加载中...'
              : `${weatherInfo.weather || '晴'} ${
                  weatherInfo.temperature || 30
                }°C`}
          </Text>
        </Space>
      </Space>
    </Card>
  );
};

export default GlobalHeader;
