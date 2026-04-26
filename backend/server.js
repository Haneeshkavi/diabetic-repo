const express = require('express');
const http = require('http');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');

const { startCGMSimulator } = require('./workers/cgmSimulator');
const { startLeaderboardScheduler } = require('./workers/leaderboardScheduler');
const { startMatchmakingWorker } = require('./engines/matchmakingEngine');
const { startEventProcessor } = require('./processors/eventProcessor');

const authRouter = require('./routes/auth');
const communityRouter = require('./routes/community');
const userRouter = require('./routes/user');
const roomRouter = require('./routes/room');

const app = express();
app.use(cors({ 
  origin: 'http://localhost:3000', // Frontend origin required for cookies
  credentials: true 
}));
app.use(express.json());
app.use(cookieParser());

const server = http.createServer(app);
const io = new Server(server, { 
  cors: { 
    origin: 'http://localhost:3000',
    credentials: true
  } 
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', msg: 'System healthy' });
});

app.use('/api/auth', authRouter);
app.use('/api/community', communityRouter);
app.use('/api/user', userRouter);
app.use('/api/rooms', roomRouter);

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`Socket ${socket.id} joined user_${userId}`);
  });
  socket.on('disconnect', () => console.log(`Socket disconnected: ${socket.id}`));
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  
  // Bootstrap architecture components
  startEventProcessor(io);
  startCGMSimulator();
  startLeaderboardScheduler();
  startMatchmakingWorker();
});
