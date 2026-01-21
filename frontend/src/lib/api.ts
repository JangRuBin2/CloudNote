import type {
  Weather,
  JournalEntry,
  TodoItem,
  Stats,
  JournalListResponse,
  TodoListResponse,
  ForecastResponse,
  CalendarResponse,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

class API {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  }

  // Weather APIs
  async getTodayWeather(): Promise<Weather> {
    return this.request<Weather>('/api/weather/today');
  }

  async getForecast(): Promise<ForecastResponse> {
    return this.request<ForecastResponse>('/api/weather/forecast');
  }

  // Journal APIs
  async getJournalEntries(page = 1): Promise<JournalListResponse> {
    return this.request<JournalListResponse>(`/api/journal?page=${page}`);
  }

  async getJournalEntry(date: string): Promise<JournalEntry> {
    return this.request<JournalEntry>(`/api/journal/${date}`);
  }

  async createJournalEntry(entry: Partial<JournalEntry>): Promise<JournalEntry> {
    return this.request<JournalEntry>('/api/journal', {
      method: 'POST',
      body: JSON.stringify(entry),
    });
  }

  async updateJournalEntry(
    id: string,
    entry: Partial<JournalEntry>
  ): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/journal/${id}`, {
      method: 'PUT',
      body: JSON.stringify(entry),
    });
  }

  async deleteJournalEntry(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/journal/${id}`, {
      method: 'DELETE',
    });
  }

  // Todo APIs
  async getTodos(date?: string): Promise<TodoListResponse> {
    const query = date ? `?date=${date}` : '';
    return this.request<TodoListResponse>(`/api/todos${query}`);
  }

  async createTodo(todo: Partial<TodoItem>): Promise<TodoItem> {
    return this.request<TodoItem>('/api/todos', {
      method: 'POST',
      body: JSON.stringify(todo),
    });
  }

  async completeTodo(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/todos/${id}/complete`, {
      method: 'POST',
    });
  }

  async deleteTodo(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/todos/${id}`, {
      method: 'DELETE',
    });
  }

  // Calendar APIs
  async getCalendar(year: number, month: number): Promise<CalendarResponse> {
    return this.request<CalendarResponse>(`/api/calendar/${year}/${month}`);
  }

  async getStats(): Promise<Stats> {
    return this.request<Stats>('/api/calendar/stats');
  }

  // Health check
  async healthCheck(): Promise<{ status: string; version: string }> {
    return this.request<{ status: string; version: string }>('/health');
  }
}

export const api = new API(API_URL);
