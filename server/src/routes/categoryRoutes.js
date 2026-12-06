import express from 'express';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { upload, processUploads } from '../middleware/upload.js';

const router = express.Router();

router.get('/', listCategories);
router.post('/', protect, adminOnly, upload.single('image'), processUploads, createCategory);
router.put('/:id', protect, adminOnly, upload.single('image'), processUploads, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

export default router;
