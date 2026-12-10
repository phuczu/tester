const { products, stores, nextProductId } = require('../data/store')

// POST /stores/:storeId/products — chỉ admin
function createProduct(req, res) {
  const storeId = Number(req.params.storeId)
  const store = stores.find((s) => s.id === storeId)
  if (!store) return res.status(404).json({ message: 'Không tìm thấy quán' })

  const { name, price, description } = req.body
  if (!name || !price || price <= 0) {
    return res.status(400).json({ message: 'Thiếu name hoặc price không hợp lệ' })
  }
  const product = {
    id: nextProductId(),
    storeId,
    name,
    price, // số nguyên, đơn vị đồng
    description: description || '',
    available: true,
  }
  products.push(product)
  res.status(201).json(product)
}

// GET /stores/:storeId/products — ai cũng xem
function listProducts(req, res) {
  const storeId = Number(req.params.storeId)
  const result = products.filter((p) => p.storeId === storeId && p.available)
  res.json(result)
}

module.exports = { createProduct, listProducts }