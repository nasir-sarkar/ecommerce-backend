import express from 'express';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import {
  getProductReviews,
  createProductReview,
  getAllProductReviewsForAdmin,
  getProductReviewsForAdmin,
  createCustomReview,
  deleteReview,
} from '../controllers/ProductReviewController.js';

const router = express.Router();

// Public / customer
router.get('/:productId', getProductReviews);
router.post('/', verifyToken, createProductReview);

// Admin routes (protected)
router.get('/admin/all-reviews', verifyToken, requireAdmin, getAllProductReviewsForAdmin);
router.get('/admin/product/:productId', verifyToken, requireAdmin, getProductReviewsForAdmin);
router.post('/admin/custom', verifyToken, requireAdmin, createCustomReview);
router.delete('/admin/:reviewId', verifyToken, requireAdmin, deleteReview);

export default router;