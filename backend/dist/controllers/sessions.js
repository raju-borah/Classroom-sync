"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endSession = exports.joinSession = exports.getSessionById = exports.getSessions = exports.createSession = void 0;
const zod_1 = require("zod");
const server_1 = require("../server");
const createSessionSchema = zod_1.z.object({
    title: zod_1.z.string().min(1)
});
const joinSessionSchema = zod_1.z.object({
    sessionCode: zod_1.z.string().min(1)
});
const createSession = async (req, res) => {
    try {
        if (!req.user)
            return;
        const { title } = createSessionSchema.parse(req.body);
        const sessionCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        const session = await server_1.prisma.session.create({
            data: {
                title,
                sessionCode,
                hostId: req.user.id,
            }
        });
        res.status(201).json(session);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: error.issues });
        }
        else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
};
exports.createSession = createSession;
const getSessions = async (req, res) => {
    try {
        if (!req.user)
            return;
        let sessions;
        if (req.user.role === 'TEACHER') {
            sessions = await server_1.prisma.session.findMany({ where: { hostId: req.user.id }, orderBy: { createdAt: 'desc' } });
        }
        else {
            sessions = await server_1.prisma.session.findMany({
                where: { participants: { some: { userId: req.user.id } } },
                orderBy: { createdAt: 'desc' }
            });
        }
        res.json(sessions);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getSessions = getSessions;
const getSessionById = async (req, res) => {
    try {
        const session = await server_1.prisma.session.findUnique({
            where: { id: req.params.id },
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
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getSessionById = getSessionById;
const joinSession = async (req, res) => {
    try {
        if (!req.user)
            return;
        const { sessionCode } = joinSessionSchema.parse(req.body);
        const session = await server_1.prisma.session.findUnique({ where: { sessionCode } });
        if (!session) {
            res.status(404).json({ error: 'Session not found' });
            return;
        }
        if (session.status !== 'ACTIVE') {
            res.status(400).json({ error: 'Session has ended' });
            return;
        }
        await server_1.prisma.sessionParticipant.upsert({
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
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: error.issues });
        }
        else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
};
exports.joinSession = joinSession;
const endSession = async (req, res) => {
    try {
        if (!req.user)
            return;
        const session = await server_1.prisma.session.findUnique({ where: { id: req.params.id } });
        if (!session) {
            res.status(404).json({ error: 'Session not found' });
            return;
        }
        if (session.hostId !== req.user.id) {
            res.status(403).json({ error: 'Only the host can end the session' });
            return;
        }
        const updatedSession = await server_1.prisma.session.update({
            where: { id: req.params.id },
            data: { status: 'ENDED', endedAt: new Date() }
        });
        res.json(updatedSession);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.endSession = endSession;
//# sourceMappingURL=sessions.js.map