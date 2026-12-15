import express from 'express';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import {
  getHome,
  updateHome,
  updateHeadlineBanner,
  updateHeroBanners,
  updateFlashDealBanner,
  updateHotCategories,
  updateFeaturedCategories,
  updatePromotionBanners,
  updateShopsLongBanner,
} from '../controllers/HomeController.js';

const router = express.Router();

router.get('/',                        getHome);
router.put('/',                        verifyToken, requireAdmin, updateHome);
router.patch('/headline-banner',       verifyToken, requireAdmin, updateHeadlineBanner);
router.patch('/hero-banners',          verifyToken, requireAdmin, updateHeroBanners);
router.patch('/flash-deal-banner',     verifyToken, requireAdmin, updateFlashDealBanner);
router.patch('/hot-categories',        verifyToken, requireAdmin, updateHotCategories);
router.patch('/featured-categories',   verifyToken, requireAdmin, updateFeaturedCategories);
router.patch('/promotion-banners',     verifyToken, requireAdmin, updatePromotionBanners);
router.patch('/shops-long-banner',     verifyToken, requireAdmin, updateShopsLongBanner);

export default router;