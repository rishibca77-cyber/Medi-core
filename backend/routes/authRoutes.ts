import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  getAuthStatus,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
} from '../controllers/authController';
import { authenticateJwt } from '../middleware/authMiddleware';

const router = Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many authentication attempts. Please wait a few minutes and try again.',
    errors: [],
  },
});

router.get('/status', getAuthStatus);
router.post('/register', authRateLimiter, registerUser);
router.post('/login', authRateLimiter, loginUser);
router.post('/reset-password', authRateLimiter, resetPassword);
router.post('/logout', logoutUser);
router.get('/me', authenticateJwt, getCurrentUser);

export default router;
