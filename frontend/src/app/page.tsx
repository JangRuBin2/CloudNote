import WeatherCard from '@/components/WeatherCard';
import TodoList from '@/components/TodoList';
import QuickJournal from '@/components/QuickJournal';
import StatCard from '@/components/StatCard';
import type { Weather, TodoItem, Stats } from '@/lib/types';

// Mock data for initial development
const mockWeather: Weather = {
  date: '2026-01-21',
  temperature: 15.5,
  feels_like: 13.2,
  humidity: 65,
  condition: 'cloudy',
  description: '구름 많음',
  precipitation: 20,
  wind_speed: 5.2,
  icon: 'cloudy',
};

const mockTodos: TodoItem[] = [
  {
    id: '1',
    title: '우산 챙기기',
    date: '2026-01-21',
    state: 'ACTIVE',
    weather_condition: 'rainy',
    priority: 'high',
    completed: false,
    created_at: '2026-01-21T08:00:00Z',
  },
  {
    id: '2',
    title: '운동하기',
    date: '2026-01-21',
    state: 'ACTIVE',
    priority: 'medium',
    completed: true,
    created_at: '2026-01-21T08:00:00Z',
  },
  {
    id: '3',
    title: '책 읽기',
    date: '2026-01-21',
    state: 'ACTIVE',
    priority: 'low',
    completed: false,
    created_at: '2026-01-21T08:00:00Z',
  },
];

const mockStats: Stats = {
  total_entries: 28,
  streak_days: 15,
  weather_stats: {
    sunny: 10,
    cloudy: 8,
    rainy: 5,
    snowy: 2,
  },
  mood_stats: {
    happy: 12,
    calm: 8,
    sad: 3,
    excited: 5,
    angry: 0,
    tired: 0,
  },
  todos_completion_rate: 85.5,
};

export default async function Home() {
  // TODO: Replace with actual API calls when backend is ready
  // const weather = await api.getTodayWeather();
  // const { todos } = await api.getTodos(weather.date);
  // const stats = await api.getStats();

  const weather = mockWeather;
  const todos = mockTodos;
  const stats = mockStats;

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
