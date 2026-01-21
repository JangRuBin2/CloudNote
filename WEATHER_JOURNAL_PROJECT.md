# Weather Journal - 날씨 기반 다이어리 서비스

> Rulang으로 구현하는 날씨 연동 스마트 다이어리 프로젝트

## 📋 프로젝트 개요

### 서비스 컨셉
날씨 정보와 연동된 스마트 다이어리. 날씨에 따라 할 일을 추천하고, 과거 같은 날씨였던 날의 기록을 보여주며, 날씨 변화에 따른 알림을 제공합니다.

### 핵심 가치
- ☁️ **자동 날씨 기록**: 매일 날씨를 자동으로 저장하여 추억과 함께 보관
- 🔔 **스마트 알림**: 날씨 변화에 따른 맞춤 알림 (비 예보 → 우산 챙기기)
- 📖 **과거 회상**: "1년 전 같은 날씨였던 날" 자동 추천
- ✅ **날씨 기반 할 일**: 날씨 조건에 따라 자동으로 활성화되는 Todo

---

## 🏗️ 프로젝트 구조

### 새 레포지토리 생성
```bash
# 새 프로젝트 디렉토리 생성
mkdir weather-journal
cd weather-journal

# Git 초기화
git init
git branch -M main

# package.json 생성 (Rulang 의존성 추가)
npm init -y
```

### 디렉토리 구조
```
weather-journal/
├── src/
│   ├── main.ru                 # 메인 서버 엔트리포인트
│   ├── states/
│   │   ├── weather_alert.ru    # 날씨 알림 상태 머신
│   │   ├── journal_entry.ru    # 다이어리 엔트리 상태 머신
│   │   └── todo_item.ru        # 할 일 상태 머신
│   ├── api/
│   │   ├── weather.ru          # 날씨 관련 엔드포인트
│   │   ├── journal.ru          # 다이어리 엔드포인트
│   │   ├── todos.ru            # 할 일 엔드포인트
│   │   └── calendar.ru         # 캘린더 엔드포인트
│   ├── middleware/
│   │   ├── auth.ru             # 인증 미들웨어
│   │   ├── logger.ru           # 로깅 미들웨어
│   │   └── weather_sync.ru     # 날씨 자동 동기화 미들웨어
│   └── utils/
│       ├── weather_client.ru   # OpenWeatherMap API 클라이언트
│       └── helpers.ru          # 유틸리티 함수
├── public/
│   ├── index.html              # 프론트엔드 (간단한 SPA)
│   ├── styles.css
│   └── app.js
├── tests/
│   └── test_states.ru          # 상태 머신 테스트
├── docs/
│   ├── API.md                  # API 문서
│   └── STATES.md               # 상태 머신 다이어그램
├── .env.example                # 환경 변수 예제
├── package.json
└── README.md
```

### package.json 설정
```json
{
  "name": "weather-journal",
  "version": "0.1.0",
  "description": "Weather-based smart diary powered by Rulang",
  "scripts": {
    "start": "node ../rulang/dist/index.js src/main.ru",
    "dev": "nodemon --exec 'npm start' --watch src",
    "test": "node ../rulang/dist/index.js tests/test_states.ru"
  },
  "dependencies": {
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

---

## 🎯 상태 머신 설계 (Rulang 핵심)

### 1. WeatherAlert 상태 머신
```ru
// src/states/weather_alert.ru

state WeatherAlert {
    IDLE
    WEATHER_FETCHED
    ANALYZING
    ALERT_TRIGGERED
    NOTIFICATION_SENT
    ACKNOWLEDGED
    DISMISSED
}

transition WeatherAlert {
    IDLE -> WEATHER_FETCHED when weather.fetched
    WEATHER_FETCHED -> ANALYZING when analysis.start
    ANALYZING -> ALERT_TRIGGERED when condition.met
    ANALYZING -> IDLE when condition.not_met
    ALERT_TRIGGERED -> NOTIFICATION_SENT when notification.send
    NOTIFICATION_SENT -> ACKNOWLEDGED when user.acknowledge
    NOTIFICATION_SENT -> DISMISSED when user.dismiss
    ACKNOWLEDGED -> IDLE when alert.complete
    DISMISSED -> IDLE when alert.complete
}
```

**상태 설명**:
- `IDLE`: 대기 중 (정기 체크 대기)
- `WEATHER_FETCHED`: 날씨 API에서 데이터 수신 완료
- `ANALYZING`: 알림 조건 분석 중 (온도, 강수량 등)
- `ALERT_TRIGGERED`: 알림 조건 충족 (예: 강수확률 70% 이상)
- `NOTIFICATION_SENT`: 사용자에게 알림 발송 완료
- `ACKNOWLEDGED`: 사용자가 알림 확인
- `DISMISSED`: 사용자가 알림 무시

**비즈니스 로직**:
- 매시간 날씨 체크 (cron job)
- 강수확률 50% 이상 → 비 알림
- 온도 5도 이하 → 추위 알림
- 온도 30도 이상 → 폭염 알림

### 2. JournalEntry 상태 머신
```ru
// src/states/journal_entry.ru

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
    // 롤백 기능
    PUBLISHED -> CONTENT_ADDED when entry.edit
    CONTENT_ADDED -> WEATHER_ADDED when weather.refresh
}
```

**상태 설명**:
- `DRAFT`: 새 엔트리 생성 (빈 상태)
- `WEATHER_ADDED`: 오늘 날씨 정보 자동 첨부
- `CONTENT_ADDED`: 사용자가 일기 내용 작성
- `PUBLISHED`: 작성 완료 및 저장
- `ARCHIVED`: 오래된 엔트리 보관 (30일 이후)

**비즈니스 로직**:
- 엔트리 생성 시 자동으로 날씨 정보 첨부
- 하루에 하나의 엔트리만 작성 가능
- 과거 날짜 엔트리도 작성 가능 (해당 날짜의 과거 날씨 조회)

### 3. TodoItem 상태 머신
```ru
// src/states/todo_item.ru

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
    WEATHER_CHECKED -> SCHEDULED when weather.not_match
    ACTIVE -> REMINDED when reminder.send
    ACTIVE -> IN_PROGRESS when todo.start
    REMINDED -> IN_PROGRESS when todo.start
    IN_PROGRESS -> COMPLETED when todo.complete
    IN_PROGRESS -> CANCELLED when todo.cancel
    SCHEDULED -> CANCELLED when todo.cancel
    ACTIVE -> CANCELLED when todo.cancel
}
```

**상태 설명**:
- `CREATED`: 할 일 생성
- `SCHEDULED`: 날짜/시간 지정
- `WEATHER_CHECKED`: 해당 날짜 날씨 확인 완료
- `ACTIVE`: 날씨 조건 충족으로 활성화
- `REMINDED`: 사용자에게 리마인더 발송
- `IN_PROGRESS`: 사용자가 진행 중으로 표시
- `COMPLETED`: 완료
- `CANCELLED`: 취소

**비즈니스 로직**:
- 날씨 조건부 Todo: "비 오면 우산 챙기기" → 비 예보 시만 ACTIVE
- 일반 Todo: 날씨 체크 없이 바로 ACTIVE
- 알림 시간 설정: 오전 8시, 점심 12시 등

---

## 🌐 API 엔드포인트 설계

### 날씨 API (`/api/weather`)

#### GET /api/weather/today
오늘 날씨 조회
```json
Response:
{
  "date": "2026-01-21",
  "temperature": 15.5,
  "feels_like": 13.2,
  "humidity": 65,
  "condition": "cloudy",
  "description": "구름 많음",
  "precipitation": 20,
  "wind_speed": 5.2,
  "icon": "☁️"
}
```

#### GET /api/weather/forecast
7일 날씨 예보
```json
Response:
{
  "forecast": [
    {
      "date": "2026-01-22",
      "temperature": 12.0,
      "condition": "rainy",
      "precipitation": 80,
      "icon": "🌧️"
    },
    ...
  ]
}
```

#### GET /api/weather/history/:date
과거 날씨 조회 (DB에 저장된 데이터)
```json
Response:
{
  "date": "2025-01-21",
  "temperature": 8.5,
  "condition": "sunny",
  "icon": "☀️"
}
```

#### POST /api/weather/alerts
새 날씨 알림 설정
```json
Request:
{
  "condition": "rainy",
  "threshold": {
    "precipitation": 50
  },
  "message": "비 예보! 우산 챙기세요"
}

Response:
{
  "id": "alert_123",
  "state": "IDLE",
  "created_at": "2026-01-21T10:00:00Z"
}
```

#### GET /api/weather/alerts
활성 알림 목록
```json
Response:
{
  "alerts": [
    {
      "id": "alert_123",
      "state": "NOTIFICATION_SENT",
      "condition": "rainy",
      "message": "비 예보! 우산 챙기세요",
      "triggered_at": "2026-01-21T18:00:00Z"
    }
  ]
}
```

#### POST /api/weather/alerts/:id/acknowledge
알림 확인
```json
Response:
{
  "id": "alert_123",
  "state": "ACKNOWLEDGED",
  "acknowledged_at": "2026-01-21T18:30:00Z"
}
```

### 다이어리 API (`/api/journal`)

#### GET /api/journal
모든 엔트리 조회 (페이징)
```json
Query params: ?page=1&limit=10&sort=date_desc

Response:
{
  "entries": [
    {
      "id": "entry_123",
      "date": "2026-01-21",
      "state": "PUBLISHED",
      "weather": {
        "temperature": 15.5,
        "condition": "cloudy",
        "icon": "☁️"
      },
      "content": "오늘은 날씨가 좋았다...",
      "mood": "happy",
      "photos": ["url1", "url2"],
      "tags": ["운동", "친구"],
      "created_at": "2026-01-21T09:00:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "total_pages": 5
}
```

#### GET /api/journal/:date
특정 날짜 엔트리 조회
```json
Response:
{
  "id": "entry_123",
  "date": "2026-01-21",
  "state": "PUBLISHED",
  "weather": {...},
  "content": "...",
  "mood": "happy",
  "photos": [],
  "tags": ["운동"],
  "history": ["DRAFT", "WEATHER_ADDED", "CONTENT_ADDED", "PUBLISHED"]
}
```

#### POST /api/journal
새 엔트리 작성
```json
Request:
{
  "date": "2026-01-21",
  "content": "오늘은...",
  "mood": "happy",
  "tags": ["운동"]
}

Response:
{
  "id": "entry_124",
  "state": "PUBLISHED",
  "weather": {...},  // 자동 첨부
  "created_at": "2026-01-21T10:00:00Z"
}
```

#### PUT /api/journal/:id
엔트리 수정
```json
Request:
{
  "content": "수정된 내용...",
  "mood": "calm",
  "tags": ["독서"]
}

Response:
{
  "id": "entry_123",
  "state": "PUBLISHED",
  "updated_at": "2026-01-21T11:00:00Z"
}
```

#### DELETE /api/journal/:id
엔트리 삭제
```json
Response:
{
  "success": true,
  "message": "Entry deleted"
}
```

#### POST /api/journal/:id/publish
엔트리 발행 (DRAFT → PUBLISHED)
```json
Response:
{
  "id": "entry_123",
  "state": "PUBLISHED",
  "published_at": "2026-01-21T10:00:00Z"
}
```

#### GET /api/journal/memories
과거 추억 조회
```json
Query params: ?type=same_date  // 작년 오늘
               ?type=same_weather  // 같은 날씨

Response:
{
  "memories": [
    {
      "entry": {...},
      "year_ago": 1,
      "reason": "작년 오늘의 기록"
    }
  ]
}
```

### 할 일 API (`/api/todos`)

#### GET /api/todos
할 일 목록 조회
```json
Query params: ?date=2026-01-21&status=active

Response:
{
  "todos": [
    {
      "id": "todo_456",
      "title": "우산 챙기기",
      "date": "2026-01-22",
      "state": "ACTIVE",
      "weather_condition": "rainy",
      "priority": "high",
      "completed": false
    }
  ]
}
```

#### POST /api/todos
할 일 생성
```json
Request:
{
  "title": "우산 챙기기",
  "date": "2026-01-22",
  "weather_condition": "rainy",  // optional
  "priority": "high"
}

Response:
{
  "id": "todo_457",
  "state": "CREATED",
  "created_at": "2026-01-21T10:00:00Z"
}
```

#### POST /api/todos/:id/complete
할 일 완료
```json
Response:
{
  "id": "todo_456",
  "state": "COMPLETED",
  "completed_at": "2026-01-22T09:00:00Z"
}
```

#### POST /api/todos/:id/start
할 일 시작
```json
Response:
{
  "id": "todo_456",
  "state": "IN_PROGRESS",
  "started_at": "2026-01-22T08:30:00Z"
}
```

### 캘린더 API (`/api/calendar`)

#### GET /api/calendar/:year/:month
월간 캘린더 뷰
```json
Response:
{
  "year": 2026,
  "month": 1,
  "days": [
    {
      "date": "2026-01-21",
      "weather": {
        "condition": "cloudy",
        "icon": "☁️"
      },
      "has_entry": true,
      "todos_count": 3,
      "todos_completed": 2
    },
    ...
  ]
}
```

#### GET /api/calendar/stats
통계 조회
```json
Query params: ?year=2026&month=1

Response:
{
  "total_entries": 28,
  "streak_days": 15,  // 연속 작성 일수
  "weather_stats": {
    "sunny": 10,
    "cloudy": 8,
    "rainy": 5,
    "snowy": 2
  },
  "mood_stats": {
    "happy": 12,
    "calm": 8,
    "sad": 3,
    "excited": 5
  },
  "todos_completion_rate": 85.5
}
```

---

## 📝 데이터 모델

### WeatherData
```javascript
{
  date: "2026-01-21",
  temperature: 15.5,        // 섭씨
  feels_like: 13.2,         // 체감 온도
  humidity: 65,             // 습도 %
  condition: "cloudy",      // sunny, rainy, snowy, cloudy
  description: "구름 많음",
  precipitation: 20,        // 강수 확률 %
  wind_speed: 5.2,          // m/s
  icon: "☁️",
  fetched_at: "2026-01-21T08:00:00Z"
}
```

### WeatherAlert
```javascript
{
  id: "alert_123",
  state: "NOTIFICATION_SENT",
  condition: "rainy",
  threshold: {
    precipitation: 50,      // 강수확률 50% 이상
    temperature_min: null,
    temperature_max: null
  },
  message: "내일 비 예보! 우산 챙기세요",
  triggered_at: "2026-01-21T18:00:00Z",
  acknowledged_at: null,
  history: ["IDLE", "WEATHER_FETCHED", "ANALYZING", "ALERT_TRIGGERED", "NOTIFICATION_SENT"]
}
```

### JournalEntry
```javascript
{
  id: "entry_123",
  date: "2026-01-21",
  state: "PUBLISHED",
  weather: {
    // WeatherData 참조
  },
  content: "오늘은 날씨가 좋아서 친구들과 산책을 다녀왔다...",
  mood: "happy",            // happy, sad, calm, excited, angry, tired
  photos: [
    "https://example.com/photo1.jpg",
    "https://example.com/photo2.jpg"
  ],
  tags: ["운동", "친구", "산책"],
  created_at: "2026-01-21T09:00:00Z",
  updated_at: "2026-01-21T10:30:00Z",
  history: ["DRAFT", "WEATHER_ADDED", "CONTENT_ADDED", "PUBLISHED"]
}
```

### TodoItem
```javascript
{
  id: "todo_456",
  title: "우산 챙기기",
  description: "내일 비 예보",
  date: "2026-01-22",
  state: "ACTIVE",
  weather_condition: "rainy",  // 이 날씨일 때만 활성화 (optional)
  priority: "high",             // low, medium, high
  reminder_time: "08:00",
  completed: false,
  completed_at: null,
  created_at: "2026-01-21T10:00:00Z",
  history: ["CREATED", "SCHEDULED", "WEATHER_CHECKED", "ACTIVE"]
}
```

### User (추후 확장)
```javascript
{
  id: "user_789",
  email: "user@example.com",
  name: "홍길동",
  timezone: "Asia/Seoul",
  preferences: {
    weather_alerts: true,
    reminder_time: "08:00",
    language: "ko"
  },
  created_at: "2026-01-01T00:00:00Z"
}
```

---

## 🔧 외부 API 연동

### OpenWeatherMap API
- **API Key**: 무료 플랜 (1,000 calls/day)
- **엔드포인트**: `https://api.openweathermap.org/data/2.5`

#### 현재 날씨
```bash
GET /weather?q=Seoul&appid={API_KEY}&units=metric&lang=kr
```

#### 5일 예보 (3시간 간격)
```bash
GET /forecast?q=Seoul&appid={API_KEY}&units=metric&lang=kr
```

#### 과거 날씨 (유료)
```bash
GET /onecall/timemachine?lat={lat}&lon={lon}&dt={timestamp}&appid={API_KEY}
```

### 날씨 아이콘 매핑
```javascript
const WEATHER_ICONS = {
  'clear': '☀️',
  'clouds': '☁️',
  'rain': '🌧️',
  'drizzle': '🌦️',
  'thunderstorm': '⛈️',
  'snow': '❄️',
  'mist': '🌫️',
  'fog': '🌫️'
}
```

---

## 🚀 개발 단계

### Phase 1: 기본 인프라 (1-2주)
- [ ] 프로젝트 구조 생성
- [ ] Rulang 상태 머신 구현
  - [ ] WeatherAlert
  - [ ] JournalEntry
  - [ ] TodoItem
- [ ] 기본 API 엔드포인트
  - [ ] GET /api/weather/today
  - [ ] POST /api/journal
  - [ ] GET /api/journal/:date
- [ ] OpenWeatherMap API 연동
- [ ] 인메모리 DB로 데이터 저장

### Phase 2: 핵심 기능 (2-3주)
- [ ] 날씨 알림 시스템
  - [ ] 주기적 날씨 체크 (cron)
  - [ ] 알림 조건 설정
  - [ ] 상태 전이 로직
- [ ] 할 일 관리
  - [ ] 날씨 조건부 Todo
  - [ ] Todo 상태 관리
  - [ ] 리마인더
- [ ] 다이어리 작성/수정
  - [ ] 날씨 자동 첨부
  - [ ] 사진 업로드 (URL 저장)
  - [ ] 태그/기분 추가

### Phase 3: 캘린더 & 추억 (1-2주)
- [ ] 캘린더 뷰 API
  - [ ] 월간 데이터 조회
  - [ ] 날씨 아이콘 표시
  - [ ] Todo 완료율 표시
- [ ] 과거 회상 기능
  - [ ] "1년 전 오늘" 조회
  - [ ] "같은 날씨 날" 검색
- [ ] 통계 기능
  - [ ] 작성 일수, 연속 기록
  - [ ] 날씨/기분 분포

### Phase 4: 프론트엔드 (2-3주)
- [ ] 간단한 웹 UI
  - [ ] 오늘 날씨 대시보드
  - [ ] 다이어리 작성 폼
  - [ ] Todo 리스트
  - [ ] 캘린더 뷰
- [ ] 반응형 디자인
- [ ] API 연동

### Phase 5: 배포 & 최적화 (1주)
- [ ] 실제 DB 연동 (PostgreSQL/MongoDB)
- [ ] 환경 변수 설정
- [ ] 에러 핸들링
- [ ] 로깅
- [ ] Docker 컨테이너화
- [ ] 서버 배포

---

## 💡 Rulang 활용 팁

### 1. 상태 머신을 최대한 활용
```ru
// 상태 전이 로직을 명확하게
transition WeatherAlert {
    ANALYZING -> ALERT_TRIGGERED when condition.met
    ANALYZING -> IDLE when condition.not_met
}

// 비즈니스 로직
fn checkWeatherCondition(weather, threshold) {
    if (weather.precipitation >= threshold.precipitation) {
        alert.apply("condition.met")
    } else {
        alert.apply("condition.not_met")
    }
}
```

### 2. 미들웨어로 공통 로직 분리
```ru
// 날씨 자동 동기화 미들웨어
middleware weatherSync {
    let today = getCurrentDate()
    let weatherExists = db.findOne("weather", { date: today })

    if (weatherExists == null) {
        // 오늘 날씨가 없으면 자동으로 가져오기
        let weather = fetchWeatherFromAPI(today)
        db.insert("weather", weather)
    }

    next()
}
```

### 3. 엔드포인트에서 상태 머신 활용
```ru
endpoint POST "/api/journal" {
    validate req.body {
        date: string
        content: string
        mood: optional string
    }

    // 새 엔트리 생성 (DRAFT 상태로 시작)
    let entry = JournalEntry.new()

    // 날씨 정보 첨부
    let weather = db.findOne("weather", { date: req.body.date })
    entry.apply("weather.attach")

    // 내용 추가
    entry.apply("content.add")

    // 발행
    entry.apply("entry.publish")

    // DB 저장
    let saved = db.insert("journal", {
        date: req.body.date,
        state: entry.state,
        weather: weather,
        content: req.body.content,
        mood: req.body.mood,
        history: entry.history
    })

    res.status(201).json(saved)
}
```

### 4. 롤백 기능 활용
```ru
endpoint POST "/api/journal/:id/undo" {
    let entryData = db.findOne("journal", { id: req.params.id })

    // 상태 머신 재구성
    let entry = JournalEntry.new()
    // ... 이전 상태들 재적용 ...

    // 롤백
    let prevState = entry.rollback()

    // DB 업데이트
    db.update("journal", { id: req.params.id }, {
        state: entry.state,
        history: entry.history
    })

    res.json({ prevState: prevState, currentState: entry.state })
}
```

---

## 📖 참고 자료

### Rulang 문법
- [README.md](../README.md) - Rulang 기본 문법
- [examples/order.ru](../examples/order.ru) - 상태 머신 예제
- [examples/api_server.ru](../examples/api_server.ru) - API 서버 예제

### 외부 API
- [OpenWeatherMap API Docs](https://openweathermap.org/api)
- [Current Weather API](https://openweathermap.org/current)
- [5 Day Forecast API](https://openweathermap.org/forecast5)

### 디자인 참고
- 다이어리 앱: Day One, Grid Diary
- 날씨 앱: Carrot Weather, Weather Line

---

## 🎨 UI/UX 컨셉

### 컬러 스킴 (날씨 기반)
```css
/* 맑음 */
--sunny: #FFD700, #FFA500
/* 구름 */
--cloudy: #B0C4DE, #778899
/* 비 */
--rainy: #4682B4, #1E90FF
/* 눈 */
--snowy: #F0F8FF, #E6F2FF
```

### 주요 화면
1. **대시보드**: 오늘 날씨 + 오늘의 할 일 + 간단 메모
2. **다이어리**: 날짜별 엔트리 작성/조회, 사진 첨부
3. **캘린더**: 월간 뷰, 날씨 아이콘 표시, 작성 여부 표시
4. **통계**: 작성 일수, 날씨 분포, 기분 트렌드

---

## 🔒 보안 고려사항

### Phase 1 (프로토타입)
- API Key는 환경 변수로 관리
- 기본 인증 미들웨어 (토큰 기반)

### Phase 2 (프로덕션)
- JWT 인증
- HTTPS 필수
- Rate Limiting
- Input Validation (SQL Injection 방지)
- CORS 설정

---

## 📈 향후 확장 기능

### v0.2
- [ ] 다중 사용자 지원
- [ ] 사진 실제 업로드 (S3/Cloudinary)
- [ ] 실시간 날씨 업데이트 (WebSocket)
- [ ] 모바일 앱 (React Native)

### v0.3
- [ ] 날씨-기분 상관관계 분석 (ML)
- [ ] 친구 기능 (일기 공유)
- [ ] 챌린지 시스템 (30일 연속 작성)
- [ ] 테마 커스터마이징

### v1.0
- [ ] 음성 일기 (STT)
- [ ] AI 기반 일기 추천
- [ ] 소셜 기능 (공개 일기)
- [ ] 프리미엄 기능

---

## ✅ 첫 번째 커밋 체크리스트

```bash
# 1. 새 레포 생성
mkdir weather-journal
cd weather-journal
git init

# 2. 기본 파일 생성
npm init -y
touch .env.example
touch README.md

# 3. Rulang 설치 (로컬 개발)
# rulang 프로젝트를 상위 디렉토리에 clone 후
# package.json의 scripts 수정

# 4. 첫 번째 상태 머신 작성
mkdir -p src/states
touch src/states/weather_alert.ru

# 5. 첫 커밋
git add .
git commit -m "feat: initial project setup with Rulang"

# 6. GitHub에 푸시
git remote add origin <your-repo-url>
git push -u origin main
```

---

## 🤝 기여 가이드

이 프로젝트는 Rulang의 실전 사례로 개발됩니다.

**목표**:
- Rulang의 상태 머신 기능 검증
- 실제 서비스 개발 가능성 테스트
- Rulang 개선 사항 피드백

**피드백 환영**:
- Rulang 문법 개선 제안
- 상태 머신 설계 패턴
- API 디자인 제안

---

**시작일**: 2026-01-21
**목표 완료일**: 2026-03-21 (2개월)
**현재 상태**: 기획 완료, 개발 준비 중

Good luck with your Weather Journal! ☁️📖
