const express = require('express')
const router = express.Router()
const ctrl = require('../controllers/order.controller')
const { requireAuth } = require('../middlewares/auth')

router.post('/', requireAuth, ctrl.createOrder)
router.get('/me', requireAuth, ctrl.listMyOrders)
router.get('/:id', requireAuth, ctrl.getOrder)
router.patch('/:id/status', requireAuth, ctrl.updateOrderStatus)

module.exports = router