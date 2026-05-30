require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Make io accessible to route handlers via req.app.get('io')
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
  });

// ── Route Registration ──
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/teams', require('./routes/teams'));
app.use('/api/hackathons', require('./routes/hackathons'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/messages', require('./routes/messages'));

// ── Socket.io Real-Time Events ──
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Allow clients to join a team-specific room for scoped events
  socket.on('join_room', (teamId) => {
    socket.join(teamId);
    console.log(`User joined room: ${teamId}`);
  });

  // Chat messaging (existing feature)
  socket.on('send_message', (data) => {
    // data: { teamId, sender, text }
    io.to(data.teamId).emit('receive_message', data);
  });

  // ── Team collaboration events ──
  // These are emitted server-side from route handlers via app.get('io'),
  // but clients can also emit them for optimistic UI updates.
  socket.on('invite:sent', (data) => {
    io.emit('invite:sent', data);
  });

  socket.on('invite:accepted', (data) => {
    io.emit('invite:accepted', data);
  });

  socket.on('invite:rejected', (data) => {
    io.emit('invite:rejected', data);
  });

  socket.on('member:left', (data) => {
    io.emit('member:left', data);
  });

  socket.on('join:requested', (data) => {
    io.emit('join:requested', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
