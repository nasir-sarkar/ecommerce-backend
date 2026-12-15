import express from 'express';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import {
  getFlashSale,
  updateFlashSale,
  updateBanner,
  addDeal,
  updateDeal,
  deleteDeal,
  getDealProducts,
  addProductToDeal,
  removeProductFromDeal,
  addSegment,
  updateSegment,
  deleteSegment,
  addProductToSegment,
  removeProductFromSegment,
  getSegmentProducts,
} from '../controllers/FlashSaleController.js';

const router = express.Router();


// Flash sale document
router.get('/',         getFlashSale);
router.put('/',         verifyToken, requireAdmin, updateFlashSale);
router.patch('/banner', verifyToken, requireAdmin, updateBanner);


// Deal cards
router.post('/deals',       verifyToken, requireAdmin, addDeal);
router.put('/deals/:id',    verifyToken, requireAdmin, updateDeal);
router.delete('/deals/:id', verifyToken, requireAdmin, deleteDeal);


// Deal products
router.get('/deals/:id/products',                getDealProducts);
router.post('/deals/:id/products',               verifyToken, requireAdmin, addProductToDeal);
router.delete('/deals/:id/products/:productId',  verifyToken, requireAdmin, removeProductFromDeal);


// Segments (backward compat)
router.post('/segments',                               verifyToken, requireAdmin, addSegment);
router.put('/segments/:segId',                         verifyToken, requireAdmin, updateSegment);
router.delete('/segments/:segId',                      verifyToken, requireAdmin, deleteSegment);
router.get('/segments/:segId/products',                getSegmentProducts);
router.post('/segments/:segId/products',               verifyToken, requireAdmin, addProductToSegment);
router.delete('/segments/:segId/products/:productId',  verifyToken, requireAdmin, removeProductFromSegment);

export default router;