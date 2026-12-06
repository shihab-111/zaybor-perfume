import express from 'express';
import {
  placeOrder, myOrders, getOrder, cancelMyOrder,
  listOrders, updateOrderStatus, markPaid, dashboardStats
} from '../controllers/orderController.js';
import { protect, adminOnly, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/', optionalAuth, placeOrder);

router.use(protect);
router.get('/stats/overview', adminOnly, dashboardStats);
router.get('/mine', myOrders);
router.get('/', adminOnly, listOrders);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelMyOrder);
router.put('/:id/status', adminOnly, updateOrderStatus);
router.put('/:id/payment', adminOnly, markPaid);

export default router;