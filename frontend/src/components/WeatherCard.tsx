'use client';

import type { Weather } from '@/lib/types';
import { getWeatherIcon, getWeatherGradient } from '@/lib/utils';

interface WeatherCardProps {
  weather: Weather;
}

export default function WeatherCard({ weather }: WeatherCardProps) {
  return (
    <div
      className={`bg-gradient-to-br ${getWeatherGradient(weather.condition)} text-white rounded-2xl shadow-lg p-6`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-80">오늘</p>
          <p className="text-4xl font-bold">{weather.temperature}°C</p>
          <p className="text-sm opacity-80">체감 {weather.feels_like}°C</p>
        </div>
        <div className="text-6xl">{getWeatherIcon(weather.condition)}</div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/20">
        <p className="text-lg">{weather.description}</p>
        <div className="grid grid-cols-3 gap-2 mt-3 text-sm">
          <div>
            <p className="opacity-80">습도</p>
            <p className="font-semibold">{weather.humidity}%</p>
          </div>
          <div>
            <p className="opacity-80">강수확률</p>
            <p className="font-semibold">{weather.precipitation}%</p>
          </div>
          <div>
            <p className="opacity-80">풍속</p>
            <p className="font-semibold">{weather.wind_speed} m/s</p>
          </div>
        </div>
      </div>
    </div>
  );
}
