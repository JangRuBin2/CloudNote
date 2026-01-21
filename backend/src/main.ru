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
    let weather = {
        date: "2026-01-21",
        temperature: 15.5,
        feels_like: 13.2,
        humidity: 65,
        condition: "cloudy",
        description: "구름 많음",
        precipitation: 20,
        wind_speed: 5.2,
        icon: "cloudy"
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
            icon: "rainy"
        },
        {
            date: "2026-01-23",
            temperature: 10.5,
            condition: "cloudy",
            precipitation: 30,
            icon: "cloudy"
        },
        {
            date: "2026-01-24",
            temperature: 8.0,
            condition: "sunny",
            precipitation: 10,
            icon: "sunny"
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

    let entryState = JournalEntry.new()
    entryState.apply("weather.attach")
    entryState.apply("content.add")
    entryState.apply("entry.publish")

    let weather = {
        temperature: 15.5,
        condition: "cloudy",
        icon: "cloudy"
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

endpoint DELETE "/api/todos/:id" {
    let id = req.params.id
    let deleted = db.delete("todos", { id: id })

    if (deleted == 0) {
        res.status(404).json({ error: "Todo not found" })
    } else {
        res.json({ success: true })
    }
}

// ============ 캘린더 API ============

endpoint GET "/api/calendar/:year/:month" {
    let year = req.params.year
    let month = req.params.month

    let days = [
        {
            date: "2026-01-21",
            weather: { condition: "cloudy", icon: "cloudy" },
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

print("Weather Journal API Server")
print("Powered by Rulang")
print("")
print("Server running on http://localhost:8080")
