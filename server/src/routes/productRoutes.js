import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct
} from '../controllers/productController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { uploadProductImage } from '../middleware/upload.js';
import { validateBody, productBodySchema } from '../middleware/validate.js';

const router = Router();

// Authenticated users can list and view products
router.get('/', authenticate, getProducts);
router.get('/:id', authenticate, getProductById);

// Admin-only can create or update products
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  uploadProductImage.single('image'),
  validateBody(productBodySchema),
  createProduct
);

router.put(
  '/:id',
  authenticate,
  requireRole('admin'),
  uploadProductImage.single('image'),
  validateBody(productBodySchema),
  updateProduct
);

export default router;
