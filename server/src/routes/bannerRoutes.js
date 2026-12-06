import express from 'express';
import { listBanners, createBanner, updateBanner, deleteBanner } from '../controllers/bannerController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { upload, processUploads } from '../middleware/upload.js';

const router = express.Router();

router.get('/', listBanners);
router.post('/', protect, adminOnly, upload.single('image'), processUploads, createBanner);
router.put('/:id', protect, adminOnly, upload.single('image'), processUploads, updateBanner);
router.delete('/:id', protect, adminOnly, deleteBanner);

export default router;
