const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { users, nextUserId } = require('../data/store')

const JWT_SECRET = 'doi_thanh_secret_that_khi_len_production'

// POST /auth/register
async function register(req, res) {
  const { name, email, password } = req.body
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Thiếu name, email hoặc password' })
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Mật khẩu tối thiểu 6 ký tự' })
  }
  if (users.find((u) => u.email === email)) {
    return res.status(409).json({ message: 'Email đã được đăng ký' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = {
    id: nextUserId(),
    name,
    email,
    passwordHash,
    role: 'customer', // mặc định là khách hàng
    createdAt: new Date().toISOString(),
  }
  users.push(user)
  res.status(201).json({ id: user.id, name: user.name, email: user.email })
}

// POST /auth/login
async function login(req, res) {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ message: 'Thiếu email hoặc password' })
  }
  const user = users.find((u) => u.email === email)
  if (!user) return res.status(401).json({ message: 'Sai email hoặc mật khẩu' })

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return res.status(401).json({ message: 'Sai email hoặc mật khẩu' })

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } })
}

module.exports = { register, login, JWT_SECRET }