import { Request, Response } from 'express';
import { prisma } from '../server';
import { AuthRequest } from '../middleware/auth';
import { z } from 'zod';

export const getSessionChat = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const sessionId = req.params.sessionId as string;

    const messages = await prisma.chatMessage.findMany({
      where: { sessionId },
      include: {
        user: { select: { id: true, name: true, role: true } }
      },
      orderBy: { createdAt: 'asc' }
    });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};


const postMessageSchema = z.object({
  message: z.string().min(1)
});

export const postMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) return;
    const sessionId = req.params.sessionId as string;
    const { message } = postMessageSchema.parse(req.body);

    const chatMessage = await prisma.chatMessage.create({
      data: {
        sessionId,
        userId: req.user.id,
        message
      },
      include: {
        user: { select: { id: true, name: true, role: true } }
      }
    });

    res.status(201).json(chatMessage);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};
