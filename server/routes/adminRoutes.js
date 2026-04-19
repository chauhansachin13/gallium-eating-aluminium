import { Router } from 'express';
import { getDashboardStats, updateComplaintStatus } from '../controllers/adminController.js';

const router = Router();

router.get('/stats',                       getDashboardStats);
router.patch('/complaints/:id/status',     updateComplaintStatus);

export default router;
