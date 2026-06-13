import { Router } from 'express';
import { authController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { activityLog } from '../middleware/activityLog';
import { loginRateLimiter, otpRateLimiter, registerRateLimiter } from '../middleware/security';
import { registerSchema, loginSchema, verifyOtpSchema } from '../validators/schemas';

const router = Router();

router.post('/register', registerRateLimiter, validate(registerSchema), activityLog('REGISTER', 'User'), authController.register);
router.post('/verify-otp', otpRateLimiter, validate(verifyOtpSchema), activityLog('VERIFY_OTP', 'User'), authController.verifyOtp);
router.post('/login', loginRateLimiter, validate(loginSchema), activityLog('LOGIN', 'User'), authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/send-otp', authenticate, otpRateLimiter, activityLog('SEND_OTP', 'User'), authController.sendOtp);
router.post('/logout', authenticate, activityLog('LOGOUT', 'User'), authController.logout);

export default router;
