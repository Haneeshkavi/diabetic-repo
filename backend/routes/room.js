const express = require('express');
const authenticateToken = require('../middleware/auth');
const { getMyRooms, getGlobalLeaderboard, getRoomLeaderboard, createRoom, joinRoomByCode, getLiveClanLeaderboard, getClanWarMatchup, leaveRoom, kickPlayer } = require('../controllers/roomController');

const router = express.Router();

router.get('/mine', authenticateToken, getMyRooms);
router.post('/create', authenticateToken, createRoom);
router.post('/join', authenticateToken, joinRoomByCode);
router.get('/leaderboard/global', authenticateToken, getGlobalLeaderboard);
router.get('/:roomId/leaderboard', authenticateToken, getRoomLeaderboard);
router.get('/:roomId/live', authenticateToken, getLiveClanLeaderboard);
router.get('/:roomId/wars', authenticateToken, getClanWarMatchup);
router.post('/:roomId/leave', authenticateToken, leaveRoom);
router.post('/:roomId/kick/:targetId', authenticateToken, kickPlayer);

module.exports = router;
