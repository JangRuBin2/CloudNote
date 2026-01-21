// Journal Entry State Machine
// 다이어리 엔트리 상태 머신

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

// 상태 설명:
// DRAFT: 새 엔트리 생성 (빈 상태)
// WEATHER_ADDED: 오늘 날씨 정보 자동 첨부
// CONTENT_ADDED: 사용자가 일기 내용 작성
// PUBLISHED: 작성 완료 및 저장
// ARCHIVED: 오래된 엔트리 보관 (30일 이후)

// 비즈니스 로직:
// - 엔트리 생성 시 자동으로 날씨 정보 첨부
// - 하루에 하나의 엔트리만 작성 가능
// - 과거 날짜 엔트리도 작성 가능 (해당 날짜의 과거 날씨 조회)
