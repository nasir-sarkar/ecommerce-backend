import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import BlogCategory from '../models/BlogCategory.js';


// GET /api/blogs
export const getBlogs = async (req, res) => {
  try {
    const {
      category,
      tag,
      search,
      sortBy = 'newest',
      page = 1,
      limit = 9,
      admin = 'false'
    } = req.query;

    // admin=true shows all blogs including drafts (for admin panel)
    const filter = admin === 'true' ? {} : { isPublished: true };

    if (category) filter.category = category;
    if (tag) filter.tags = { $in: [tag] };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const sortMap = {
      newest: { publishedAt: -1 },
      oldest: { publishedAt: 1 },
      'most-viewed': { views: -1 },
      'most-liked': { likes: -1 }
    };
    const sort = sortMap[sortBy] || { publishedAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Blog.countDocuments(filter);

    const blogs = await Blog.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      blogs,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// GET /api/blogs/:id
export const getBlogById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const blog = await Blog.findById(req.params.id);

    if (!blog || !blog.isPublished) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    await blog.incrementViews();

    const relatedBlogs = await Blog.find({
      _id: { $ne: blog._id },
      category: blog.category,
      isPublished: true
    })
      .sort({ publishedAt: -1 })
      .limit(3);

    res.json({ blog, relatedBlogs });
  } catch (err) {
    console.error('getBlogById error:', err);
    res.status(500).json({ message: err.message });
  }
};


// GET /api/blogs/slug/:slug
export const getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, isPublished: true });

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    await blog.incrementViews();

    const relatedBlogs = await Blog.find({
      _id: { $ne: blog._id },
      category: blog.category,
      isPublished: true
    })
      .sort({ publishedAt: -1 })
      .limit(3);

    res.json({ blog, relatedBlogs });
  } catch (err) {
    console.error('getBlogBySlug error:', err);
    res.status(500).json({ message: err.message });
  }
};


// GET /api/blogs/categories
export const getCategories = async (req, res) => {
  try {
    // Post-derived counts (from existing blog documents)
    const postCats = await Blog.aggregate([
      { $match: { category: { $exists: true, $ne: null } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = {};
    postCats.forEach(c => { countMap[c._id] = c.count; });

    // Standalone categories created via admin
    const standaloneCats = await BlogCategory.find().sort({ name: 1 });

    // Merge: standalone categories first, then any post-derived names not yet in standalone list
    const seen = new Set();
    const result = [];

    standaloneCats.forEach(cat => {
      seen.add(cat.name);
      result.push({ name: cat.name, count: countMap[cat.name] || 0 });
    });

    postCats.forEach(cat => {
      if (!seen.has(cat._id)) {
        result.push({ name: cat._id, count: cat.count });
      }
    });

    // Sort by count desc, then name asc
    result.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// GET /api/blogs/tags
export const getTags = async (req, res) => {
  try {
    const tags = await Blog.aggregate([
      { $match: { isPublished: true } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json(tags.map(tag => ({ name: tag._id, count: tag.count })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// GET /api/blogs/recent
export const getRecentBlogs = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    const recentBlogs = await Blog.find({ isPublished: true })
      .sort({ publishedAt: -1 })
      .limit(Number(limit))
      .select('title slug featuredImage category publishedAt');

    res.json(recentBlogs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// GET /api/blogs/popular
export const getPopularBlogs = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    const popularBlogs = await Blog.find({ isPublished: true })
      .sort({ views: -1, likes: -1 })
      .limit(Number(limit))
      .select('title slug featuredImage category views likes');

    res.json(popularBlogs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
