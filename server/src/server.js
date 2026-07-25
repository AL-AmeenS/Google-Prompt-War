import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import { errorHandler, apiRateLimiter } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import emergencyRoutes from './routes/emergencyRoutes.js';
import { moodRoutes, journalRoutes, caregiverRoutes, messageRoutes, aiRoutes, adminRoutes, educationRoutes, riskRoutes, dashboardRoutes } from './routes/recoveryRoutes.js';

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO Server for Real-Time Patient-Caregiver Chat
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);

  socket.on('join_room', (room) => {
    socket.join(room);
    console.log(`[Socket.IO] Client ${socket.id} joined conversation room: ${room}`);
  });

  socket.on('send_message', (data) => {
    io.to(data.conversationId).emit('receive_message', data);
    io.emit('new_notification', { title: 'New Message', message: `${data.senderName || 'User'}: ${data.text}` });
  });

  socket.on('typing_start', (data) => {
    socket.to(data.conversationId).emit('typing_status', { userId: data.userId, isTyping: true });
  });

  socket.on('typing_stop', (data) => {
    socket.to(data.conversationId).emit('typing_status', { userId: data.userId, isTyping: false });
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

// Security & Logging Middlewares
app.use(helmet());
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Apply rate limiter to API routes
app.use('/api', apiRateLimiter);

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'RecoveryAI Multimodal Platform API',
    geminiEnabled: Boolean(config.geminiApiKey),
    socketIoActive: true,
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/caregiver', caregiverRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/resources', educationRoutes);
app.use('/api/risk', riskRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Central Error Handler
app.use(errorHandler);

// Connect DB & Launch Server
const startServer = async () => {
  await connectDB();
  server.listen(config.port, () => {
    console.log(`=======================================================`);
    console.log(`🚀 RecoveryAI Backend Server & Socket.IO running on port ${config.port}`);
    console.log(`🔗 Health Check: http://localhost:${config.port}/api/health`);
    console.log(`🤖 Gemini AI Mode: ${config.geminiApiKey ? 'ACTIVE (Google Gemini API)' : 'Intelligent Clinical Fallback Engine'}`);
    console.log(`=======================================================`);
  });
};

startServer();
