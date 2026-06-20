"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSessionPolls = exports.votePoll = exports.createPoll = void 0;
const zod_1 = require("zod");
const server_1 = require("../server");
const createPollSchema = zod_1.z.object({
    sessionId: zod_1.z.string(),
    question: zod_1.z.string().min(1),
    options: zod_1.z.array(zod_1.z.string().min(1)).min(2)
});
const votePollSchema = zod_1.z.object({
    pollId: zod_1.z.string(),
    optionId: zod_1.z.string()
});
const createPoll = async (req, res) => {
    try {
        if (!req.user)
            return;
        const { sessionId, question, options } = createPollSchema.parse(req.body);
        const session = await server_1.prisma.session.findUnique({ where: { id: sessionId } });
        if (!session || session.hostId !== req.user.id) {
            res.status(403).json({ error: 'Only the host can create polls for this session' });
            return;
        }
        const poll = await server_1.prisma.poll.create({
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
exports.createPoll = createPoll;
const votePoll = async (req, res) => {
    try {
        if (!req.user)
            return;
        const { pollId, optionId } = votePollSchema.parse(req.body);
        const poll = await server_1.prisma.poll.findUnique({ where: { id: pollId } });
        if (!poll || !poll.isActive) {
            res.status(400).json({ error: 'Poll is not active or does not exist' });
            return;
        }
        const vote = await server_1.prisma.pollVote.create({
            data: {
                pollId,
                optionId,
                userId: req.user.id
            }
        });
        res.status(201).json(vote);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: error.issues });
        }
        else if (error.code === 'P2002') {
            res.status(400).json({ error: 'You have already voted on this poll' });
        }
        else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
};
exports.votePoll = votePoll;
const getSessionPolls = async (req, res) => {
    try {
        const polls = await server_1.prisma.poll.findMany({
            where: { sessionId: req.params.sessionId },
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
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getSessionPolls = getSessionPolls;
//# sourceMappingURL=polls.js.map