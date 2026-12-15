import express from 'express';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import {
  getBlogs,
  getBlogById,
  getBlogBySlug,
  getCategories,
  getTags,
  getRecentBlogs,
  getPopularBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog
} from '../controllers/BlogController.js';

const router = express.Router();

// Static/named routes first
router.get('/categories', getCategories);
router.get('/tags', getTags);
router.get('/recent', getRecentBlogs);
router.get('/popular', getPopularBlogs);
router.get('/slug/:slug', getBlogBySlug);

// Dynamic routes
router.get('/', getBlogs);
router.get('/:id', getBlogById);

// Write routes
router.post('/', verifyToken, requireAdmin, createBlog);
router.put('/:id', verifyToken, requireAdmin, updateBlog);
router.delete('/:id', verifyToken, requireAdmin, deleteBlog);
router.post('/:id/like', likeBlog);

export default router;