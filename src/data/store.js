const users = []      // user đăng ký (có password hash)
const stores = []     // quán ăn, do admin tạo
const products = []   // món ăn, thuộc store
const orders = []
const vouchers = []

let userIdSeq = 1
let storeIdSeq = 1
let productIdSeq = 1
let orderIdSeq = 1

module.exports = {
  users, stores, products, orders, vouchers,
  nextUserId: () => userIdSeq++,
  nextStoreId: () => storeIdSeq++,
  nextProductId: () => productIdSeq++,
  nextOrderId: () => orderIdSeq++,
}