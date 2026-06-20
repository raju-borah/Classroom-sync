import { Router } from 'express';
import { createSession, getSessions, getSessionById, joinSession, endSession } from '../controllers/sessions';
import { authenticate, requireTeacher } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', requireTeacher, createSession);
router.get('/', getSessions);
router.get('/:id', getSessionById);
router.post('/join', joinSession);
router.post('/:id/end', requireTeacher, endSession);

export default router;
