import { Router } from 'express';
import { exportSessionSummary } from '../controllers/export';
import { authenticate, requireTeacher } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/:sessionId', requireTeacher, exportSessionSummary);

export default router;
