import { Router } from 'express';
import { reportController } from '../controllers/reportController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate, authorize(UserRole.DEPARTMENT_OFFICER, UserRole.NODAL_OFFICER, UserRole.DISTRICT_ADMIN));

router.get('/:type/pdf', reportController.downloadPdf);
router.get('/:type/excel', reportController.downloadExcel);

export default router;
