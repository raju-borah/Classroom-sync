"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const export_1 = require("../controllers/export");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/:sessionId', auth_1.requireTeacher, export_1.exportSessionSummary);
exports.default = router;
//# sourceMappingURL=export.js.map