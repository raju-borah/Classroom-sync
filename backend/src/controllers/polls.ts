import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../server';
import { AuthRequest } from '../middleware/auth';

const createPollSchema = z.object({
  sessionId: z.string(),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2)
});

const votePollSchema = z.object({
  pollId: z.string(),
  optionId: z.string()
});

export const createPoll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) return;
    const { sessionId, question, options } = createPollSchema.parse(req.body);

    const session = await prisma.session.findUnique({ where: { id: sessionId } });
    if (!session || session.hostId !== req.user.id) {
      res.status(403).json({ error: 'Only the host can create polls for this session' });
      return;
    }

    const activePollsCount = await prisma.poll.count({ where: { sessionId, isActive: true } });
    if (activePollsCount > 0) {
      res.status(400).json({ error: 'Please end the active poll before creating a new one.' });
      return;
    }

    const poll = await prisma.poll.create({
      data: {
        sessionId,
        question,
        options: {
          create: options.map(label => ({ label }))
        }
      },
      include: {
        options: true
      }
    });

    res.status(201).json(poll);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

export const endPoll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) return;
    const pollId = req.params.pollId as string;

    const poll = await prisma.poll.findUnique({ where: { id: pollId }, include: { session: true } });
    if (!poll || poll.session.hostId !== req.user.id) {
      res.status(403).json({ error: 'Not authorized to end this poll' });
      return;
    }

    const updated = await prisma.poll.update({
      where: { id: pollId },
      data: { isActive: false }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const votePoll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) return;
    const { pollId, optionId } = votePollSchema.parse(req.body);

    const poll = await prisma.poll.findUnique({ where: { id: pollId } });
    if (!poll || !poll.isActive) {
      res.status(400).json({ error: 'Poll is not active or does not exist' });
      return;
    }

    const vote = await prisma.pollVote.create({
      data: {
        pollId,
        optionId,
        userId: req.user.id
      }
    });

    res.status(201).json(vote);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues });
    } else if (error.code === 'P2002') {
      res.status(400).json({ error: 'You have already voted on this poll' });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

export const getSessionPolls = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const polls = await prisma.poll.findMany({
      where: { sessionId: req.params.sessionId as string },
      include: {
        options: {
          include: {
            votes: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(polls);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
