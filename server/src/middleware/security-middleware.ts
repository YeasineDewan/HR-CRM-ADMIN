import { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import crypto from 'crypto';

// Generate CSP nonce for each request
export const cspNonce = (req: Request, res: Response, next: NextFunction) => {
  // Generate a new nonce value for each request
  const nonce = crypto.randomBytes(16).toString('base64');
  
  // Attach to request object
  (req as any).cspNonce = nonce;
  
  // Set CSP header with nonce
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'self'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'self';`
  );
  
  next();
};

// Enhanced security headers
export const securityHeaders = [
  // Standard helmet middleware
  helmet(),
  
  // Custom headers
  (req: Request, res: Response, next: NextFunction) => {
    // HSTS header
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    );
    
    // X-Frame-Options
    res.setHeader('X-Frame-Options', 'DENY');
    
    // X-Content-Type-Options
    res.setHeader('X-Content-Type-Options', 'nosniff');
    
    // Referrer-Policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // Permissions-Policy
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), interest-cohort=()'
    );
    
    next();
  },
];
