const { orders, vouchers, products, nextOrderId } = require('../data/store')

function calcVoucherDiscount(voucher, subtotal) {
  if (!voucher) return { valid: false, discount: 0, message: 'Voucher không tồn tại' }
  if (!voucher.active) return { valid: false, discount: 0, message: 'Voucher đã bị vô hiệu hóa' }
  if (new Date(voucher.expiresAt) < new Date())
    return { valid: false, discount: 0, message: 'Voucher đã hết hạn' }
  if (voucher.usedCount >= voucher.usageLimit)
    return { valid: false, discount: 0, message: 'Voucher đã hết lượt' }
  if (subtotal < voucher.minOrderAmount)
    return { valid: false, discount: 0, message: 'Đơn chưa đạt giá trị tối thiểu' }

  let discount = 0
  if (voucher.type === 'percent') {
    discount = Math.floor((subtotal * voucher.value) / 100)
    if (voucher.maxDiscount) discount = Math.min(discount, voucher.maxDiscount)
  } else {
    discount = voucher.value
  }
  return { valid: true, discount: Math.min(discount, subtotal), message: 'OK' }
}

// POST /orders — bắt buộc đăng nhập
function createOrder(req, res) {
  const { storeId, items, voucherCode } = req.body

  if (!storeId || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Thiếu storeId hoặc items' })
  }

  // Kiểm tra món thuộc đúng store, và lấy giá từ server (không tin giá client gửi)
  let subtotal = 0
  const orderItems = []
  for (const item of items) {
    if (!item.productId || !item.quantity || item.quantity <= 0) {
      return res.status(400).json({ message: 'Item không hợp lệ' })
    }
    const product = products.find(
      (p) => p.id === Number(item.productId) && p.storeId === Number(storeId) && p.available
    )
    if (!product) {
      return res.status(400).json({ message: `Món ${item.productId} không có trong quán` })
    }
    subtotal += product.price * item.quantity
    orderItems.push({ productId: product.id, name: product.name, price: product.price, quantity: item.quantity })
  }

  let discount = 0
  let appliedVoucher = null
  if (voucherCode) {
    const voucher = vouchers.find(
      (v) => v.code === voucherCode && v.storeId === Number(storeId)
    )
    const result = calcVoucherDiscount(voucher, subtotal)
    if (!result.valid) return res.status(400).json({ message: result.message })
    discount = result.discount
    appliedVoucher = voucher
  }

  const order = {
    id: nextOrderId(),
    userId: req.user.id,        // lấy từ token, không phải client gửi
    storeId: Number(storeId),
    items: orderItems,
    subtotal,
    discount,
    finalAmount: subtotal - discount,
    voucherCode: appliedVoucher ? appliedVoucher.code : null,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }

  if (appliedVoucher) appliedVoucher.usedCount += 1
  orders.push(order)
  res.status(201).json(order)
}

// GET /orders/me — đơn của chính user đang đăng nhập
function listMyOrders(req, res) {
  const result = orders.filter((o) => o.userId === req.user.id)
  res.json(result)
}

// GET /orders/:id — chỉ chủ đơn hoặc admin
function getOrder(req, res) {
  const order = orders.find((o) => o.id === Number(req.params.id))
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn' })
  if (order.userId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Không có quyền xem đơn này' })
  }
  res.json(order)
}

const TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['completed'],
  completed: [],
  cancelled: [],
}

// PATCH /orders/:id/status — admin hoặc chủ đơn hủy
function updateOrderStatus(req, res) {
  const { status } = req.body
  const order = orders.find((o) => o.id === Number(req.params.id))
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn' })

  const isOwner = order.userId === req.user.id
  const isAdmin = req.user.role === 'admin'
  if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Không có quyền' })

  const allowed = TRANSITIONS[order.status] || []
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: `Không thể chuyển từ "${order.status}" sang "${status}"` })
  }
  order.status = status
  order.updatedAt = new Date().toISOString()
  res.json(order)
}

module.exports = { createOrder, listMyOrders, getOrder, updateOrderStatus }