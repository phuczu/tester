const { orders, stores } = require('../data/store')

// GET /stores/:storeId/stats/today — doanh thu hôm nay của quán
function storeTodayStats(req, res) {
  const storeId = Number(req.params.storeId)
  const store = stores.find((s) => s.id === storeId)
  if (!store) return res.status(404).json({ message: 'Không tìm thấy quán' })

  const today = new Date().toISOString().slice(0, 10)

  const todayOrders = orders.filter((o) => {
    if (o.storeId !== storeId) return false
    if (o.status === 'cancelled') return false
    return o.createdAt.slice(0, 10) === today
  })

  const totalRevenue = todayOrders.reduce((sum, o) => sum + o.finalAmount, 0)
  const totalOrders = todayOrders.length
  const totalItems = todayOrders.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0
  )

  res.json({
    storeId,
    storeName: store.name,
    date: today,
    totalOrders,
    totalItems,
    totalRevenue,
    orders: todayOrders.map((o) => ({
      id: o.id,
      userId: o.userId,
      finalAmount: o.finalAmount,
      status: o.status,
      createdAt: o.createdAt,
    })),
  })
}

module.exports = { storeTodayStats }