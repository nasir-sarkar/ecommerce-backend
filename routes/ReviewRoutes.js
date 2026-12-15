import express from 'express';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import {
  getReviewsBySeller,
  createReview,
  deleteReview,
} from '../controllers/ReviewController.js';

const router = express.Router();

router.get('/:sellerName', getReviewsBySeller);
router.post('/',           createReview);
router.delete('/:id',      verifyToken, requireAdmin, deleteReview);

export default router;