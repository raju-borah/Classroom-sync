"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
const auth_1 = __importDefault(require("./routes/auth"));
const sessions_1 = __importDefault(require("./routes/sessions"));
const polls_1 = __importDefault(require("./routes/polls"));
const chat_1 = __importDefault(require("./routes/chat"));
const export_1 = __importDefault(require("./routes/export"));
app.use('/api/v1/auth', auth_1.default);
app.use('/api/v1/sessions', sessions_1.default);
app.use('/api/v1/polls', polls_1.default);
app.use('/api/v1/chat', chat_1.default);
app.use('/api/v1/export', export_1.default);
// Basic health check
app.get('/api/v1/health', (req, res) => {
    res.json({ status: 'ok', message: 'ClassRoomSync API is running' });
});
exports.default = app;
//# sourceMappingURL=app.js.map