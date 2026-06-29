const express = require('express');
const router = express.Router();
const {
  createPaymentOrder, verifyPayment, getUserOrders, getOrder,
  getAllOrders, updateOrderStatus, getDashboardStats
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/create-payment', protect, createPaymentOrder);
router.post('/verify-payment', protect, verifyPayment);
router.get('/my-orders', protect, getUserOrders);
router.get('/admin/all', protect, adminOnly, getAllOrders);
router.get('/admin/stats', protect, adminOnly, getDashboardStats);
router.put('/admin/:id/status', protect, adminOnly, updateOrderStatus);
router.get('/:id', protect, getOrder);

module.exports = router;
