import express from 'express';
import { verifyToken, requireAdmin, requireSeller } from '../middleware/auth.js';
import {
  placeOrder,
  getUserOrders,
  getUserOrder,
  cancelUserOrder,
  reorderItems,
  getSellerOrders,
  updateOrderStatus,
  sellerDeleteOrder,
  sellerBulkDeleteOrders,
  adminGetAllOrders,
  adminGetOrder,
  adminUpdateOrderStatus,
  adminUpdatePaymentStatus,
  adminDeleteOrder,
  adminBulkDeleteOrders,
} from '../controllers/OrderController.js';

const router = express.Router();

// User routes
router.post('/',               verifyToken, placeOrder);
router.get('/my-orders',       verifyToken, getUserOrders);
router.get('/my-orders/:id',   verifyToken, getUserOrder);
router.post('/:id/cancel',     verifyToken, cancelUserOrder);
router.post('/:id/reorder',    verifyToken, reorderItems);

// Seller routes
router.get('/seller',       verifyToken, requireSeller, getSellerOrders);
router.patch('/:id/status', verifyToken, requireSeller, updateOrderStatus);
router.delete('/seller/bulk-delete', verifyToken, requireSeller, sellerBulkDeleteOrders);
router.delete('/:id/seller-delete',  verifyToken, requireSeller, sellerDeleteOrder);

// Admin routes
router.get('/admin/all',             verifyToken, requireAdmin, adminGetAllOrders);
router.get('/admin/:id',             verifyToken, requireAdmin, adminGetOrder);
router.patch('/admin/:id/status',    verifyToken, requireAdmin, adminUpdateOrderStatus);
router.patch('/admin/:id/payment',   verifyToken, requireAdmin, adminUpdatePaymentStatus);
router.delete('/admin/bulk-delete',  verifyToken, requireAdmin, adminBulkDeleteOrders);
router.delete('/admin/:id',          verifyToken, requireAdmin, adminDeleteOrder);

export default router;