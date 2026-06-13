import { Response, NextFunction } from 'express';
import { adminService } from '../services/adminService';
import { AuthRequest } from '../types';
import { parseIdParam } from '../utils/params';

export const adminController = {
  async getUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getUsers(
        parseInt(req.query.page as string) || 1,
        parseInt(req.query.pageSize as string) || 20,
        req.query.role as string
      );
      res.json({ success: true, ...result });
    } catch (error) { next(error); }
  },

  async createOfficer(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await adminService.createOfficer(req.body);
      res.status(201).json({ success: true, message: 'Officer created', data: user });
    } catch (error) { next(error); }
  },

  async updateUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await adminService.updateUser(parseIdParam(req.params.id), req.body);
      res.json({ success: true, message: 'User updated', data: user });
    } catch (error) { next(error); }
  },

  async resetStaffPassword(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await adminService.resetStaffPassword(parseIdParam(req.params.id), req.body.password);
      res.json({ success: true, message: 'Password reset successfully' });
    } catch (error) { next(error); }
  },

  async getDepartments(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await adminService.getDepartments();
      res.json({ success: true, data });
    } catch (error) { next(error); }
  },

  async createDepartment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dept = await adminService.createDepartment(req.body);
      res.status(201).json({ success: true, data: dept });
    } catch (error) { next(error); }
  },

  async updateDepartment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dept = await adminService.updateDepartment(parseIdParam(req.params.id), req.body);
      res.json({ success: true, data: dept });
    } catch (error) { next(error); }
  },

  async getCategories(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await adminService.getCategories();
      res.json({ success: true, data });
    } catch (error) { next(error); }
  },

  async createCategory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const cat = await adminService.createCategory(req.body);
      res.status(201).json({ success: true, data: cat });
    } catch (error) { next(error); }
  },

  async getSLAConfig(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await adminService.getSLAConfig();
      res.json({ success: true, data });
    } catch (error) { next(error); }
  },

  async updateSLAConfig(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const sla = await adminService.updateSLAConfig(parseIdParam(req.params.id), req.body);
      res.json({ success: true, data: sla });
    } catch (error) { next(error); }
  },

  async getAuditLogs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getAuditLogs(
        parseInt(req.query.page as string) || 1,
        parseInt(req.query.pageSize as string) || 50
      );
      res.json({ success: true, ...result });
    } catch (error) { next(error); }
  },

  async getRoles(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await adminService.getRoles();
      res.json({ success: true, data });
    } catch (error) { next(error); }
  },
};
