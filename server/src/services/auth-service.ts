import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { authenticator } from 'otplib';
import { User } from '../models/user-model.js';
import { storeToken, revokeToken, checkToken } from './redis-service.js';
import { ApiError } from '../utils/api-error.js';
import { logger } from '../utils/logger.js';

// Generate JWT tokens
export const generateTokens = async (userId: string) => {
  // Generate unique JWT IDs
  const accessJti = crypto.randomBytes(16).toString('hex');
  const refreshJti = crypto.randomBytes(16).toString('hex');
  
  // Set expiry times
  const accessExpiresIn = process.env.JWT_ACCESS_EXPIRY || '15m';
  const refreshExpiresIn = process.env.JWT_REFRESH_EXPIRY || '7d';
  
  // Calculate expiry in seconds for Redis
  const accessExpirySeconds = getExpirySeconds(accessExpiresIn);
  const refreshExpirySeconds = getExpirySeconds(refreshExpiresIn);
  
  // Generate tokens
  const accessToken = jwt.sign(
    { id: userId, jti: accessJti },
    process.env.JWT_SECRET as string,
    { expiresIn: accessExpiresIn }
  );
  
  const refreshToken = jwt.sign(
    { id: userId, jti: refreshJti },
    process.env.JWT_SECRET as string,
    { expiresIn: refreshExpiresIn }
  );
  
  // Store tokens in Redis
  await storeToken(accessJti, userId, accessExpirySeconds);
  await storeToken(refreshJti, userId, refreshExpirySeconds);
  
  return { accessToken, refreshToken };
};

// Verify JWT token
export const verifyToken = async (token: string) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string; jti: string };
    
    // Check if token is in Redis (not revoked)
    const storedUserId = await checkToken(decoded.jti);
    if (!storedUserId) {
      throw new ApiError('Token has been revoked', 401);
    }
    
    // Check if user exists and is active
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user || !user.active) {
      throw new ApiError('User not found or inactive', 401);
    }
    
    return { user, jti: decoded.jti };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw new ApiError('Token expired', 401);
    }
    throw new ApiError('Invalid token', 401);
  }
};

// Revoke all tokens for a user
export const revokeAllUserTokens = async (userId: string) => {
  // In a real implementation, you would need to track all tokens issued to a user
  // For simplicity, we're not implementing this fully
  logger.info(`Revoking all tokens for user ${userId}`);
};

// Generate MFA secret
export const generateMfaSecret = () => {
  return authenticator.generateSecret();
};

// Verify MFA token
export const verifyMfaToken = (token: string, secret: string) => {
  return authenticator.verify({ token, secret });
};

// Helper function to convert JWT expiry time to seconds
function getExpirySeconds(expiresIn: string): number {
  const unit = expiresIn.slice(-1);
  const value = parseInt(expiresIn.slice(0, -1));
  
  switch (unit) {
    case 's':
      return value;
    case 'm':
      return value * 60;
    case 'h':
      return value * 60 * 60;
    case 'd':
      return value * 24 * 60 * 60;
    default:
      return 3600; // Default to 1 hour
  }
}
