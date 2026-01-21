// Weather Alert State Machine
// 날씨 알림 상태 머신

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

// 상태 설명:
// IDLE: 대기 중 (정기 체크 대기)
// WEATHER_FETCHED: 날씨 API에서 데이터 수신 완료
// ANALYZING: 알림 조건 분석 중 (온도, 강수량 등)
// ALERT_TRIGGERED: 알림 조건 충족 (예: 강수확률 70% 이상)
// NOTIFICATION_SENT: 사용자에게 알림 발송 완료
// ACKNOWLEDGED: 사용자가 알림 확인
// DISMISSED: 사용자가 알림 무시

// 비즈니스 로직:
// - 매시간 날씨 체크 (cron job)
// - 강수확률 50% 이상 → 비 알림
// - 온도 5도 이하 → 추위 알림
// - 온도 30도 이상 → 폭염 알림

fn checkWeatherCondition(weather, threshold) {
    if (weather.precipitation >= threshold.precipitation) {
        return true
    }
    if (weather.temperature <= threshold.temperature_min) {
        return true
    }
    if (weather.temperature >= threshold.temperature_max) {
        return true
    }
    return false
}
