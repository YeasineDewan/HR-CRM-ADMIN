// Add missing user-routes.ts file
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth-middleware.js';
import { User } from '../models/user-model.js';
import { ApiError } from '../utils/api-error.js';

const router = express.Router();

// Get all users (Admin only)
router.get('/', requireAuth, requireRole(['Admin']), async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    
    const query: any = {};
    
    // Search
    if (req.query.q) {
      query.$text = { $search: req.query.q as string };
    }
    
    // Role filter
    if (req.query.role) {
      query.role = req.query.role;
    }
    
    // Active filter
    if (req.query.active) {
      query.active = req.query.active === 'true';
    }
    
    const sort: any = {};
    if (req.query.sort) {
      const sortField = req.query.sort as string;
      const sortOrder = req.query.order === 'desc' ? -1 : 1;
      sort[sortField] = sortOrder;
    } else {
      sort.createdAt = -1;
    }
    
    const [users, totalCount] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      User.countDocuments(query),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    res.json({
      data: users,
      page,
      limit,
      totalCount,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

// Get user by ID (Admin only)
router.get('/:id', requireAuth, requireRole(['Admin']), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    
    if (!user) {
      return next(new ApiError('User not found', 404));
    }
    
    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Create user (Admin only)
router.post('/', requireAuth, requireRole(['Admin']), async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ApiError('User with this email already exists', 400));
    }
    
    // Hash password
    const passwordHash = await User.hashPassword(password);
    
    // Create user
    const user = await User.create({
      email,
      passwordHash,
      name,
      role,
      active: true,
    });
    
    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
    });
  } catch (error) {
    next(error);
  }
});

// Update user (Admin only)
router.patch('/:id', requireAuth, requireRole(['Admin']), async (req, res, next) => {
  try {
    const { name, email, role, active, password } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return next(new ApiError('User not found', 404));
    }
    
    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (active !== undefined) user.active = active;
    
    // Update password if provided
    if (password) {
      user.passwordHash = await User.hashPassword(password);
    }
    
    await user.save();
    
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
    });
  } catch (error) {
    next(error);
  }
});

// Delete user (Admin only)
router.delete('/:id', requireAuth, requireRole(['Admin']), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return next(new ApiError('User not found', 404));
    }
    
    // Prevent deleting self
    if (user._id.toString() === req.user._id.toString()) {
      return next(new ApiError('Cannot delete your own account', 400));
    }
    
    await User.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
