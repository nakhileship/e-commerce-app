import { Router } from 'express';
import { createOrder, getMyOrders, getAllOrders } from '../controllers/orderController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody, createOrderSchema } from '../middleware/validate.js';

const router = Router();

// Authenticated user orders
router.get('/mine', authenticate, getMyOrders);
router.post('/', authenticate, validateBody(createOrderSchema), createOrder);

// Admin-only: list all orders
router.get('/', authenticate, requireRole('admin'), getAllOrders);

export default router;
