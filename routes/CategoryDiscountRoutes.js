import express from 'express';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import {
  getCategoryDiscounts,
  getCategoriesWithStats,
  createCategoryDiscount,
  removeCategoryDiscount,
  toggleCategoryDiscount
} from '../controllers/CategoryDiscountController.js';

const router = express.Router();

router.get('/', getCategoryDiscounts);
router.get('/categories-with-stats', getCategoriesWithStats);
router.post('/', verifyToken, requireAdmin, createCategoryDiscount);
router.delete('/:id', verifyToken, requireAdmin, removeCategoryDiscount);
router.put('/:id/toggle', verifyToken, requireAdmin, toggleCategoryDiscount);

export default router;