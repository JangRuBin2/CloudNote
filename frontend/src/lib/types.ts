export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'snowy';
export type Mood = 'happy' | 'sad' | 'calm' | 'excited' | 'angry' | 'tired';
export type Priority = 'low' | 'medium' | 'high';

export interface Weather {
  date: string;
  temperature: number;
  feels_like: number;
  humidity: number;
  condition: WeatherCondition;
  description: string;
  precipitation: number;
  wind_speed: number;
  icon: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  state: string;
  weather: Weather;
  content: string;
  mood?: Mood;
  tags?: string[];
  photos?: string[];
  created_at: string;
  updated_at: string;
  history?: string[];
}

export interface TodoItem {
  id: string;
  title: string;
  description?: string;
  date: string;
  state: string;
  weather_condition?: WeatherCondition;
  priority: Priority;
  completed: boolean;
  completed_at?: string;
  created_at: string;
}

export interface CalendarDay {
  date: string;
  weather: {
    condition: WeatherCondition;
    icon: string;
  };
  has_entry: boolean;
  todos_count: number;
  todos_completed: number;
}

export interface Stats {
  total_entries: number;
  streak_days: number;
  weather_stats: Record<WeatherCondition, number>;
  mood_stats: Record<Mood, number>;
  todos_completion_rate: number;
}

export interface JournalListResponse {
  entries: JournalEntry[];
  total: number;
  page: number;
  total_pages: number;
}

export interface TodoListResponse {
  todos: TodoItem[];
}

export interface ForecastResponse {
  forecast: Weather[];
}

export interface CalendarResponse {
  year: number;
  month: number;
  days: CalendarDay[];
}
