import express from 'express';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/BlogCategoryController.js';

const router = express.Router();

router.get('/',     getAllCategories);
router.post('/',    verifyToken, requireAdmin, createCategory);
router.put('/:id',  verifyToken, requireAdmin, updateCategory);
router.delete('/:id', verifyToken, requireAdmin, deleteCategory);

export default router;