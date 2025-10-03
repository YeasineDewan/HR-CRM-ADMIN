import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/user-model.js';
import { ApiError } from '../utils/api-error.js';
import { verifyToken } from '../services/auth-service.js';

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      user?: any;
      jti?: string;
    }
  }
}

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return next(new ApiError('Authentication required', 401));
    }
    
    // Verify token
    const { user, jti } = await verifyToken(token);
    
    // Attach user and jti to request
    req.user = user;
    req.jti = jti;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    return next(new ApiError('Invalid token', 401));
  }
};

export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError('Authentication required', 401));
    }
    
    if (!roles.includes(req.user.role)) {
      return next(new ApiError('Not authorized to access this resource', 403));
    }
    
    next();
  };
};
