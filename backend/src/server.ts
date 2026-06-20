import { createServer } from 'http';
import app from './app';
import { Server } from 'socket.io';
import * as dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

dotenv.config();

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

// Configure Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:5000', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
    credentials: true
  }
});

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
export const prisma = new PrismaClient({ adapter });

const sessionParticipants = new Map<string, Map<string, any>>();

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('session:join', (data) => {
    // Support both old string format and new object format
    const sessionCode = typeof data === 'string' ? data : data.sessionCode;
    const user = typeof data === 'string' ? { id: socket.id, name: 'Student' } : data.user;

    socket.join(sessionCode);
    console.log(`Socket ${socket.id} (User: ${user?.name}) joined session ${sessionCode}`);

    // Store in socket data for disconnect handling
    socket.data.sessionCode = sessionCode;
    socket.data.user = user;

    if (!sessionParticipants.has(sessionCode)) {
      sessionParticipants.set(sessionCode, new Map());
    }

    const participantsMap = sessionParticipants.get(sessionCode)!;
    
    // Only broadcast if it's a new user joining the session
    if (!participantsMap.has(user.id)) {
      participantsMap.set(user.id, user);
      socket.to(sessionCode).emit('participant:joined', user);
    } else {
      // Update the user info just in case
      participantsMap.set(user.id, user);
    }

    // Send the current list of participants to the user who just joined
    socket.emit('participants:list', Array.from(participantsMap.values()));
  });

  socket.on('session:leave', (data) => {
    const sessionCode = typeof data === 'string' ? data : data.sessionCode;
    const userId = typeof data === 'string' ? socket.id : data.userId;
    
    socket.leave(sessionCode);
    
    const participantsMap = sessionParticipants.get(sessionCode);
    if (participantsMap && participantsMap.has(userId)) {
      participantsMap.delete(userId);
      if (participantsMap.size === 0) {
        sessionParticipants.delete(sessionCode);
      }
      socket.to(sessionCode).emit('participant:left', { id: userId });
    }
  });

  socket.on('note:update', (data) => {
    socket.to(data.sessionCode).emit('note:sync', data.content);
  });

  socket.on('chat:send', (data) => {
    socket.to(data.sessionCode).emit('chat:receive', data.message);
  });

  socket.on('poll:create', (data) => {
    socket.to(data.sessionCode).emit('poll:new', data.poll);
  });

  socket.on('poll:vote', (data) => {
    socket.to(data.sessionCode).emit('poll:update', data);
  });

  socket.on('feedback:add', (data) => {
    socket.to(data.sessionCode).emit('feedback:update', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    const { sessionCode, user } = socket.data;
    
    if (sessionCode && user) {
      const participantsMap = sessionParticipants.get(sessionCode);
      if (participantsMap && participantsMap.has(user.id)) {
        participantsMap.delete(user.id);
        if (participantsMap.size === 0) {
          sessionParticipants.delete(sessionCode);
        }
        socket.to(sessionCode).emit('participant:left', { id: user.id });
      }
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
