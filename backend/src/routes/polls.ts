import { Router } from 'express';
import { createPoll, votePoll, getSessionPolls, endPoll } from '../controllers/polls';
import { authenticate, requireTeacher } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', requireTeacher, createPoll);
router.post('/vote', votePoll);
router.post('/:pollId/end', requireTeacher, endPoll);
router.get('/:sessionId', getSessionPolls);

export default router;
