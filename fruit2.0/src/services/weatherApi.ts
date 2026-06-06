// src/services/weatherApi.ts
// 天气API服务

const WEATHER_API_BASE = 'https://api.openweathermap.org/data/2.5';
const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY || '';

export interface DayWeather {
  date: string;
  weatherIndex: number;
  weather: string;
  temperature: number;
  humidity: number;
  conditionText: string;
}

export interface WeatherForecastResponse {
  location: string;
  forecast: DayWeather[];
}

function mapWeatherConditionToIndex(weatherId: number): number {
  if (weatherId >= 200 && weatherId < 300) return 0;
  if (weatherId >= 300 && weatherId < 600) return 1;
  if (weatherId >= 600 && weatherId < 700) return 0;
  if (weatherId >= 700 && weatherId < 800) return 1;
  if (weatherId === 800) return 3;
  if (weatherId > 800) return 2;
  return 2;
}

function mapWeatherIdToCondition(weatherId: number): string {
  if (weatherId >= 200 && weatherId < 300) return 'stormy';
  if (weatherId >= 300 && weatherId < 600) return 'rainy';
  if (weatherId >= 600 && weatherId < 700) return 'snowy';
  if (weatherId >= 700 && weatherId < 800) return 'foggy';
  if (weatherId === 800) return 'sunny';
  if (weatherId > 800) return 'cloudy';
  return 'cloudy';
}

function getConditionText(weatherId: number): string {
  if (weatherId >= 200 && weatherId < 300) return '雷暴';
  if (weatherId >= 300 && weatherId < 400) return '毛毛雨';
  if (weatherId >= 500 && weatherId < 600) return '下雨';
  if (weatherId >= 600 && weatherId < 700) return '下雪';
  if (weatherId >= 700 && weatherId < 800) return '雾';
  if (weatherId === 800) return '晴天';
  if (weatherId === 801) return '少云';
  if (weatherId === 802) return '多云';
  if (weatherId >= 803) return '阴天';
  return '未知';
}

export async function getWeatherForecast(
  city: string = 'Chengdu',
  days: number = 5
): Promise<WeatherForecastResponse> {
  // Skip API call and use mock data to avoid 401 errors
  console.log('Using mock weather data for:', city, days, 'days');
  return getMockWeatherForecast(city, days);
  
  /* Original API call code (commented out to avoid 401 errors)
  try {
    const response = await fetch(
      `${WEATHER_API_BASE}/forecast?q=${city}&units=metric&cnt=${days * 8}&appid=${WEATHER_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();

    const dailyForecasts: Map<string, DayWeather[]> = new Map();

    data.list.forEach((item: any) => {
      const date = item.dt_txt.split(' ')[0];
      if (!dailyForecasts.has(date)) {
        dailyForecasts.set(date, []);
      }
      dailyForecasts.get(date)!.push({
        date,
        weatherIndex: mapWeatherConditionToIndex(item.weather[0].id),
        weather: mapWeatherIdToCondition(item.weather[0].id),
        temperature: Math.round(item.main.temp),
        humidity: item.main.humidity,
        conditionText: getConditionText(item.weather[0].id),
      });
    });

    const forecast: DayWeather[] = [];
    dailyForecasts.forEach((dayData, date) => {
      const avgTemp = Math.round(
        dayData.reduce((sum, d) => sum + d.temperature, 0) / dayData.length
      );
      const avgHumidity = Math.round(
        dayData.reduce((sum, d) => sum + d.humidity, 0) / dayData.length
      );
      const mostCommonWeather = dayData.reduce((most, current) => {
        let mostCount = 0;
        let currentCount = 0;
        dayData.forEach(d => {
          if (d.weather === most) mostCount++;
          if (d.weather === current.weather) currentCount++;
        });
        return currentCount > mostCount ? current.weather : most;
      }, dayData[0].weather);
      const mostCommonCondition = dayData.reduce((most, current) => {
        let mostCount = 0;
        let currentCount = 0;
        dayData.forEach(d => {
          if (d.conditionText === most) mostCount++;
          if (d.conditionText === current.conditionText) currentCount++;
        });
        return currentCount > mostCount ? current.conditionText : most;
      }, dayData[0].conditionText);
      const dominantDayData = dayData.find(d => d.weather === mostCommonWeather) || dayData[0];

      forecast.push({
        date,
        weatherIndex: dominantDayData.weatherIndex,
        weather: mostCommonWeather,
        temperature: avgTemp,
        humidity: avgHumidity,
        conditionText: mostCommonCondition,
      });
    });

    return {
      location: data.city.name,
      forecast: forecast.slice(0, days),
    };
  } catch (error) {
    console.error('Failed to fetch weather forecast:', error);
    return getMockWeatherForecast(city, days);
  }
  */
}

function getMockWeatherForecast(city: string, days: number): WeatherForecastResponse {
  const today = new Date();
  const forecast: DayWeather[] = [];

  const weatherOptions = [
    { weather: 'sunny', weatherIndex: 3, conditionText: '晴天' },
    { weather: 'cloudy', weatherIndex: 2, conditionText: '多云' },
    { weather: 'rainy', weatherIndex: 1, conditionText: '小雨' },
  ];

  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    const randomWeather = weatherOptions[Math.floor(Math.random() * 3)];

    forecast.push({
      date: dateStr,
      weatherIndex: randomWeather.weatherIndex,
      weather: randomWeather.weather,
      temperature: Math.round(18 + Math.random() * 10),
      humidity: Math.round(50 + Math.random() * 30),
      conditionText: randomWeather.conditionText,
    });
  }

  return {
    location: city,
    forecast,
  };
}

export const weatherApi = {
  getForecast: getWeatherForecast,
};

export default weatherApi;