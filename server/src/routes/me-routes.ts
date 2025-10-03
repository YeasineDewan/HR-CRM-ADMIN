// Add missing me-routes.ts file
import express from 'express';
import { requireAuth } from '../middleware/auth-middleware.js';
import { User } from '../models/user-model.js';
import { ApiError } from '../utils/api-error.js';

const router = express.Router();

// Get current user
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash');
    
    if (!user) {
      return next(new ApiError('User not found', 404));
    }
    
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    next(error);
  }
});

// Update current user
router.patch('/', requireAuth, async (req, res, next) => {
  try {
    const { name, email, currentPassword, password } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return next(new ApiError('User not found', 404));
    }
    
    // Update basic info
    if (name) user.name = name;
    if (email) user.email = email;
    
    // Update password if provided
    if (currentPassword && password) {
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return next(new ApiError('Current password is incorrect', 400));
      }
      
      user.passwordHash = await User.hashPassword(password);
    }
    
    await user.save();
    
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
