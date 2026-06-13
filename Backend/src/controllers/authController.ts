import { Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { AuthRequest } from '../types';

export const authController = {
  async register(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body);
      res.status(201).json({ success: true, message: result.message, data: { userId: result.userId } });
    } catch (error) { next(error); }
  },

  async verifyOtp(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await authService.verifyOtp(req.body);
      res.json({ success: true, message: result.message });
    } catch (error) { next(error); }
  },

  async login(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { identifier, password } = req.body;
      const result = await authService.login(identifier, password);
      res.json({ success: true, message: 'Login successful', data: result });
    } catch (error) { next(error); }
  },

  async refreshToken(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      const tokens = await authService.refreshToken(refreshToken);
      res.json({ success: true, data: tokens });
    } catch (error) { next(error); }
  },

  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (req.user) await authService.logout(req.user.userId);
      res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) { next(error); }
  },

  async sendOtp(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await authService.sendOtp(req.body.mobile, req.body.email);
      res.json({ success: true, message: result.message });
    } catch (error) { next(error); }
  },
};
