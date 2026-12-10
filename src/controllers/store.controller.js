const { stores, nextStoreId } = require('../data/store')

// POST /stores — chỉ admin
function createStore(req, res) {
  const { name, address, description } = req.body
  if (!name || !address) {
    return res.status(400).json({ message: 'Thiếu name hoặc address' })
  }
  const store = {
    id: nextStoreId(),
    name,
    address,
    description: description || '',
    createdAt: new Date().toISOString(),
  }
  stores.push(store)
  res.status(201).json(store)
}

// GET /stores — ai cũng xem được
function listStores(req, res) {
  res.json(stores)
}

// GET /stores/:id
function getStore(req, res) {
  const store = stores.find((s) => s.id === Number(req.params.id))
  if (!store) return res.status(404).json({ message: 'Không tìm thấy quán' })
  res.json(store)
}

module.exports = { createStore, listStores, getStore }