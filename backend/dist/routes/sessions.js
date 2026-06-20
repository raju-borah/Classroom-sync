"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sessions_1 = require("../controllers/sessions");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.post('/', auth_1.requireTeacher, sessions_1.createSession);
router.get('/', sessions_1.getSessions);
router.get('/:id', sessions_1.getSessionById);
router.post('/join', sessions_1.joinSession);
router.post('/:id/end', auth_1.requireTeacher, sessions_1.endSession);
exports.default = router;
//# sourceMappingURL=sessions.js.map