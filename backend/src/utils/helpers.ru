// Helper Functions
// 유틸리티 함수 모음

fn formatDate(date) {
    let year = date.getFullYear()
    let month = String(date.getMonth() + 1).padStart(2, "0")
    let day = String(date.getDate()).padStart(2, "0")

    return year + "-" + month + "-" + day
}

fn parseDate(dateString) {
    let parts = dateString.split("-")
    return {
        year: parseInt(parts[0]),
        month: parseInt(parts[1]),
        day: parseInt(parts[2])
    }
}

fn getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate()
}

fn generateId() {
    return Math.random().toString(36).substring(2, 15)
}

fn getMoodEmoji(mood) {
    let emojis = {
        "happy": "happy",
        "sad": "sad",
        "calm": "calm",
        "excited": "excited",
        "angry": "angry",
        "tired": "tired"
    }

    return emojis[mood] || "neutral"
}

fn getWeatherEmoji(condition) {
    let emojis = {
        "sunny": "sunny",
        "cloudy": "cloudy",
        "rainy": "rainy",
        "snowy": "snowy"
    }

    return emojis[condition] || "cloudy"
}

fn calculateStreak(entries) {
    if (entries.length == 0) {
        return 0
    }

    let streak = 1
    let sortedEntries = entries.sort((a, b) => new Date(b.date) - new Date(a.date))

    for (let i = 1; i < sortedEntries.length; i++) {
        let currentDate = new Date(sortedEntries[i - 1].date)
        let prevDate = new Date(sortedEntries[i].date)

        let diffDays = (currentDate - prevDate) / (1000 * 60 * 60 * 24)

        if (diffDays == 1) {
            streak++
        } else {
            break
        }
    }

    return streak
}
