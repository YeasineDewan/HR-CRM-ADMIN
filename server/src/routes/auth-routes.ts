import express from 'express';
import { login, refresh, logout, verifyMfa, setupMfa, enableMfa, disableMfa } from '../controllers/auth-controller.js';
import { requireAuth } from '../middleware/auth-middleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/verify-mfa', verifyMfa);
router.post('/refresh', refresh);
router.post('/logout', logout);

// MFA routes (protected)
router.post('/setup-mfa', requireAuth, setupMfa);
router.post('/enable-mfa', requireAuth, enableMfa);
router.post('/disable-mfa', requireAuth, disableMfa);

export default router;
