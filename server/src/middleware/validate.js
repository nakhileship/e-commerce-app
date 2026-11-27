import { z } from 'zod';

export const validateBody = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      const message = error.errors.map(e => e.message).join(', ');
      const err = new Error(message);
      err.status = 400;
      return next(err);
    }
    next(error);
  }
};

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100)
});

export const productBodySchema = z.object({
  name: z.string().min(1, 'Product name is required').max(200),
  price: z.preprocess((val) => Number(val), z.number().positive('Price must be greater than 0')),
  stock: z.preprocess((val) => Number(val), z.number().int('Stock must be an integer').nonnegative('Stock cannot be negative')),
  categoryId: z.preprocess((val) => (val ? Number(val) : null), z.number().int().positive().nullable().optional())
});

export const orderItemSchema = z.object({
  productId: z.number({ required_error: 'Product ID is required' }).int().positive('Invalid product ID'),
  quantity: z.number({ required_error: 'Quantity is required' }).int('Quantity must be an integer').min(1, 'Quantity must be at least 1')
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Order must contain at least one item')
});
