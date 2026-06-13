import { Router } from 'express';
import { grievanceController } from '../controllers/grievanceController';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { validate } from '../middleware/validate';
import { auditLog } from '../middleware/auditLog';
import { activityLog } from '../middleware/activityLog';
import { trackRateLimiter } from '../middleware/security';
import {
  submitGrievanceSchema, searchGrievanceSchema, updateStatusSchema,
  assignGrievanceSchema, commentSchema, feedbackSchema,
} from '../validators/schemas';
import { UserRole } from '../types';

const router = Router();

// Public track — rate limited, minimal data returned
router.get('/track/:number', trackRateLimiter, activityLog('TRACK_GRIEVANCE', 'Grievance'), grievanceController.track);

router.use(authenticate);

router.post('/', authorize(UserRole.CITIZEN), validate(submitGrievanceSchema), activityLog('SUBMIT_GRIEVANCE', 'Grievance'), grievanceController.submit);
router.get('/search', validate(searchGrievanceSchema, 'query'), grievanceController.search);
router.get('/:id', grievanceController.getById);
router.get('/:id/acknowledgement', activityLog('DOWNLOAD_ACKNOWLEDGEMENT', 'Grievance'), grievanceController.downloadAcknowledgement);
router.post('/:id/attachments', upload.single('file'), activityLog('UPLOAD_ATTACHMENT', 'Grievance'), grievanceController.uploadAttachment);
router.post('/:id/comments', validate(commentSchema), activityLog('ADD_COMMENT', 'Grievance'), grievanceController.addComment);
router.post('/:id/feedback', authorize(UserRole.CITIZEN), validate(feedbackSchema), activityLog('SUBMIT_FEEDBACK', 'Grievance'), grievanceController.submitFeedback);
router.post('/:id/reopen', authorize(UserRole.CITIZEN), activityLog('REOPEN_GRIEVANCE', 'Grievance'), grievanceController.reopen);
router.put('/:id/assign', authorize(UserRole.NODAL_OFFICER, UserRole.DISTRICT_ADMIN), validate(assignGrievanceSchema), auditLog('ASSIGN', 'Grievance'), grievanceController.assign);
router.put('/:id/status', authorize(UserRole.DEPARTMENT_OFFICER, UserRole.NODAL_OFFICER, UserRole.DISTRICT_ADMIN), validate(updateStatusSchema), auditLog('UPDATE_STATUS', 'Grievance'), grievanceController.updateStatus);
router.put('/:id/escalate', authorize(UserRole.NODAL_OFFICER, UserRole.DISTRICT_ADMIN), auditLog('ESCALATE', 'Grievance'), grievanceController.escalate);

export default router;
