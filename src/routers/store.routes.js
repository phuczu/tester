const express = require('express')
const router = express.Router()
const storeCtrl = require('../controllers/store.controller')
const productCtrl = require('../controllers/product.controller')
const voucherCtrl = require('../controllers/voucher.controller')
const statsCtrl = require('../controllers/stats.controller')
const { requireAuth, requireAdmin } = require('../middlewares/auth')

router.get('/', storeCtrl.listStores)
router.get('/:id', storeCtrl.getStore)
router.post('/', requireAuth, requireAdmin, storeCtrl.createStore)

router.get('/:storeId/products', productCtrl.listProducts)
router.post('/:storeId/products', requireAuth, requireAdmin, productCtrl.createProduct)

router.get('/:storeId/vouchers', voucherCtrl.listVouchers)
router.post('/:storeId/vouchers', requireAuth, requireAdmin, voucherCtrl.createVoucher)

router.get('/:storeId/stats/today', requireAuth, requireAdmin, statsCtrl.storeTodayStats)

module.exports = router