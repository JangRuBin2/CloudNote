// Logger Middleware
// 요청 로깅 미들웨어

middleware logger {
    let timestamp = Date.now()
    print("[" + timestamp + "] " + req.method + " " + req.path)

    next()

    let duration = Date.now() - timestamp
    print("[" + timestamp + "] Completed in " + duration + "ms")
}
