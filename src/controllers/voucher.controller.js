const { vouchers } = require('../data/store')

function createVoucher(req, res) {
  const storeId = Number(req.params.storeId)
  const { code, type, value, minOrderAmount, maxDiscount, usageLimit, expiresAt } = req.body

  if (!code || !type || !value || !expiresAt) {
    return res.status(400).json({ message: 'Thiếu code, type, value hoặc expiresAt' })
  }
  if (!['percent', 'fixed'].includes(type)) {
    return res.status(400).json({ message: 'type phải là "percent" hoặc "fixed"' })
  }
  if (vouchers.find((v) => v.code === code && v.storeId === storeId)) {
    return res.status(409).json({ message: 'Mã voucher đã tồn tại cho quán này' })
  }

  const voucher = {
    code,
    storeId,
    type,
    value: Number(value),
    minOrderAmount: Number(minOrderAmount) || 0,
    maxDiscount: maxDiscount ? Number(maxDiscount) : null,
    usageLimit: Number(usageLimit) || 100,
    usedCount: 0,
    expiresAt,
    active: true,
    createdAt: new Date().toISOString(),
  }
  vouchers.push(voucher)
  res.status(201).json(voucher)
}

function listVouchers(req, res) {
  const storeId = Number(req.params.storeId)
  res.json(vouchers.filter((v) => v.storeId === storeId))
}

module.exports = { createVoucher, listVouchers }