import express from 'express';
import { listUsers, getUser, toggleBlock } from '../controllers/userController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, adminOnly);

router.get('/', listUsers);
router.get('/:id', getUser);
router.put('/:id/block', toggleBlock);

export default router;
