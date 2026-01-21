// CORS Middleware
// Cross-Origin Resource Sharing 설정

middleware cors {
    res.header("Access-Control-Allow-Origin", env.ALLOWED_ORIGINS)
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization")
    res.header("Access-Control-Allow-Credentials", "true")

    if (req.method == "OPTIONS") {
        res.status(204).text("")
        return
    }

    next()
}
