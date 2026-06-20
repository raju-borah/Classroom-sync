"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postMessage = exports.getSessionChat = void 0;
const server_1 = require("../server");
const getSessionChat = async (req, res) => {
    try {
        const sessionId = req.params.sessionId;
        const messages = await server_1.prisma.chatMessage.findMany({
            where: { sessionId },
            include: {
                user: { select: { id: true, name: true, role: true } }
            },
            orderBy: { createdAt: 'asc' }
        });
        res.json(messages);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getSessionChat = getSessionChat;
const zod_1 = require("zod");
const postMessageSchema = zod_1.z.object({
    message: zod_1.z.string().min(1)
});
const postMessage = async (req, res) => {
    try {
        if (!req.user)
            return;
        const sessionId = req.params.sessionId;
        const { message } = postMessageSchema.parse(req.body);
        const chatMessage = await server_1.prisma.chatMessage.create({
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
exports.postMessage = postMessage;
//# sourceMappingURL=chat.js.map