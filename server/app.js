import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import Message from './models/messageModel.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Middleware
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST"],
  credentials: true,
}));
app.use(express.json());

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err);
  }
};

// Fetch previous messages for a room
app.get('/api/messages/:room', async (req, res) => {
  const room = req.params.room;

  try {
    const messages = await Message.find({ room }).sort({ timestamp: 1 });
    res.json(messages);
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Connect to DB and start server
connectDB().then(() => {
  app.use('/api', authRoutes);

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('joinRoom', async ({ room }) => {
      socket.join(room);
      console.log(`User ${socket.id} joined room: ${room}`);

      try {
        const messages = await Message.find({ room }).sort({ timestamp: 1 });
        socket.emit('previous-messages', messages);
      } catch (err) {
        console.error('Error fetching previous messages:', err);
      }
    });
 
    //handling message event
    socket.on('message', async (data) => {
      const { room, username, text } = data;
      const timestamp = new Date().toISOString();

      try {
        const newMessage = new Message({ room, username, text, timestamp });
        await newMessage.save();

        io.to(room).emit('receive-message', { username, text, timestamp });
      } catch (err) {
        console.error('Error saving message:', err);
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
