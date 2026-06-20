"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const chat_1 = require("../controllers/chat");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/:sessionId', chat_1.getSessionChat);
router.post('/:sessionId', chat_1.postMessage);
exports.default = router;
//# sourceMappingURL=chat.js.map