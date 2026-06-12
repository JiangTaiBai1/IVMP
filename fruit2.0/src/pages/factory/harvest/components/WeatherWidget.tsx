import React, { useEffect, useState } from 'react';
import { Card, Progress, Tag, Typography, Spin, Divider } from 'antd';
import { CloudOutlined, SunOutlined, ThunderboltOutlined } from '@ant-design/icons';
import './WeatherWidget.css';

const { Text, Title } = Typography;

interface WeatherData {
    temperature: number;
    humidity: number;
    condition: string;
    conditionText: string;
    location: string;
    updateTime: string;
    harvestSuitability: number;
    reason: string;
}

const WeatherWidget: React.FC = () => {
    const [weather, setWeather] = useState<WeatherData>({
        temperature: 24,
        humidity: 65,
        condition: 'sunny',
        conditionText: '晴朗',
        location: '成都',
        updateTime: new Date().toLocaleString('zh-CN'),
        harvestSuitability: 85,
        reason: '天气晴朗，温度适宜，湿度适中，非常适合采摘作业',
    });
    const [loading, setLoading] = useState(true);

    // Fetch real weather data from OpenWeatherMap with Chinese language
    const fetchWeatherData = async () => {
        try {
            setLoading(true);
            // Use OpenWeatherMap API with Chinese language
            // Replace with your actual API key
            const apiKey = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_OPENWEATHER_API_KEY) || '';
            const city = 'Chengdu';
            if (!apiKey) {
                console.warn('WeatherWidget: VITE_OPENWEATHER_API_KEY not set, using fallback data');
                setLoading(false);
                return;
            }
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=zh_cn&appid=${apiKey}`
            );

            if (response.ok) {
                const data = await response.json();
                const currentTemp = Math.round(data.main.temp);
                const currentHumidity = data.main.humidity;
                const conditionText = data.weather[0].description;

                // Map weather condition to our internal format
                let condition = 'sunny';
                const weatherId = data.weather[0].id;

                if (weatherId >= 200 && weatherId < 300) {
                    condition = 'stormy';
                } else if (weatherId >= 300 && weatherId < 600) {
                    condition = 'rainy';
                } else if (weatherId >= 600 && weatherId < 700) {
                    condition = 'snowy';
                } else if (weatherId >= 700 && weatherId < 800) {
                    condition = 'foggy';
                } else if (weatherId === 800) {
                    condition = 'sunny';
                } else if (weatherId > 800) {
                    condition = 'cloudy';
                }

                // Calculate harvest suitability based on real data
                let suitability = 85;
                let reason = '天气适宜，适合采摘作业';

                if (currentTemp > 30) {
                    suitability -= 15;
                    reason = '温度较高，建议在早晨或傍晚进行采摘';
                } else if (currentTemp < 10) {
                    suitability -= 20;
                    reason = '温度较低，可能影响采摘效率';
                }

                if (currentHumidity > 80) {
                    suitability -= 10;
                    reason = '湿度较高，可能影响水果品质';
                } else if (currentHumidity < 30) {
                    suitability -= 5;
                    reason = '湿度较低，注意补充水分';
                }

                if (condition === 'rainy' || condition === 'stormy') {
                    suitability -= 25;
                    reason = '有雨，不建议进行采摘作业';
                } else if (condition === 'snowy') {
                    suitability -= 30;
                    reason = '有雪，不建议进行采摘作业';
                }

                // Format update time
                const updateTime = new Date().toLocaleString('zh-CN', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    weekday: 'long'
                });

                setWeather({
                    temperature: currentTemp,
                    humidity: currentHumidity,
                    condition,
                    conditionText,
                    location: '成都',
                    updateTime,
                    harvestSuitability: Math.max(0, suitability),
                    reason,
                });
            } else {
                // Fallback to mock data if API fails
                console.error('Failed to fetch weather data');
            }
        } catch (error) {
            console.error('Error fetching weather data:', error);
            // Fallback to mock data on error
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWeatherData();
        // Update weather every 15 minutes
        const interval = setInterval(fetchWeatherData, 15 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const getWeatherIcon = (condition: string) => {
        switch (condition) {
            case 'sunny':
                return <SunOutlined style={{ color: '#faad14', fontSize: 24 }} />;
            case 'cloudy':
                return <CloudOutlined style={{ color: '#8c8c8c', fontSize: 24 }} />;
            case 'rainy':
                return <CloudOutlined style={{ color: '#1890ff', fontSize: 24 }} />;
            case 'stormy':
                return <ThunderboltOutlined style={{ color: '#722ed1', fontSize: 24 }} />;
            case 'snowy':
                return <CloudOutlined style={{ color: '#e6f7ff', fontSize: 24 }} />;
            case 'foggy':
                return <CloudOutlined style={{ color: '#bfbfbf', fontSize: 24 }} />;
            default:
                return <SunOutlined style={{ color: '#faad14', fontSize: 24 }} />;
        }
    };

    const getSuitabilityColor = (score: number) => {
        if (score >= 80) return '#52c41a';
        if (score >= 60) return '#faad14';
        if (score >= 40) return '#fa8c16';
        return '#f5222d';
    };

    const getSuitabilityText = (score: number) => {
        if (score >= 80) return '非常适宜';
        if (score >= 60) return '适宜';
        if (score >= 40) return '一般';
        return '不适宜';
    };

    return (
        <Card className="weather-widget" hoverable>
            {loading ? (
                <div style={{ textAlign: 'center', padding: '30px 0' }}>
                    <Spin size="small" />
                    <Text style={{ display: 'block', marginTop: 8 }}>获取天气数据中...</Text>
                </div>
            ) : (
                <>
                    {/* Weather Header with Location and Time */}
                    <div className="weather-location-time">
                        <Text style={{ marginRight: '16px' }}>📍 {weather.location}</Text>
                        <Text style={{ marginRight: '16px' }}>📅 {weather.updateTime}</Text>
                        <Text>☁️ {weather.conditionText}</Text>
                    </div>

                    <div className="weather-header" style={{ marginTop: '16px' }}>
                        <div className="weather-icon">
                            {getWeatherIcon(weather.condition)}
                        </div>
                        <div className="weather-info">
                            <Text strong style={{ fontSize: '24px' }}>{weather.temperature}°C</Text>
                            <Text style={{ fontSize: '14px', color: '#666' }}>湿度 {weather.humidity}%</Text>
                        </div>
                    </div>

                    <Divider orientation="left" style={{ margin: '16px 0' }}>
                        <Text style={{ fontSize: '14px' }}>今日采摘适宜度</Text>
                    </Divider>

                    <div className="suitability-section">
                        <div className="suitability-header">
                            <Progress
                                type="line"
                                percent={weather.harvestSuitability}
                                size="small"
                                strokeColor={getSuitabilityColor(weather.harvestSuitability)}
                                showInfo={false}
                            />
                            <Tag color={getSuitabilityColor(weather.harvestSuitability)}>
                                {getSuitabilityText(weather.harvestSuitability)}
                            </Tag>
                        </div>
                        <Text style={{ fontSize: '12px', color: '#666', marginTop: 8, display: 'block' }}>
                            {weather.reason}
                        </Text>
                    </div>
                </>
            )}
        </Card>
    );
};

export default WeatherWidget;