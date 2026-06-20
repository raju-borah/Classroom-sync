"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const polls_1 = require("../controllers/polls");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.post('/', auth_1.requireTeacher, polls_1.createPoll);
router.post('/vote', polls_1.votePoll);
router.get('/:sessionId', polls_1.getSessionPolls);
exports.default = router;
//# sourceMappingURL=polls.js.map