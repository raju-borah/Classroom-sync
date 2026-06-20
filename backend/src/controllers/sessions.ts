import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../server';
import { AuthRequest } from '../middleware/auth';

const createSessionSchema = z.object({
  title: z.string().min(1)
});

const joinSessionSchema = z.object({
  sessionCode: z.string().min(1)
});

export const createSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) return;
    const { title } = createSessionSchema.parse(req.body);
    const sessionCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const session = await prisma.session.create({
      data: {
        title,
        sessionCode,
        hostId: req.user.id,
      }
    });
    res.status(201).json(session);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

export const getSessions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) return;
    let sessions;
    if (req.user.role === 'TEACHER') {
      sessions = await prisma.session.findMany({ where: { hostId: req.user.id }, orderBy: { createdAt: 'desc' } });
    } else {
      sessions = await prisma.session.findMany({
        where: { participants: { some: { userId: req.user.id } } },
        orderBy: { createdAt: 'desc' }
      });
    }
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSessionById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const session = await prisma.session.findUnique({
      where: { id: req.params.id as string },
      include: {
        participants: { include: { user: { select: { id: true, name: true, role: true } } } },
        sharedNotes: true,
        polls: { include: { options: { include: { votes: true } } } },
      }
    });
    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const joinSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) return;
    const { sessionCode } = joinSessionSchema.parse(req.body);

    const session = await prisma.session.findUnique({ where: { sessionCode } });
    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }

    if (session.status !== 'ACTIVE') {
      res.status(400).json({ error: 'Session has ended' });
      return;
    }

    await prisma.sessionParticipant.upsert({
      where: {
        sessionId_userId: { sessionId: session.id, userId: req.user.id }
      },
      update: {},
      create: {
        sessionId: session.id,
        userId: req.user.id
      }
    });

    res.json(session);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

export const endSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) return;
    const session = await prisma.session.findUnique({ where: { id: req.params.id as string } });
    
    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }

    if (session.hostId !== req.user.id) {
      res.status(403).json({ error: 'Only the host can end the session' });
      return;
    }

    const updatedSession = await prisma.session.update({
      where: { id: req.params.id as string },
      data: { status: 'ENDED', endedAt: new Date() }
    });

    res.json(updatedSession);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
