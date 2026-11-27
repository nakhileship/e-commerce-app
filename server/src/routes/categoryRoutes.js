import { Router } from 'express';
import { getCategories, createCategory, updateCategory } from '../controllers/categoryController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody, categorySchema } from '../middleware/validate.js';

const router = Router();

// Authenticated users can list categories
router.get('/', authenticate, getCategories);

// Admin-only can create or update categories
router.post('/', authenticate, requireRole('admin'), validateBody(categorySchema), createCategory);
router.put('/:id', authenticate, requireRole('admin'), validateBody(categorySchema), updateCategory);

export default router;
