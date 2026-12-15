import express from 'express';
import { verifyToken, requireAdmin, requireAdminOrSeller } from '../middleware/auth.js';
import {
  getProducts,
  getFilters,
  getCategoryStats,
  getBrandsByCategory,
  getProductById,
  createProduct,
  updateProduct,
  patchProduct,
  deleteProduct,
  migrateProducts,
} from '../controllers/ProductController.js';

const router = express.Router();

// Migration endpoint
router.post('/migrate', verifyToken, requireAdmin, migrateProducts);

// Static/named routes first (must come before /:id)
router.get('/filters',        getFilters);
router.get('/stats/category', getCategoryStats);
router.get('/brands',         getBrandsByCategory);
router.get('/brands/:category', getBrandsByCategory);

// Dynamic routes
router.get('/',    getProducts);
router.get('/:id', getProductById);

// Write routes
router.post('/',       verifyToken, requireAdminOrSeller, createProduct);
router.put('/:id',    verifyToken, requireAdminOrSeller, updateProduct);
router.patch('/:id',  verifyToken, requireAdminOrSeller, patchProduct);
router.delete('/:id', verifyToken, requireAdminOrSeller, deleteProduct);

export default router;