import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
import authRoutes from './routes/auth';
import sessionRoutes from './routes/sessions';
import pollRoutes from './routes/polls';
import chatRoutes from './routes/chat';
import exportRoutes from './routes/export';

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/sessions', sessionRoutes);
app.use('/api/v1/polls', pollRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/export', exportRoutes);

// Basic health check
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', message: 'ClassRoomSync API is running' });
});

export default app;
