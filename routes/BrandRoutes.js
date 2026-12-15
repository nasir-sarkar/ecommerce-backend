import express from 'express'
import { verifyToken, requireAdmin } from '../middleware/auth.js'
import {
  getBrands,
  getAllBrandConfigs,
  createBrandConfig,
  updateBrandConfig,
  deleteBrandConfig
} from '../controllers/BrandController.js'

const router = express.Router()

// Public routes
router.get('/active', getBrands)

// Admin routes
router.get('/', getAllBrandConfigs)
router.post('/', verifyToken, requireAdmin, createBrandConfig)
router.put('/:id', verifyToken, requireAdmin, updateBrandConfig)
router.delete('/:id', verifyToken, requireAdmin, deleteBrandConfig)

export default router