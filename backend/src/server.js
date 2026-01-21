import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import serverless from 'serverless-http';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// In-memory database
const db = {
  journal: [],
  todos: [],
  weather_cache: new Map()
};

// Weather icon mapping
const WEATHER_ICONS = {
  'Clear': 'sunny',
  'Clouds': 'cloudy',
  'Rain': 'rainy',
  'Drizzle': 'rainy',
  'Thunderstorm': 'rainy',
  'Snow': 'snowy',
  'Mist': 'cloudy',
  'Fog': 'cloudy'
};

const WEATHER_CONDITIONS = {
  'Clear': 'sunny',
  'Clouds': 'cloudy',
  'Rain': 'rainy',
  'Drizzle': 'rainy',
  'Thunderstorm': 'rainy',
  'Snow': 'snowy',
  'Mist': 'cloudy',
  'Fog': 'cloudy'
};

// Helper: Format date to YYYY-MM-DD
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

// Helper: Fetch weather from OpenWeatherMap
async function fetchWeatherFromAPI(city = 'Seoul') {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENWEATHER_API_KEY is not set');
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=kr`;

  try {
    const response = await axios.get(url);
    const data = response.data;

    return {
      date: formatDate(new Date()),
      temperature: Math.round(data.main.temp * 10) / 10,
      feels_like: Math.round(data.main.feels_like * 10) / 10,
      humidity: data.main.humidity,
      condition: WEATHER_CONDITIONS[data.weather[0].main] || 'cloudy',
      description: data.weather[0].description,
      precipitation: data.rain ? data.rain['1h'] || 0 : 0,
      wind_speed: Math.round(data.wind.speed * 10) / 10,
      icon: WEATHER_ICONS[data.weather[0].main] || 'cloudy'
    };
  } catch (error) {
    console.error('Weather API error:', error.message);
    throw error;
  }
}

// Helper: Fetch forecast from OpenWeatherMap
async function fetchForecastFromAPI(city = 'Seoul') {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENWEATHER_API_KEY is not set');
  }

  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric&lang=kr`;

  try {
    const response = await axios.get(url);
    const data = response.data;

    // Get one forecast per day (at 12:00)
    const dailyForecasts = [];
    const seenDates = new Set();

    for (const item of data.list) {
      const date = item.dt_txt.split(' ')[0];
      if (!seenDates.has(date) && item.dt_txt.includes('12:00')) {
        seenDates.add(date);
        dailyForecasts.push({
          date,
          temperature: Math.round(item.main.temp * 10) / 10,
          feels_like: Math.round(item.main.feels_like * 10) / 10,
          humidity: item.main.humidity,
          condition: WEATHER_CONDITIONS[item.weather[0].main] || 'cloudy',
          description: item.weather[0].description,
          precipitation: Math.round(item.pop * 100),
          wind_speed: Math.round(item.wind.speed * 10) / 10,
          icon: WEATHER_ICONS[item.weather[0].main] || 'cloudy'
        });
      }
    }

    return dailyForecasts.slice(0, 5);
  } catch (error) {
    console.error('Forecast API error:', error.message);
    throw error;
  }
}

// ============ Weather API ============

// Mock weather data (fallback when API fails)
function getMockWeather() {
  const conditions = ['sunny', 'cloudy', 'rainy'];
  const condition = conditions[Math.floor(Math.random() * conditions.length)];
  const descriptions = {
    sunny: '맑음',
    cloudy: '구름 많음',
    rainy: '비'
  };

  return {
    date: formatDate(new Date()),
    temperature: Math.round((15 + Math.random() * 10) * 10) / 10,
    feels_like: Math.round((13 + Math.random() * 10) * 10) / 10,
    humidity: Math.round(50 + Math.random() * 30),
    condition,
    description: descriptions[condition],
    precipitation: condition === 'rainy' ? Math.round(50 + Math.random() * 50) : Math.round(Math.random() * 20),
    wind_speed: Math.round((2 + Math.random() * 5) * 10) / 10,
    icon: condition
  };
}

function getMockForecast() {
  const forecasts = [];
  const conditions = ['sunny', 'cloudy', 'rainy', 'snowy'];
  const descriptions = {
    sunny: '맑음',
    cloudy: '구름 많음',
    rainy: '비',
    snowy: '눈'
  };

  for (let i = 1; i <= 5; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const condition = conditions[Math.floor(Math.random() * conditions.length)];

    forecasts.push({
      date: formatDate(date),
      temperature: Math.round((10 + Math.random() * 15) * 10) / 10,
      feels_like: Math.round((8 + Math.random() * 15) * 10) / 10,
      humidity: Math.round(50 + Math.random() * 30),
      condition,
      description: descriptions[condition],
      precipitation: Math.round(Math.random() * 100),
      wind_speed: Math.round((2 + Math.random() * 5) * 10) / 10,
      icon: condition
    });
  }

  return forecasts;
}

// GET /api/weather/today
app.get('/api/weather/today', async (req, res) => {
  try {
    const city = process.env.WEATHER_CITY || 'Seoul';
    const cacheKey = `today_${city}_${formatDate(new Date())}`;

    // Check cache (valid for 30 minutes)
    const cached = db.weather_cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < 30 * 60 * 1000) {
      return res.json(cached.data);
    }

    let weather;
    try {
      weather = await fetchWeatherFromAPI(city);
    } catch (apiError) {
      console.log('Using mock weather data (API error:', apiError.message, ')');
      weather = getMockWeather();
    }

    // Cache the result
    db.weather_cache.set(cacheKey, {
      data: weather,
      timestamp: Date.now()
    });

    res.json(weather);
  } catch (error) {
    // Final fallback
    res.json(getMockWeather());
  }
});

// GET /api/weather/forecast
app.get('/api/weather/forecast', async (req, res) => {
  try {
    const city = process.env.WEATHER_CITY || 'Seoul';
    const cacheKey = `forecast_${city}_${formatDate(new Date())}`;

    // Check cache (valid for 1 hour)
    const cached = db.weather_cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < 60 * 60 * 1000) {
      return res.json({ forecast: cached.data });
    }

    let forecast;
    try {
      forecast = await fetchForecastFromAPI(city);
    } catch (apiError) {
      console.log('Using mock forecast data (API error:', apiError.message, ')');
      forecast = getMockForecast();
    }

    // Cache the result
    db.weather_cache.set(cacheKey, {
      data: forecast,
      timestamp: Date.now()
    });

    res.json({ forecast });
  } catch (error) {
    // Final fallback
    res.json({ forecast: getMockForecast() });
  }
});

// ============ Journal API ============

// GET /api/journal
app.get('/api/journal', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const start = (page - 1) * limit;

  const sortedEntries = [...db.journal].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const entries = sortedEntries.slice(start, start + limit);

  res.json({
    entries,
    total: db.journal.length,
    page,
    total_pages: Math.ceil(db.journal.length / limit)
  });
});

// GET /api/journal/:date
app.get('/api/journal/:date', (req, res) => {
  const entry = db.journal.find(e => e.date === req.params.date);

  if (!entry) {
    return res.status(404).json({ error: 'Entry not found' });
  }

  res.json(entry);
});

// POST /api/journal
app.post('/api/journal', async (req, res) => {
  const { date, content, mood, tags } = req.body;

  if (!date || !content) {
    return res.status(400).json({ error: 'date and content are required' });
  }

  // Check if entry already exists for this date
  const existing = db.journal.find(e => e.date === date);
  if (existing) {
    return res.status(409).json({ error: 'Entry already exists for this date' });
  }

  // Get weather for the entry
  let weather;
  try {
    weather = await fetchWeatherFromAPI(process.env.WEATHER_CITY || 'Seoul');
    weather.date = date;
  } catch {
    weather = {
      date,
      temperature: 0,
      feels_like: 0,
      humidity: 0,
      condition: 'cloudy',
      description: 'Unknown',
      precipitation: 0,
      wind_speed: 0,
      icon: 'cloudy'
    };
  }

  const newEntry = {
    id: uuidv4(),
    date,
    state: 'PUBLISHED',
    weather,
    content,
    mood: mood || null,
    tags: tags || [],
    photos: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    history: ['DRAFT', 'WEATHER_ADDED', 'CONTENT_ADDED', 'PUBLISHED']
  };

  db.journal.push(newEntry);
  res.status(201).json(newEntry);
});

// PUT /api/journal/:id
app.put('/api/journal/:id', (req, res) => {
  const index = db.journal.findIndex(e => e.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Entry not found' });
  }

  const { content, mood, tags } = req.body;

  if (content !== undefined) db.journal[index].content = content;
  if (mood !== undefined) db.journal[index].mood = mood;
  if (tags !== undefined) db.journal[index].tags = tags;
  db.journal[index].updated_at = new Date().toISOString();

  res.json(db.journal[index]);
});

// DELETE /api/journal/:id
app.delete('/api/journal/:id', (req, res) => {
  const index = db.journal.findIndex(e => e.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Entry not found' });
  }

  db.journal.splice(index, 1);
  res.json({ success: true });
});

// ============ Todos API ============

// GET /api/todos
app.get('/api/todos', (req, res) => {
  let todos = [...db.todos];

  if (req.query.date) {
    todos = todos.filter(t => t.date === req.query.date);
  }

  res.json({ todos });
});

// POST /api/todos
app.post('/api/todos', (req, res) => {
  const { title, date, weather_condition, priority } = req.body;

  if (!title || !date) {
    return res.status(400).json({ error: 'title and date are required' });
  }

  const newTodo = {
    id: uuidv4(),
    title,
    date,
    state: 'SCHEDULED',
    weather_condition: weather_condition || null,
    priority: priority || 'medium',
    completed: false,
    created_at: new Date().toISOString()
  };

  db.todos.push(newTodo);
  res.status(201).json(newTodo);
});

// POST /api/todos/:id/complete
app.post('/api/todos/:id/complete', (req, res) => {
  const todo = db.todos.find(t => t.id === req.params.id);

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  todo.state = 'COMPLETED';
  todo.completed = true;
  todo.completed_at = new Date().toISOString();

  res.json({ success: true, todo });
});

// DELETE /api/todos/:id
app.delete('/api/todos/:id', (req, res) => {
  const index = db.todos.findIndex(t => t.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  db.todos.splice(index, 1);
  res.json({ success: true });
});

// ============ Calendar API ============

// GET /api/calendar/:year/:month
app.get('/api/calendar/:year/:month', (req, res) => {
  const year = parseInt(req.params.year);
  const month = parseInt(req.params.month);

  const days = [];
  const daysInMonth = new Date(year, month, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const entry = db.journal.find(e => e.date === dateStr);
    const dayTodos = db.todos.filter(t => t.date === dateStr);

    days.push({
      date: dateStr,
      weather: entry?.weather ? {
        condition: entry.weather.condition,
        icon: entry.weather.icon
      } : null,
      has_entry: !!entry,
      todos_count: dayTodos.length,
      todos_completed: dayTodos.filter(t => t.completed).length
    });
  }

  res.json({ year, month, days });
});

// GET /api/calendar/stats
app.get('/api/calendar/stats', (req, res) => {
  const weatherStats = { sunny: 0, cloudy: 0, rainy: 0, snowy: 0 };
  const moodStats = { happy: 0, sad: 0, calm: 0, excited: 0, angry: 0, tired: 0 };

  for (const entry of db.journal) {
    if (entry.weather?.condition) {
      weatherStats[entry.weather.condition] = (weatherStats[entry.weather.condition] || 0) + 1;
    }
    if (entry.mood) {
      moodStats[entry.mood] = (moodStats[entry.mood] || 0) + 1;
    }
  }

  const totalTodos = db.todos.length;
  const completedTodos = db.todos.filter(t => t.completed).length;

  // Calculate streak
  let streakDays = 0;
  const sortedDates = [...new Set(db.journal.map(e => e.date))].sort().reverse();
  const today = formatDate(new Date());

  for (let i = 0; i < sortedDates.length; i++) {
    const expectedDate = new Date();
    expectedDate.setDate(expectedDate.getDate() - i);
    if (sortedDates[i] === formatDate(expectedDate)) {
      streakDays++;
    } else {
      break;
    }
  }

  res.json({
    total_entries: db.journal.length,
    streak_days: streakDays,
    weather_stats: weatherStats,
    mood_stats: moodStats,
    todos_completion_rate: totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 1000) / 10 : 0
  });
});

// ============ Health Check ============

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    version: '0.1.0',
    timestamp: Date.now()
  });
});

// ============ Lambda Handler ============

// Export for Lambda
export const handler = serverless(app);

// Export app for testing
export { app };

// ============ Start Server (Local Development Only) ============

// Only start server if running locally (not in Lambda)
if (process.env.AWS_LAMBDA_FUNCTION_NAME === undefined) {
  app.listen(PORT, () => {
    console.log('╔════════════════════════════════════════╗');
    console.log('║   Weather Journal API Server           ║');
    console.log('║   Powered by Express.js                ║');
    console.log('╚════════════════════════════════════════╝');
    console.log('');
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('');
    console.log('API Endpoints:');
    console.log('  GET  /health');
    console.log('  GET  /api/weather/today');
    console.log('  GET  /api/weather/forecast');
    console.log('  GET  /api/journal');
    console.log('  GET  /api/journal/:date');
    console.log('  POST /api/journal');
    console.log('  PUT  /api/journal/:id');
    console.log('  DELETE /api/journal/:id');
    console.log('  GET  /api/todos');
    console.log('  POST /api/todos');
    console.log('  POST /api/todos/:id/complete');
    console.log('  DELETE /api/todos/:id');
    console.log('  GET  /api/calendar/:year/:month');
    console.log('  GET  /api/calendar/stats');
    console.log('');
  });
}
