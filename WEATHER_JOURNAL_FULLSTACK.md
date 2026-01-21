# Weather Journal - 풀스택 프로젝트 가이드

> Rulang 백엔드 + Next.js 프론트엔드로 구현하는 날씨 기반 다이어리 서비스

## 📋 프로젝트 개요

### 기술 스택
- **백엔드**: Rulang (상태 머신 기반 API 서버)
- **프론트엔드**: Next.js 15 + TypeScript + Tailwind CSS
- **데이터베이스**: PostgreSQL (프로덕션) / 인메모리 DB (개발)
- **배포**: Docker + Vercel (프론트) / Railway (백엔드)

### 아키텍처
```
┌─────────────────┐         ┌─────────────────┐
│   Next.js App   │ ──HTTP──│  Rulang API     │
│   (Frontend)    │         │  (Backend)      │
│   Port 3000     │         │  Port 8080      │
└─────────────────┘         └─────────────────┘
                                     │
                                     ▼
                            ┌─────────────────┐
                            │   PostgreSQL    │
                            │   (Database)    │
                            └─────────────────┘
```

---

## 🏗️ 프로젝트 구조

### 모노레포 구조 (추천)
```
weather-journal/
├── backend/                    # Rulang API 서버
│   ├── src/
│   │   ├── main.ru            # 서버 엔트리포인트
│   │   ├── states/
│   │   │   ├── weather_alert.ru
│   │   │   ├── journal_entry.ru
│   │   │   └── todo_item.ru
│   │   ├── api/
│   │   │   ├── weather.ru
│   │   │   ├── journal.ru
│   │   │   ├── todos.ru
│   │   │   └── calendar.ru
│   │   ├── middleware/
│   │   │   ├── auth.ru
│   │   │   ├── logger.ru
│   │   │   └── cors.ru
│   │   └── utils/
│   │       └── weather_client.ru
│   ├── tests/
│   ├── package.json
│   ├── .env.example
│   └── README.md
│
├── frontend/                   # Next.js 앱
│   ├── src/
│   │   ├── app/               # App Router
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx       # 홈 (대시보드)
│   │   │   ├── journal/
│   │   │   │   ├── page.tsx   # 다이어리 목록
│   │   │   │   └── [date]/
│   │   │   │       └── page.tsx  # 날짜별 엔트리
│   │   │   ├── todos/
│   │   │   │   └── page.tsx
│   │   │   ├── calendar/
│   │   │   │   └── page.tsx
│   │   │   └── api/           # API Routes (프록시)
│   │   │       └── [...path]/route.ts
│   │   ├── components/
│   │   │   ├── WeatherCard.tsx
│   │   │   ├── JournalEditor.tsx
│   │   │   ├── TodoList.tsx
│   │   │   ├── Calendar.tsx
│   │   │   └── ui/            # Shadcn/ui components
│   │   ├── lib/
│   │   │   ├── api.ts         # API 클라이언트
│   │   │   ├── types.ts       # TypeScript 타입
│   │   │   └── utils.ts
│   │   └── styles/
│   │       └── globals.css
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── next.config.ts
│   └── .env.local.example
│
├── docker-compose.yml          # 로컬 개발 환경
├── .gitignore
└── README.md
```

### 별도 레포 구조 (선택사항)
```
weather-journal-backend/        # Rulang API (별도 레포)
weather-journal-frontend/       # Next.js (별도 레포)
```

---

## 🚀 프로젝트 초기 설정

### 1. 모노레포 생성
```bash
# 루트 디렉토리 생성
mkdir weather-journal
cd weather-journal

# Git 초기화
git init
git branch -M main

# README 생성
cat > README.md << 'EOF'
# Weather Journal

날씨 기반 스마트 다이어리 서비스

## Tech Stack
- Backend: Rulang
- Frontend: Next.js 15 + TypeScript
- Database: PostgreSQL

## Getting Started
See [backend/README.md](./backend/README.md) and [frontend/README.md](./frontend/README.md)
EOF
```

### 2. 백엔드 설정 (Rulang)
```bash
# 백엔드 디렉토리 생성
mkdir -p backend/src/{states,api,middleware,utils}
cd backend

# package.json 생성
npm init -y

# package.json 수정
cat > package.json << 'EOF'
{
  "name": "weather-journal-backend",
  "version": "0.1.0",
  "description": "Rulang API server for Weather Journal",
  "scripts": {
    "start": "node ../../rulang/dist/index.js src/main.ru",
    "dev": "nodemon --exec 'npm start' --watch src --ext ru",
    "test": "node ../../rulang/dist/index.js tests/test_states.ru"
  },
  "dependencies": {
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
EOF

# 환경 변수 예제
cat > .env.example << 'EOF'
# Server
PORT=8080

# OpenWeatherMap API
OPENWEATHER_API_KEY=your_api_key_here
WEATHER_CITY=Seoul

# Database (optional, 인메모리 DB가 기본)
DB_TYPE=memory
# DB_TYPE=postgres
# DATABASE_URL=postgresql://user:password@localhost:5432/weather_journal

# CORS
ALLOWED_ORIGINS=http://localhost:3000

# Auth (optional)
JWT_SECRET=your_secret_key_here
EOF

# .gitignore
cat > .gitignore << 'EOF'
node_modules/
.env
*.log
EOF

npm install
```

### 3. 프론트엔드 설정 (Next.js)
```bash
# 루트로 돌아가기
cd ..

# Next.js 앱 생성 (TypeScript, Tailwind, App Router)
npx create-next-app@latest frontend \
  --typescript \
  --tailwind \
  --app \
  --no-src-dir \
  --import-alias "@/*"

# 또는 수동 설정
cd frontend

# 추가 패키지 설치
npm install axios swr date-fns lucide-react
npm install -D @types/node

# 환경 변수 설정
cat > .env.local.example << 'EOF'
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8080
EOF

cp .env.local.example .env.local
```

### 4. Docker Compose 설정 (선택사항)
```bash
# 루트 디렉토리에서
cd ..

cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      - PORT=8080
      - OPENWEATHER_API_KEY=${OPENWEATHER_API_KEY}
      - ALLOWED_ORIGINS=http://localhost:3000
    volumes:
      - ./backend/src:/app/src
    depends_on:
      - postgres

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8080
    volumes:
      - ./frontend/src:/app/src
    depends_on:
      - backend

  postgres:
    image: postgres:16-alpine
    environment:
      - POSTGRES_DB=weather_journal
      - POSTGRES_USER=admin
      - POSTGRES_PASSWORD=password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
EOF
```

---

## 🔧 백엔드 구현 (Rulang)

### 1. 메인 서버 파일
```ru
// backend/src/main.ru

// ============ 미들웨어 임포트 ============

middleware logger {
    print("[" + req.method + "] " + req.path)
    next()
}

middleware cors {
    res.header("Access-Control-Allow-Origin", "http://localhost:3000")
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization")

    if (req.method == "OPTIONS") {
        res.status(204).text("")
        return
    }

    next()
}

// ============ 전역 미들웨어 ============

use cors
use logger

// ============ 상태 머신 정의 ============

state WeatherAlert {
    IDLE
    WEATHER_FETCHED
    ANALYZING
    ALERT_TRIGGERED
    NOTIFICATION_SENT
    ACKNOWLEDGED
}

transition WeatherAlert {
    IDLE -> WEATHER_FETCHED when weather.fetched
    WEATHER_FETCHED -> ANALYZING when analysis.start
    ANALYZING -> ALERT_TRIGGERED when condition.met
    ANALYZING -> IDLE when condition.not_met
    ALERT_TRIGGERED -> NOTIFICATION_SENT when notification.send
    NOTIFICATION_SENT -> ACKNOWLEDGED when user.acknowledge
    ACKNOWLEDGED -> IDLE when alert.complete
}

state JournalEntry {
    DRAFT
    WEATHER_ADDED
    CONTENT_ADDED
    PUBLISHED
    ARCHIVED
}

transition JournalEntry {
    DRAFT -> WEATHER_ADDED when weather.attach
    WEATHER_ADDED -> CONTENT_ADDED when content.add
    CONTENT_ADDED -> PUBLISHED when entry.publish
    PUBLISHED -> ARCHIVED when entry.archive
    PUBLISHED -> CONTENT_ADDED when entry.edit
}

state TodoItem {
    CREATED
    SCHEDULED
    WEATHER_CHECKED
    ACTIVE
    REMINDED
    IN_PROGRESS
    COMPLETED
    CANCELLED
}

transition TodoItem {
    CREATED -> SCHEDULED when schedule.set
    SCHEDULED -> WEATHER_CHECKED when weather.check
    WEATHER_CHECKED -> ACTIVE when weather.match
    ACTIVE -> IN_PROGRESS when todo.start
    IN_PROGRESS -> COMPLETED when todo.complete
    IN_PROGRESS -> CANCELLED when todo.cancel
}

// ============ 날씨 API ============

endpoint GET "/api/weather/today" {
    // Mock data (실제로는 OpenWeatherMap API 호출)
    let weather = {
        date: "2026-01-21",
        temperature: 15.5,
        feels_like: 13.2,
        humidity: 65,
        condition: "cloudy",
        description: "구름 많음",
        precipitation: 20,
        wind_speed: 5.2,
        icon: "☁️"
    }

    res.json(weather)
}

endpoint GET "/api/weather/forecast" {
    let forecast = [
        {
            date: "2026-01-22",
            temperature: 12.0,
            condition: "rainy",
            precipitation: 80,
            icon: "🌧️"
        },
        {
            date: "2026-01-23",
            temperature: 10.5,
            condition: "cloudy",
            precipitation: 30,
            icon: "☁️"
        }
    ]

    res.json({ forecast: forecast })
}

// ============ 다이어리 API ============

endpoint GET "/api/journal" {
    let page = req.query.page
    if (page == null) {
        page = "1"
    }

    let entries = db.find("journal", {})

    res.json({
        entries: entries,
        total: entries.length,
        page: page,
        total_pages: 1
    })
}

endpoint GET "/api/journal/:date" {
    let date = req.params.date
    let entry = db.findOne("journal", { date: date })

    if (entry == null) {
        res.status(404).json({ error: "Entry not found" })
    } else {
        res.json(entry)
    }
}

endpoint POST "/api/journal" {
    validate req.body {
        date: string
        content: string
        mood: optional string
        tags: optional array
    }

    // 상태 머신 사용
    let entryState = JournalEntry.new()
    entryState.apply("weather.attach")
    entryState.apply("content.add")
    entryState.apply("entry.publish")

    // 날씨 정보 가져오기 (실제로는 DB에서)
    let weather = {
        temperature: 15.5,
        condition: "cloudy",
        icon: "☁️"
    }

    let newEntry = {
        date: req.body.date,
        state: entryState.state,
        weather: weather,
        content: req.body.content,
        mood: req.body.mood,
        tags: req.body.tags,
        history: entryState.history
    }

    let saved = db.insert("journal", newEntry)

    res.status(201).json(saved)
}

endpoint PUT "/api/journal/:id" {
    validate req.body {
        content: optional string
        mood: optional string
        tags: optional array
    }

    let id = req.params.id
    let updated = db.update("journal", { id: id }, req.body)

    if (updated == 0) {
        res.status(404).json({ error: "Entry not found" })
    } else {
        res.json({ success: true, updated: updated })
    }
}

endpoint DELETE "/api/journal/:id" {
    let id = req.params.id
    let deleted = db.delete("journal", { id: id })

    if (deleted == 0) {
        res.status(404).json({ error: "Entry not found" })
    } else {
        res.json({ success: true })
    }
}

// ============ 할 일 API ============

endpoint GET "/api/todos" {
    let date = req.query.date
    let query = {}

    if (date != null) {
        query = { date: date }
    }

    let todos = db.find("todos", query)
    res.json({ todos: todos })
}

endpoint POST "/api/todos" {
    validate req.body {
        title: string
        date: string
        weather_condition: optional string
        priority: optional string
    }

    let todoState = TodoItem.new()
    todoState.apply("schedule.set")

    let newTodo = {
        title: req.body.title,
        date: req.body.date,
        state: todoState.state,
        weather_condition: req.body.weather_condition,
        priority: req.body.priority,
        completed: false
    }

    let saved = db.insert("todos", newTodo)
    res.status(201).json(saved)
}

endpoint POST "/api/todos/:id/complete" {
    let id = req.params.id
    let todo = db.findOne("todos", { id: id })

    if (todo == null) {
        res.status(404).json({ error: "Todo not found" })
        return
    }

    db.update("todos", { id: id }, {
        state: "COMPLETED",
        completed: true
    })

    res.json({ success: true })
}

// ============ 캘린더 API ============

endpoint GET "/api/calendar/:year/:month" {
    let year = req.params.year
    let month = req.params.month

    // Mock calendar data
    let days = [
        {
            date: "2026-01-21",
            weather: { condition: "cloudy", icon: "☁️" },
            has_entry: true,
            todos_count: 3,
            todos_completed: 2
        }
    ]

    res.json({
        year: year,
        month: month,
        days: days
    })
}

endpoint GET "/api/calendar/stats" {
    let stats = {
        total_entries: 28,
        streak_days: 15,
        weather_stats: {
            sunny: 10,
            cloudy: 8,
            rainy: 5,
            snowy: 2
        },
        mood_stats: {
            happy: 12,
            calm: 8,
            sad: 3,
            excited: 5
        },
        todos_completion_rate: 85.5
    }

    res.json(stats)
}

// ============ Health Check ============

endpoint GET "/health" {
    res.json({
        status: "healthy",
        version: "0.1.0",
        timestamp: 1234567890
    })
}

// ============ 서버 시작 ============

server 8080

print("╔════════════════════════════════════════╗")
print("║   Weather Journal API Server          ║")
print("║   Powered by Rulang                    ║")
print("╚════════════════════════════════════════╝")
print("")
print("Server running on http://localhost:8080")
print("")
print("API Endpoints:")
print("  GET  /health")
print("  GET  /api/weather/today")
print("  GET  /api/weather/forecast")
print("  GET  /api/journal")
print("  GET  /api/journal/:date")
print("  POST /api/journal")
print("  PUT  /api/journal/:id")
print("  DELETE /api/journal/:id")
print("  GET  /api/todos")
print("  POST /api/todos")
print("  POST /api/todos/:id/complete")
print("  GET  /api/calendar/:year/:month")
print("  GET  /api/calendar/stats")
print("")
```

---

## 💻 프론트엔드 구현 (Next.js)

### 1. API 클라이언트
```typescript
// frontend/src/lib/api.ts

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export interface Weather {
  date: string;
  temperature: number;
  feels_like: number;
  humidity: number;
  condition: string;
  description: string;
  precipitation: number;
  wind_speed: number;
  icon: string;
}

export interface JournalEntry {
  id?: string;
  date: string;
  state: string;
  weather: Weather;
  content: string;
  mood?: string;
  tags?: string[];
  photos?: string[];
  history?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface TodoItem {
  id?: string;
  title: string;
  date: string;
  state: string;
  weather_condition?: string;
  priority?: 'low' | 'medium' | 'high';
  completed: boolean;
}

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

  async getForecast(): Promise<{ forecast: Weather[] }> {
    return this.request('/api/weather/forecast');
  }

  // Journal APIs
  async getJournalEntries(page = 1): Promise<{
    entries: JournalEntry[];
    total: number;
    page: number;
    total_pages: number;
  }> {
    return this.request(`/api/journal?page=${page}`);
  }

  async getJournalEntry(date: string): Promise<JournalEntry> {
    return this.request(`/api/journal/${date}`);
  }

  async createJournalEntry(entry: Partial<JournalEntry>): Promise<JournalEntry> {
    return this.request('/api/journal', {
      method: 'POST',
      body: JSON.stringify(entry),
    });
  }

  async updateJournalEntry(id: string, entry: Partial<JournalEntry>): Promise<any> {
    return this.request(`/api/journal/${id}`, {
      method: 'PUT',
      body: JSON.stringify(entry),
    });
  }

  async deleteJournalEntry(id: string): Promise<any> {
    return this.request(`/api/journal/${id}`, {
      method: 'DELETE',
    });
  }

  // Todo APIs
  async getTodos(date?: string): Promise<{ todos: TodoItem[] }> {
    const query = date ? `?date=${date}` : '';
    return this.request(`/api/todos${query}`);
  }

  async createTodo(todo: Partial<TodoItem>): Promise<TodoItem> {
    return this.request('/api/todos', {
      method: 'POST',
      body: JSON.stringify(todo),
    });
  }

  async completeTodo(id: string): Promise<any> {
    return this.request(`/api/todos/${id}/complete`, {
      method: 'POST',
    });
  }

  // Calendar APIs
  async getCalendar(year: number, month: number): Promise<any> {
    return this.request(`/api/calendar/${year}/${month}`);
  }

  async getStats(): Promise<any> {
    return this.request('/api/calendar/stats');
  }
}

export const api = new API(API_URL);
```

### 2. TypeScript 타입 정의
```typescript
// frontend/src/lib/types.ts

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
```

### 3. 홈페이지 (대시보드)
```typescript
// frontend/src/app/page.tsx

import { api } from '@/lib/api';
import WeatherCard from '@/components/WeatherCard';
import TodoList from '@/components/TodoList';
import QuickJournal from '@/components/QuickJournal';

export default async function Home() {
  const weather = await api.getTodayWeather();
  const { todos } = await api.getTodos(weather.date);
  const stats = await api.getStats();

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">날씨 다이어리</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 오늘 날씨 */}
        <div className="md:col-span-1">
          <WeatherCard weather={weather} />
        </div>

        {/* 오늘의 할 일 */}
        <div className="md:col-span-2">
          <TodoList todos={todos} date={weather.date} />
        </div>
      </div>

      {/* 빠른 일기 작성 */}
      <div className="mt-8">
        <QuickJournal weather={weather} />
      </div>

      {/* 통계 */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="작성 일수" value={stats.total_entries} />
        <StatCard label="연속 기록" value={`${stats.streak_days}일`} />
        <StatCard label="할일 완료율" value={`${stats.todos_completion_rate}%`} />
        <StatCard label="이번 달 맑은 날" value={stats.weather_stats.sunny} />
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}
```

### 4. 날씨 카드 컴포넌트
```typescript
// frontend/src/components/WeatherCard.tsx

import { Weather } from '@/lib/types';

interface WeatherCardProps {
  weather: Weather;
}

export default function WeatherCard({ weather }: WeatherCardProps) {
  return (
    <div className="bg-gradient-to-br from-blue-400 to-blue-600 text-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-80">오늘</p>
          <p className="text-3xl font-bold">{weather.temperature}°C</p>
          <p className="text-sm opacity-80">체감 {weather.feels_like}°C</p>
        </div>
        <div className="text-6xl">{weather.icon}</div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/20">
        <p className="text-lg">{weather.description}</p>
        <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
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
```

### 5. 할 일 리스트 컴포넌트
```typescript
// frontend/src/components/TodoList.tsx

'use client';

import { useState } from 'react';
import { TodoItem } from '@/lib/types';
import { api } from '@/lib/api';
import { Check, Circle } from 'lucide-react';

interface TodoListProps {
  todos: TodoItem[];
  date: string;
}

export default function TodoList({ todos: initialTodos, date }: TodoListProps) {
  const [todos, setTodos] = useState(initialTodos);
  const [newTodo, setNewTodo] = useState('');

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    const todo = await api.createTodo({
      title: newTodo,
      date,
      priority: 'medium',
      completed: false,
    });

    setTodos([...todos, todo]);
    setNewTodo('');
  };

  const handleToggleTodo = async (id: string) => {
    await api.completeTodo(id);
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: true, state: 'COMPLETED' } : todo
      )
    );
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4">오늘의 할 일</h2>

      <form onSubmit={handleAddTodo} className="mb-4">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="새 할 일 추가..."
          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </form>

      <ul className="space-y-2">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition"
          >
            <button
              onClick={() => handleToggleTodo(todo.id)}
              className="text-gray-400 hover:text-blue-500"
            >
              {todo.completed ? (
                <Check className="w-5 h-5 text-green-500" />
              ) : (
                <Circle className="w-5 h-5" />
              )}
            </button>
            <span
              className={`flex-1 ${
                todo.completed ? 'line-through text-gray-400' : ''
              }`}
            >
              {todo.title}
            </span>
            {todo.weather_condition && (
              <span className="text-sm text-gray-500">
                {getWeatherIcon(todo.weather_condition)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function getWeatherIcon(condition: string): string {
  const icons: Record<string, string> = {
    sunny: '☀️',
    cloudy: '☁️',
    rainy: '🌧️',
    snowy: '❄️',
  };
  return icons[condition] || '🌤️';
}
```

### 6. 다이어리 페이지
```typescript
// frontend/src/app/journal/page.tsx

import { api } from '@/lib/api';
import Link from 'next/link';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

export default async function JournalPage() {
  const { entries } = await api.getJournalEntries();

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">다이어리</h1>
        <Link
          href="/journal/new"
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
        >
          새 글 작성
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {entries.map((entry) => (
          <Link
            key={entry.id}
            href={`/journal/${entry.date}`}
            className="bg-white rounded-lg shadow hover:shadow-lg transition p-6"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-lg font-semibold">
                  {format(new Date(entry.date), 'M월 d일 (E)', { locale: ko })}
                </p>
                <p className="text-sm text-gray-500">{entry.date}</p>
              </div>
              <span className="text-3xl">{entry.weather.icon}</span>
            </div>

            <p className="text-gray-700 line-clamp-3">{entry.content}</p>

            {entry.mood && (
              <div className="mt-3">
                <span className="text-2xl">{getMoodIcon(entry.mood)}</span>
              </div>
            )}

            {entry.tags && entry.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {entry.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>
    </main>
  );
}

function getMoodIcon(mood: string): string {
  const icons: Record<string, string> = {
    happy: '😊',
    sad: '😢',
    calm: '😌',
    excited: '🤩',
    angry: '😠',
    tired: '😴',
  };
  return icons[mood] || '😐';
}
```

---

## 🎨 Tailwind CSS 설정

```typescript
// frontend/tailwind.config.ts

import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        weather: {
          sunny: '#FFD700',
          cloudy: '#B0C4DE',
          rainy: '#4682B4',
          snowy: '#F0F8FF',
        },
      },
    },
  },
  plugins: [],
};

export default config;
```

---

## 🚀 개발 워크플로우

### 로컬 개발
```bash
# 터미널 1: 백엔드 실행
cd backend
npm run dev

# 터미널 2: 프론트엔드 실행
cd frontend
npm run dev

# 브라우저에서 http://localhost:3000 접속
```

### Docker Compose로 실행
```bash
# 전체 스택 실행
docker-compose up

# 백그라운드 실행
docker-compose up -d

# 로그 확인
docker-compose logs -f

# 중지
docker-compose down
```

---

## 📦 배포

### 백엔드 (Railway/Render)
```bash
# Dockerfile 생성 (backend/Dockerfile)
FROM node:20-alpine

WORKDIR /app

# Rulang 복사 (빌드된 버전)
COPY --from=rulang /app/dist /rulang/dist

COPY package*.json ./
RUN npm install

COPY src ./src

EXPOSE 8080

CMD ["node", "/rulang/dist/index.js", "src/main.ru"]
```

### 프론트엔드 (Vercel)
```bash
# Vercel 배포
cd frontend
npx vercel

# 환경 변수 설정
# NEXT_PUBLIC_API_URL=https://your-backend.railway.app
```

---

## 📝 개발 체크리스트

### Phase 1: 초기 설정 (1주)
- [ ] 모노레포 생성
- [ ] 백엔드 Rulang 프로젝트 설정
- [ ] 프론트엔드 Next.js 프로젝트 설정
- [ ] CORS 설정
- [ ] API 클라이언트 구현

### Phase 2: 핵심 기능 (2-3주)
- [ ] 날씨 API 연동
- [ ] 다이어리 CRUD
- [ ] 할 일 관리
- [ ] 상태 머신 통합

### Phase 3: UI/UX (2주)
- [ ] 대시보드 페이지
- [ ] 다이어리 목록/상세 페이지
- [ ] 캘린더 페이지
- [ ] 반응형 디자인

### Phase 4: 배포 (1주)
- [ ] 백엔드 배포
- [ ] 프론트엔드 배포
- [ ] 도메인 연결
- [ ] 모니터링 설정

---

**프로젝트 시작일**: 2026-01-21
**목표 완료일**: 2026-03-21

Happy coding! 🚀
