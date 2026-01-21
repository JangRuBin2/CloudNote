// State Machine Tests
// 상태 머신 테스트

// Test WeatherAlert State Machine
test "WeatherAlert: IDLE to WEATHER_FETCHED" {
    let alert = WeatherAlert.new()
    assert alert.state == "IDLE"

    alert.apply("weather.fetched")
    assert alert.state == "WEATHER_FETCHED"
}

test "WeatherAlert: Full flow to ACKNOWLEDGED" {
    let alert = WeatherAlert.new()

    alert.apply("weather.fetched")
    assert alert.state == "WEATHER_FETCHED"

    alert.apply("analysis.start")
    assert alert.state == "ANALYZING"

    alert.apply("condition.met")
    assert alert.state == "ALERT_TRIGGERED"

    alert.apply("notification.send")
    assert alert.state == "NOTIFICATION_SENT"

    alert.apply("user.acknowledge")
    assert alert.state == "ACKNOWLEDGED"

    alert.apply("alert.complete")
    assert alert.state == "IDLE"
}

// Test JournalEntry State Machine
test "JournalEntry: Create and publish entry" {
    let entry = JournalEntry.new()
    assert entry.state == "DRAFT"

    entry.apply("weather.attach")
    assert entry.state == "WEATHER_ADDED"

    entry.apply("content.add")
    assert entry.state == "CONTENT_ADDED"

    entry.apply("entry.publish")
    assert entry.state == "PUBLISHED"
}

test "JournalEntry: Edit published entry" {
    let entry = JournalEntry.new()

    entry.apply("weather.attach")
    entry.apply("content.add")
    entry.apply("entry.publish")
    assert entry.state == "PUBLISHED"

    entry.apply("entry.edit")
    assert entry.state == "CONTENT_ADDED"
}

// Test TodoItem State Machine
test "TodoItem: Create and complete" {
    let todo = TodoItem.new()
    assert todo.state == "CREATED"

    todo.apply("schedule.set")
    assert todo.state == "SCHEDULED"

    todo.apply("weather.check")
    assert todo.state == "WEATHER_CHECKED"

    todo.apply("weather.match")
    assert todo.state == "ACTIVE"

    todo.apply("todo.start")
    assert todo.state == "IN_PROGRESS"

    todo.apply("todo.complete")
    assert todo.state == "COMPLETED"
}

test "TodoItem: Cancel scheduled todo" {
    let todo = TodoItem.new()

    todo.apply("schedule.set")
    assert todo.state == "SCHEDULED"

    todo.apply("todo.cancel")
    assert todo.state == "CANCELLED"
}

// Test history tracking
test "State history is tracked correctly" {
    let entry = JournalEntry.new()

    entry.apply("weather.attach")
    entry.apply("content.add")
    entry.apply("entry.publish")

    assert entry.history.length == 4
    assert entry.history[0] == "DRAFT"
    assert entry.history[1] == "WEATHER_ADDED"
    assert entry.history[2] == "CONTENT_ADDED"
    assert entry.history[3] == "PUBLISHED"
}

print("All tests passed!")
