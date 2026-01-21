// Todo Item State Machine
// 할 일 상태 머신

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

// 상태 설명:
// CREATED: 할 일 생성
// SCHEDULED: 날짜/시간 지정
// WEATHER_CHECKED: 해당 날짜 날씨 확인 완료
// ACTIVE: 날씨 조건 충족으로 활성화
// REMINDED: 사용자에게 리마인더 발송
// IN_PROGRESS: 사용자가 진행 중으로 표시
// COMPLETED: 완료
// CANCELLED: 취소

// 비즈니스 로직:
// - 날씨 조건부 Todo: "비 오면 우산 챙기기" → 비 예보 시만 ACTIVE
// - 일반 Todo: 날씨 체크 없이 바로 ACTIVE
// - 알림 시간 설정: 오전 8시, 점심 12시 등
