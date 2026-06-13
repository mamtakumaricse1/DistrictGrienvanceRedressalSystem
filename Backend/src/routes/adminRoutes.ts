import { Router } from 'express';
import { adminController } from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { auditLog } from '../middleware/auditLog';
import { createOfficerSchema, adminResetPasswordSchema, adminUpdateUserSchema } from '../validators/schemas';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);

router.get('/departments', adminController.getDepartments);
router.get('/categories', adminController.getCategories);
router.get('/roles', adminController.getRoles);

router.use(authorize(UserRole.DISTRICT_ADMIN, UserRole.NODAL_OFFICER));

router.get('/users', authorize(UserRole.DISTRICT_ADMIN), adminController.getUsers);
router.post('/users', authorize(UserRole.DISTRICT_ADMIN), validate(createOfficerSchema), auditLog('CREATE_USER', 'User'), adminController.createOfficer);
router.put('/users/:id', authorize(UserRole.DISTRICT_ADMIN), validate(adminUpdateUserSchema), auditLog('UPDATE_USER', 'User'), adminController.updateUser);
router.put('/users/:id/password', authorize(UserRole.DISTRICT_ADMIN), validate(adminResetPasswordSchema), auditLog('RESET_PASSWORD', 'User'), adminController.resetStaffPassword);
router.post('/departments', authorize(UserRole.DISTRICT_ADMIN), auditLog('CREATE_DEPARTMENT', 'Department'), adminController.createDepartment);
router.put('/departments/:id', authorize(UserRole.DISTRICT_ADMIN), auditLog('UPDATE_DEPARTMENT', 'Department'), adminController.updateDepartment);
router.post('/categories', authorize(UserRole.DISTRICT_ADMIN), auditLog('CREATE_CATEGORY', 'Category'), adminController.createCategory);
router.get('/sla', authorize(UserRole.DISTRICT_ADMIN), adminController.getSLAConfig);
router.put('/sla/:id', authorize(UserRole.DISTRICT_ADMIN), auditLog('UPDATE_SLA', 'SLAConfiguration'), adminController.updateSLAConfig);
router.get('/audit-logs', authorize(UserRole.DISTRICT_ADMIN), adminController.getAuditLogs);

export default router;
