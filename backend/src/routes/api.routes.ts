import { Router } from 'express';
import {
  createOrder,
  getOrders,
  updateOrderStatus,
} from '../controllers/order.controller';
import { archiveOldOrders } from '../controllers/archive.controller';
import {
  getOrdersPerDay,
  getRevenuePerStore,
  getTopItems,
} from '../controllers/analytics.controller';
import { validateRequest } from '../middleware/validate';
import {
  createOrderSchema,
  getOrdersSchema,
  updateOrderStatusSchema,
} from '../validators/order.validator';

const router = Router();

router.post('/orders', validateRequest(createOrderSchema), createOrder);
router.get('/orders', validateRequest(getOrdersSchema), getOrders);
router.patch(
  '/orders/:id/status',
  validateRequest(updateOrderStatusSchema),
  updateOrderStatus
);
router.post('/archive-old-orders', archiveOldOrders);
router.get('/analytics/orders-per-day', getOrdersPerDay);
router.get('/analytics/revenue-per-store', getRevenuePerStore);
router.get('/analytics/top-items', getTopItems);

export default router;
