import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/user-model.js';
import { ApiError } from '../utils/api-error.js';
import { generateTokens, verifyToken, revokeAllUserTokens, generateMfaSecret, verifyMfaToken } from '../services/auth-service.js';
import { revokeToken } from '../services/redis-service.js';
import { AuditLog } from '../models/audit-log-model.js';

// Set refresh token in cookie
const setRefreshTokenCookie = (res: Response, token: string) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

// Login user
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return next(new ApiError('Invalid credentials', 401));
    }
    
    // Check if user is active
    if (!user.active) {
      return next(new ApiError('Account is inactive', 403));
    }
    
    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new ApiError('Invalid credentials', 401));
    }
    
    // Check if MFA is enabled
    if (user.mfaEnabled) {
      // Return a flag indicating MFA is required
      return res.json({
        mfaRequired: true,
        userId: user._id,
      });
    }
    
    // Generate tokens
    const { accessToken, refreshToken } = await generateTokens(user._id.toString());
    
    // Set refresh token cookie
    setRefreshTokenCookie(res, refreshToken);
    
    // Update last login time
    user.lastLogin = new Date();
    await user.save();
    
    // Log the login action
    await AuditLog.create({
      user: user._id,
      action: 'login',
      entity: {
        type: 'User',
        id: user._id,
      },
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    
    // Return user and access token
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mfaEnabled: user.mfaEnabled,
      },
      token: accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Verify MFA token
export const verifyMfa = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, token } = req.body;
    
    // Find user
    const user = await User.findById(userId);
    if (!user || !user.active) {
      return next(new ApiError('User not found or inactive', 401));
    }
    
    // Verify MFA token
    if (!user.mfaSecret) {
      return next(new ApiError('MFA not set up for this user', 400));
    }
    
    const isValid = verifyMfaToken(token, user.mfaSecret);
    if (!isValid) {
      return next(new ApiError('Invalid MFA token', 401));
    }
    
    // Generate tokens
    const { accessToken, refreshToken } = await generateTokens(user._id.toString());
    
    // Set refresh token cookie
    setRefreshTokenCookie(res, refreshToken);
    
    // Update last login time
    user.lastLogin = new Date();
    await user.save();
    
    // Log the login action
    await AuditLog.create({
      user: user._id,
      action: 'login_mfa',
      entity: {
        type: 'User',
        id: user._id,
      },
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    
    // Return user and access token
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mfaEnabled: user.mfaEnabled,
      },
      token: accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Setup MFA
export const setupMfa = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Ensure user is authenticated
    if (!req.user) {
      return next(new ApiError('Authentication required', 401));
    }
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return next(new ApiError('User not found', 404));
    }
    
    // Generate MFA secret
    const secret = generateMfaSecret();
    
    // Store secret temporarily (not enabled yet until verified)
    user.mfaSecret = secret;
    await user.save();
    
    res.json({ secret });
  } catch (error) {
    next(error);
  }
};

// Verify and enable MFA
export const enableMfa = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Ensure user is authenticated
    if (!req.user) {
      return next(new ApiError('Authentication required', 401));
    }
    
    const { token } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user || !user.mfaSecret) {
      return next(new ApiError('MFA setup not initiated', 400));
    }
    
    // Verify token
    const isValid = verifyMfaToken(token, user.mfaSecret);
    if (!isValid) {
      return next(new ApiError('Invalid MFA token', 401));
    }
    
    // Enable MFA
    user.mfaEnabled = true;
    await user.save();
    
    // Log the action
    await AuditLog.create({
      user: user._id,
      action: 'mfa_enabled',
      entity: {
        type: 'User',
        id: user._id,
      },
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    
    res.json({ success: true, message: 'MFA enabled successfully' });
  } catch (error) {
    next(error);
  }
};

// Disable MFA
export const disableMfa = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Ensure user is authenticated
    if (!req.user) {
      return next(new ApiError('Authentication required', 401));
    }
    
    const { token } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user || !user.mfaEnabled || !user.mfaSecret) {
      return next(new ApiError('MFA not enabled', 400));
    }
    
    // Verify token
    const isValid = verifyMfaToken(token, user.mfaSecret);
    if (!isValid) {
      return next(new ApiError('Invalid MFA token', 401));
    }
    
    // Disable MFA
    user.mfaEnabled = false;
    user.mfaSecret = undefined;
    await user.save();
    
    // Log the action
    await AuditLog.create({
      user: user._id,
      action: 'mfa_disabled',
      entity: {
        type: 'User',
        id: user._id,
      },
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    
    res.json({ success: true, message: 'MFA disabled successfully' });
  } catch (error) {
    next(error);
  }
};

// Refresh token
export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    
    if (!refreshToken) {
      return next(new ApiError('Refresh token not found', 401));
    }
    
    // Verify refresh token
    const { user, jti } = await verifyToken(refreshToken);
    
    // Revoke the used refresh token
    await revokeToken(jti);
    
    // Generate new tokens
    const tokens = await generateTokens(user._id.toString());
    
    // Set new refresh token cookie
    setRefreshTokenCookie(res, tokens.refreshToken);
    
    // Return user and new access token
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mfaEnabled: user.mfaEnabled,
      },
      token: tokens.accessToken,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    next(new ApiError('Invalid refresh token', 401));
  }
};

// Logout user
export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    
    // If there's a refresh token, revoke it
    if (refreshToken) {
      try {
        const { jti } = await verifyToken(refreshToken);
        await revokeToken(jti);
      } catch (error) {
        // Ignore errors when verifying the token during logout
      }
    }
    
    // Clear the refresh token cookie
    res.clearCookie('refreshToken');
    
    // If user is authenticated, log the logout
    if (req.user) {
      await AuditLog.create({
        user: req.user._id,
        action: 'logout',
        entity: {
          type: 'User',
          id: req.user._id,
        },
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
    }
    
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};
