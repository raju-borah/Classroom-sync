import { Router } from 'express';
import { getSessionChat, postMessage } from '../controllers/chat';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/:sessionId', getSessionChat);
router.post('/:sessionId', postMessage);

export default router;
