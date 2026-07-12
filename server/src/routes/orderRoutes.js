import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderTimeline
} from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(createOrder)
  .get(getMyOrders);

router.route('/:id')
  .get(getOrderById);

router.route('/:id/timeline')
  .put(updateOrderTimeline);

export default router;
