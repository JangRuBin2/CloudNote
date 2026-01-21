// Weather Client
// OpenWeatherMap API 클라이언트

let OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5"

fn fetchCurrentWeather(city) {
    let apiKey = env.OPENWEATHER_API_KEY
    let url = OPENWEATHER_BASE_URL + "/weather?q=" + city + "&appid=" + apiKey + "&units=metric&lang=kr"

    let response = http.get(url)

    if (response.status != 200) {
        return null
    }

    let data = response.json()

    return {
        date: Date.today(),
        temperature: data.main.temp,
        feels_like: data.main.feels_like,
        humidity: data.main.humidity,
        condition: mapCondition(data.weather[0].main),
        description: data.weather[0].description,
        precipitation: data.rain ? data.rain["1h"] : 0,
        wind_speed: data.wind.speed,
        icon: mapIcon(data.weather[0].main)
    }
}

fn fetchForecast(city) {
    let apiKey = env.OPENWEATHER_API_KEY
    let url = OPENWEATHER_BASE_URL + "/forecast?q=" + city + "&appid=" + apiKey + "&units=metric&lang=kr"

    let response = http.get(url)

    if (response.status != 200) {
        return []
    }

    let data = response.json()
    let forecast = []

    for (item in data.list) {
        forecast.push({
            date: item.dt_txt,
            temperature: item.main.temp,
            condition: mapCondition(item.weather[0].main),
            precipitation: item.pop * 100,
            icon: mapIcon(item.weather[0].main)
        })
    }

    return forecast
}

fn mapCondition(weatherMain) {
    let conditions = {
        "Clear": "sunny",
        "Clouds": "cloudy",
        "Rain": "rainy",
        "Drizzle": "rainy",
        "Thunderstorm": "rainy",
        "Snow": "snowy",
        "Mist": "cloudy",
        "Fog": "cloudy"
    }

    return conditions[weatherMain] || "cloudy"
}

fn mapIcon(weatherMain) {
    let icons = {
        "Clear": "sunny",
        "Clouds": "cloudy",
        "Rain": "rainy",
        "Drizzle": "rainy",
        "Thunderstorm": "rainy",
        "Snow": "snowy",
        "Mist": "cloudy",
        "Fog": "cloudy"
    }

    return icons[weatherMain] || "cloudy"
}
