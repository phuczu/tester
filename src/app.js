const express = require('express')
const path = require('path')
const bcrypt = require('bcryptjs')
const authRoutes = require('./routers/auth.routes')
const storeRoutes = require('./routers/store.routes')
const orderRoutes = require('./routers/order.routes')
const { users, nextUserId } = require('./data/store')

const app = express()
app.use(express.json())
app.use(express.static(path.join(__dirname, '..', 'public')))

app.use('/auth', authRoutes)
app.use('/stores', storeRoutes)
app.use('/orders', orderRoutes)

app.get('/', (req, res) => {
  res.json({ message: 'API đang chạy', admin: '/admin.html' })
})

// ---- Seed tài khoản admin ----
async function seedAdmin() {
  const ADMIN_EMAIL = 'admin@test.com'
  const ADMIN_PASSWORD = '123456'

  if (users.find((u) => u.email === ADMIN_EMAIL)) {
    console.log(`Admin đã tồn tại: ${ADMIN_EMAIL}`)
    return
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10)
  users.push({
    id: nextUserId(),
    name: 'Admin',
    email: ADMIN_EMAIL,
    passwordHash,
    role: 'admin',
    createdAt: new Date().toISOString(),
  })
  console.log(`Đã tạo admin: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`)
}

// ---- Khởi động ----
seedAdmin().then(() => {
  const port = 3000
  app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
  })
})