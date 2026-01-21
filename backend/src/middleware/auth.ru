// Auth Middleware
// 인증 미들웨어 (JWT 기반)

middleware auth {
    let authHeader = req.header("Authorization")

    if (authHeader == null) {
        res.status(401).json({ error: "Authorization header required" })
        return
    }

    if (!authHeader.startsWith("Bearer ")) {
        res.status(401).json({ error: "Invalid authorization format" })
        return
    }

    let token = authHeader.substring(7)

    // JWT 검증 (실제 구현 시 jwt.verify 사용)
    let decoded = jwt.verify(token, env.JWT_SECRET)

    if (decoded == null) {
        res.status(401).json({ error: "Invalid token" })
        return
    }

    req.user = decoded
    next()
}
