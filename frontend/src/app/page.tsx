import WeatherCard from '@/components/WeatherCard';
import TodoList from '@/components/TodoList';
import QuickJournal from '@/components/QuickJournal';
import StatCard from '@/components/StatCard';
import { api } from '@/lib/api';
import type { Weather, TodoItem, Stats } from '@/lib/types';

// Fallback data when API fails
const fallbackWeather: Weather = {
  date: new Date().toISOString().split('T')[0],
  temperature: 15.5,
  feels_like: 13.2,
  humidity: 65,
  condition: 'cloudy',
  description: '날씨 정보를 불러오는 중...',
  precipitation: 20,
  wind_speed: 5.2,
  icon: 'cloudy',
};

const fallbackStats: Stats = {
  total_entries: 0,
  streak_days: 0,
  weather_stats: { sunny: 0, cloudy: 0, rainy: 0, snowy: 0 },
  mood_stats: { happy: 0, calm: 0, sad: 0, excited: 0, angry: 0, tired: 0 },
  todos_completion_rate: 0,
};

export default async function Home() {
  let weather: Weather = fallbackWeather;
  let todos: TodoItem[] = [];
  let stats: Stats = fallbackStats;

  try {
    weather = await api.getTodayWeather();
  } catch (error) {
    console.error('Failed to fetch weather:', error);
  }

  try {
    const todosResponse = await api.getTodos(weather.date);
    todos = todosResponse.todos;
  } catch (error) {
    console.error('Failed to fetch todos:', error);
  }

  try {
    stats = await api.getStats();
  } catch (error) {
    console.error('Failed to fetch stats:', error);
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">날씨 다이어리</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 오늘 날씨 */}
        <div className="lg:col-span-1">
          <WeatherCard weather={weather} />
        </div>

        {/* 오늘의 할 일 */}
        <div className="lg:col-span-2">
          <TodoList todos={todos} date={weather.date} />
        </div>
      </div>

      {/* 빠른 일기 작성 */}
      <div className="mt-8">
        <QuickJournal weather={weather} />
      </div>

      {/* 통계 */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="작성 일수" value={stats.total_entries} icon="📝" />
        <StatCard label="연속 기록" value={`${stats.streak_days}일`} icon="🔥" />
        <StatCard
          label="할일 완료율"
          value={`${stats.todos_completion_rate}%`}
          icon="✅"
        />
        <StatCard label="맑은 날" value={stats.weather_stats.sunny} icon="☀️" />
      </div>
    </main>
  );
}
