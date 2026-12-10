const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('../controllers/auth.controller')
const { users } = require('../data/store')

// Bắt buộc đăng nhập
function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Chưa đăng nhập' })

  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const user = users.find((u) => u.id === payload.sub)
    if (!user) return res.status(401).json({ message: 'Tài khoản không tồn tại' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết hạn' })
  }
}

// Chỉ admin mới được tạo store/product
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Chỉ admin mới được thực hiện' })
  }
  next()
}

module.exports = { requireAuth, requireAdmin }