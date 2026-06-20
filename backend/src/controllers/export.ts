import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import { prisma } from '../server';
import { AuthRequest } from '../middleware/auth';

export const exportSessionSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const sessionId = req.params.sessionId as string;

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        participants: { include: { user: true } },
        sharedNotes: true,
        polls: { include: { options: { include: { votes: true } } } },
        messages: true,
        reactions: true,
      }
    });

    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }

    if (session.hostId !== req.user?.id) {
      res.status(403).json({ error: 'Only the host can export the session summary' });
      return;
    }

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=session-summary-${session.sessionCode}.pdf`);

    doc.pipe(res);

    // Title
    doc.fontSize(20).text(`Session Summary: ${session.title}`, { align: 'center' });
    doc.moveDown();

    // Time
    doc.fontSize(12).text(`Started At: ${session.startedAt.toLocaleString()}`);
    if (session.endedAt) {
      doc.text(`Ended At: ${session.endedAt.toLocaleString()}`);
    } else {
      doc.text(`Status: Ongoing`);
    }
    doc.moveDown();

    // Participants
    doc.fontSize(16).text(`Participants (${session.participants.length})`, { underline: true });
    doc.fontSize(12);
    session.participants.forEach(p => {
      doc.text(`- ${p.user.name} (${p.user.email}) - Joined: ${p.joinedAt.toLocaleString()}`);
    });
    doc.moveDown();

    // Notes Content
    doc.fontSize(16).text('Shared Notes', { underline: true });
    doc.fontSize(12);
    const firstNote = session.sharedNotes[0];
    if (firstNote) {
      doc.text(firstNote.content);
    } else {
      doc.text('No notes recorded.');
    }
    doc.moveDown();

    // Poll Results
    doc.fontSize(16).text('Poll Results', { underline: true });
    doc.fontSize(12);
    if (session.polls.length > 0) {
      session.polls.forEach(poll => {
        doc.text(`Q: ${poll.question}`);
        poll.options.forEach(opt => {
          doc.text(`  - ${opt.label}: ${opt.votes.length} votes`);
        });
        doc.moveDown();
      });
    } else {
      doc.text('No polls created.');
      doc.moveDown();
    }

    // Chat Statistics
    doc.fontSize(16).text('Chat Statistics', { underline: true });
    doc.fontSize(12).text(`Total Messages: ${session.messages.length}`);
    doc.moveDown();

    // Feedback Statistics
    doc.fontSize(16).text('Feedback Statistics', { underline: true });
    doc.fontSize(12);
    const feedbackCounts: Record<string, number> = {};
    session.reactions.forEach(r => {
      feedbackCounts[r.reaction] = (feedbackCounts[r.reaction] || 0) + 1;
    });
    
    if (Object.keys(feedbackCounts).length > 0) {
      Object.entries(feedbackCounts).forEach(([reaction, count]) => {
        doc.text(`${reaction}: ${count}`);
      });
    } else {
      doc.text('No feedback recorded.');
    }

    doc.end();
  } catch (error) {
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};
