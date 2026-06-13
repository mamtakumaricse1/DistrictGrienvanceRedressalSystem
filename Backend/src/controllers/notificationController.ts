import { Response, NextFunction } from 'express';
import { Notification } from '../models';
import { AuthRequest } from '../types';
import { parseIdParam } from '../utils/params';

export const notificationController = {
  async getNotifications(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const notifications = await Notification.findAll({
        where: { UserId: req.user!.userId },
        order: [['SentAt', 'DESC']],
        limit: 50,
      });
      res.json({ success: true, data: notifications });
    } catch (error) { next(error); }
  },

  async markAsRead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await Notification.update(
        { IsRead: true },
        { where: { NotificationId: parseIdParam(req.params.id), UserId: req.user!.userId } }
      );
      res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) { next(error); }
  },

  async markAllAsRead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await Notification.update({ IsRead: true }, { where: { UserId: req.user!.userId, IsRead: false } });
      res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) { next(error); }
  },
};
