import { Response, NextFunction } from 'express';
import { grievanceService } from '../services/grievanceService';
import { GrievanceAttachment } from '../models';
import { AuthRequest, GrievanceStatusCode } from '../types';
import { AppError } from '../middleware/errorHandler';
import { parseIdParam, parseStringParam } from '../utils/params';

export const grievanceController = {
  async submit(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const grievance = await grievanceService.submit(req.body, req.user!.userId);
      res.status(201).json({ success: true, message: 'Grievance submitted successfully', data: grievance });
    } catch (error) { next(error); }
  },

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const grievance = await grievanceService.getById(parseIdParam(req.params.id), req.user!);
      res.json({ success: true, data: grievance });
    } catch (error) { next(error); }
  },

  async search(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await grievanceService.search(req.query as never, req.user!);
      res.json({ success: true, ...result });
    } catch (error) { next(error); }
  },

  async assign(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { departmentId, officerId } = req.body;
      const grievance = await grievanceService.assign(parseIdParam(req.params.id), departmentId, officerId, req.user!.userId);
      res.json({ success: true, message: 'Grievance assigned', data: grievance });
    } catch (error) { next(error); }
  },

  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { statusCode, remark } = req.body;
      const grievance = await grievanceService.updateStatus(
        parseIdParam(req.params.id),
        statusCode as GrievanceStatusCode,
        req.user!,
        remark
      );
      res.json({ success: true, message: 'Status updated', data: grievance });
    } catch (error) { next(error); }
  },

  async addComment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { comment, isInternal } = req.body;
      const result = await grievanceService.addComment(parseIdParam(req.params.id), req.user!, comment, isInternal);
      res.status(201).json({ success: true, data: result });
    } catch (error) { next(error); }
  },

  async reopen(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const grievance = await grievanceService.reopen(parseIdParam(req.params.id), req.user!.userId, req.body.reason);
      res.json({ success: true, message: 'Grievance reopened', data: grievance });
    } catch (error) { next(error); }
  },

  async submitFeedback(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const feedback = await grievanceService.submitFeedback(parseIdParam(req.params.id), req.user!.userId, req.body);
      res.json({ success: true, message: 'Feedback submitted', data: feedback });
    } catch (error) { next(error); }
  },

  async escalate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { escalatedTo, level, reason } = req.body;
      const grievance = await grievanceService.escalate(parseIdParam(req.params.id), escalatedTo, level, reason);
      res.json({ success: true, message: 'Grievance escalated', data: grievance });
    } catch (error) { next(error); }
  },

  async track(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const grievance = await grievanceService.trackByNumber(parseStringParam(req.params.number));
      res.json({ success: true, data: grievance });
    } catch (error) { next(error); }
  },

  async uploadAttachment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.file) throw new AppError('No file uploaded', 400);
      const grievanceId = parseIdParam(req.params.id);
      await grievanceService.assertAccessForUpload(grievanceId, req.user!);

      const attachment = await GrievanceAttachment.create({
        GrievanceId: grievanceId,
        UploadedBy: req.user!.userId,
        FileName: req.file.filename,
        OriginalName: req.file.originalname,
        FilePath: req.file.path,
        FileSize: req.file.size,
        MimeType: req.file.mimetype,
        AttachmentType: req.body.attachmentType || 'SUPPORTING',
      });
      res.status(201).json({ success: true, data: attachment });
    } catch (error) { next(error); }
  },

  async downloadAcknowledgement(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const grievance = await grievanceService.getById(parseIdParam(req.params.id), req.user!);
      res.json({
        success: true,
        data: {
          grievanceNumber: grievance.GrievanceNumber,
          subject: grievance.Subject,
          submittedAt: grievance.SubmittedAt,
          message: 'Your grievance has been registered successfully.',
        },
      });
    } catch (error) { next(error); }
  },
};
