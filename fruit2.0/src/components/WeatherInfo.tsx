// src/components/WeatherInfo.tsx
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Space, Tag } from 'antd';
import { EnvironmentOutlined, ClockCircleOutlined, CloudOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';

// 设置dayjs为中文
dayjs.locale('zh-cn');

const WeatherInfo: React.FC = () => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [location, setLocation] = useState<string>('重庆市 巴南区');
  const [weather, setWeather] = useState<{
    temperature: string;
    condition: string;
    icon: string;
  }>({
    temperature: '12°C',
    condition: '晴',
    icon: '☀️',
  });

  useEffect(() => {
    // 更新时间
    const updateTime = () => {
      const now = dayjs();
      const timeStr = now.format('YYYY-MM-DD 周ddd HH:mm:ss');
      setCurrentTime(timeStr);
    };

    // 初始更新
    updateTime();
    
    // 每秒更新一次时间
    const timer = setInterval(updateTime, 1000);

    // 模拟获取天气数据
    // 实际项目中可以调用天气API
    const fetchWeather = () => {
      // 模拟天气数据
      const weatherData = [
        { temperature: '12°C', condition: '晴', icon: '☀️' },
        { temperature: '15°C', condition: '多云', icon: '⛅' },
        { temperature: '10°C', condition: '阴', icon: '☁️' },
        { temperature: '8°C', condition: '小雨', icon: '🌧️' },
      ];
      
      const randomWeather = weatherData[Math.floor(Math.random() * weatherData.length)];
      setWeather(randomWeather);
    };

    fetchWeather();
    
    // 每30分钟更新一次天气
    const weatherTimer = setInterval(fetchWeather, 30 * 60 * 1000);

    // 清理定时器
    return () => {
      clearInterval(timer);
      clearInterval(weatherTimer);
    };
  }, []);

  return (
    <Card
      style={{
        marginBottom: 24,
        borderRadius: 8,
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
      }}
      bordered={false}
    >
      <Row gutter={16} align="middle">
        <Col flex="auto">
          <Space size="middle">
            <Tag color="blue" icon={<EnvironmentOutlined />}>{location}</Tag>
            <Tag color="green" icon={<ClockCircleOutlined />}>{currentTime}</Tag>
            <Tag color="orange" icon={<CloudOutlined />}>
              {weather.icon} {weather.condition} {weather.temperature}
            </Tag>
          </Space>
        </Col>
      </Row>
    </Card>
  );
};

export default WeatherInfo;