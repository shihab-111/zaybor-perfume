import express from 'express';
import { body } from 'express-validator';
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';
import { protect, adminOnly, optionalAuth } from '../middleware/auth.js';
import { upload, processUploads } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/', optionalAuth, listProducts);
router.get('/:slug', getProduct);

router.post(
  '/',
  protect,
  adminOnly,
  upload.array('images', 6),
  processUploads,
  body('name').trim().notEmpty().withMessage('Give the product a name.'),
  body('price').isFloat({ min: 0 }).withMessage('Enter a price of 0 or more.'),
  body('category').notEmpty().withMessage('Pick a category.'),
  validate,
  createProduct
);

router.put('/:id', protect, adminOnly, upload.array('images', 6), processUploads, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
