const prisma = require('../utils/prisma');

function generateJoinCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function createRoom(req, res) {
  try {
    const { name, req_age, req_duration_years, req_diabetes_type, req_medication_type } = req.body;
    const admin_id = req.user.userId;
    const join_code = await generateJoinCode();

    const newRoom = await prisma.rooms.create({
      data: {
        name,
        capacity: 50,
        join_code,
        admin_id,
        req_age: req_age ? parseInt(req_age) : null,
        req_duration_years: req_duration_years ? parseInt(req_duration_years) : null,
        req_diabetes_type: req_diabetes_type || null,
        req_medication_type: req_medication_type || null
      }
    });

    // Auto-join the creator to the clan
    await prisma.roomMembers.create({
      data: {
        room_id: newRoom.id,
        user_id: req.user.userId
      }
    });

    res.json(newRoom);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create clan' });
  }
}

async function joinRoomByCode(req, res) {
  try {
    const { join_code } = req.body;
    
    const room = await prisma.rooms.findUnique({
      where: { join_code },
      include: { members: true }
    });

    if (!room) return res.status(404).json({ error: 'Clan not found' });
    if (room.members.length >= room.capacity) return res.status(400).json({ error: 'Clan is full' });

    // Check if already in room
    const existingMember = room.members.find(m => m.user_id === req.user.userId);
    if (existingMember) return res.status(400).json({ error: 'Already in this clan' });

    // Enforce requirements
    const userProf = await prisma.profiles.findUnique({ where: { user_id: req.user.userId } });
    if (!userProf) return res.status(400).json({ error: 'Profile not found' });

    if (room.req_age && Math.abs(userProf.age - room.req_age) > 5) {
       return res.status(400).json({ error: `Age requirement not met (Target: ${room.req_age})` });
    }
    if (room.req_duration_years && Math.abs(userProf.duration_years - room.req_duration_years) > 3) {
       return res.status(400).json({ error: `Duration requirement not met (Target: ${room.req_duration_years})` });
    }
    if (room.req_diabetes_type && userProf.diabetes_type !== room.req_diabetes_type) {
       return res.status(400).json({ error: 'Diabetes type requirement not met' });
    }
    if (room.req_medication_type && userProf.medication_type !== room.req_medication_type) {
       return res.status(400).json({ error: 'Medication type requirement not met' });
    }

    const membership = await prisma.roomMembers.create({
      data: {
        room_id: room.id,
        user_id: req.user.userId
      }
    });

    // Clean up matchmaking queue if they manually joined a clan
    await prisma.pendingMatchQueues.deleteMany({
      where: { user_id: req.user.userId }
    });

    res.json({ message: 'Successfully joined clan', room });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to join clan' });
  }
}

async function getMyRooms(req, res) {
  try {
    const memberships = await prisma.roomMembers.findMany({
      where: { user_id: req.user.userId },
      include: { room: true }
    });
    
    const rooms = memberships.map(m => m.room);
    
    // Check pending queues
    const pending = await prisma.pendingMatchQueues.findUnique({
      where: { user_id: req.user.userId }
    });

    res.json({ active_rooms: rooms, is_pending: !!pending });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
}

async function getGlobalLeaderboard(req, res) {
  try {
    const snapshot = await prisma.leaderboardSnapshots.findFirst({
      where: { scope: 'GLOBAL', timeframe: 'DAILY' },
      orderBy: { generated_at: 'desc' }
    });
    
    if (!snapshot) return res.json({ rankings: [] });
    res.json(snapshot);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch global leaderboard' });
  }
}

async function getRoomLeaderboard(req, res) {
  try {
    const { roomId } = req.params;
    const snapshot = await prisma.leaderboardSnapshots.findFirst({
      where: { scope: `ROOM_${roomId}`, timeframe: 'DAILY' },
      orderBy: { generated_at: 'desc' }
    });
    
    if (!snapshot) return res.json({ rankings: [] });
    res.json(snapshot);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch room leaderboard' });
  }
}

async function getLiveClanLeaderboard(req, res) {
  try {
    const { roomId } = req.params;
    // Calculate live weekly score for clan members
    
    // Get week start boundary
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setUTCHours(0,0,0,0);

    const members = await prisma.roomMembers.findMany({
      where: { room_id: roomId },
      include: { 
        user: { include: { profile: true } }
      }
    });

    const userIds = members.map(m => m.user_id);

    const dailyScores = await prisma.dailyScores.findMany({
      where: { 
        user_id: { in: userIds },
        record_date: { gte: startOfWeek } 
      }
    });

    const scoresMap = {};
    dailyScores.forEach(score => {
      scoresMap[score.user_id] = (scoresMap[score.user_id] || 0) + score.total_score;
    });

    const rankings = members.map(m => ({
      userId: m.user_id,
      playerIdentifier: m.user.email.split('@')[0], 
      totalScore: scoresMap[m.user_id] || 0
    })).sort((a, b) => b.totalScore - a.totalScore); // Sort highest first

    res.json({ rankings, weekStart: startOfWeek });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate live leaderboard' });
  }
}

async function getClanWarMatchup(req, res) {
  try {
    const { roomId } = req.params;
    
    // Find active match for this room
    const match = await prisma.matches.findFirst({
      where: {
        OR: [{ room_id: roomId }, { opponent_room_id: roomId }],
        status: 'ACTIVE'
      }
    });

    if (!match) return res.json({ match: null, message: "No active clan war." });

    // Ensure we know who is who
    const myClanId = roomId;
    const opponentClanId = match.room_id === roomId ? match.opponent_room_id : match.room_id;

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setUTCHours(0,0,0,0);

    const calculateClanScore = async (clanId) => {
       const members = await prisma.roomMembers.findMany({
         where: { room_id: clanId },
         include: { user: { include: { profile: true } } }
       });
       const memberIds = members.map(m => m.user_id);
       const scores = await prisma.dailyScores.findMany({
         where: { user_id: { in: memberIds }, record_date: { gte: startOfWeek } }
       });
       const total = scores.reduce((sum, score) => sum + score.total_score, 0);
       return { 
         clanId, 
         totalScore: total, 
         players: members.map(m => ({ 
           id: m.user_id, 
           identifier: m.user.email.split('@')[0],
           score: scores.filter(s => s.user_id === m.user_id).reduce((acc,s)=>acc+s.total_score, 0)
         })) 
       };
    };

    const myClanStat = await calculateClanScore(myClanId);
    let opponentClanStat = null;
    
    if (opponentClanId) {
       opponentClanStat = await calculateClanScore(opponentClanId);
    }

    res.json({
      matchId: match.id,
      myClan: myClanStat,
      opponentClan: opponentClanStat
    });
  } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to map clan war matchup' });
  }
}

async function leaveRoom(req, res) {
  try {
    const { roomId } = req.params;
    const userId = req.user.userId;

    const membership = await prisma.roomMembers.findUnique({
       where: { room_id_user_id: { room_id: roomId, user_id: userId } }
    });

    if (!membership) return res.status(404).json({ error: 'Not in this clan' });

    // Prevent Admin from leaving without assigning a new admin, or just delete room if 1 person
    const room = await prisma.rooms.findUnique({ where: { id: roomId } });
    if (room.admin_id === userId) {
       const others = await prisma.roomMembers.findMany({ where: { room_id: roomId, user_id: { not: userId } } });
       if (others.length === 0) {
          await prisma.rooms.delete({ where: { id: roomId } });
          return res.json({ message: 'Clan disbanded as you were the last member.' });
       }
       // Pass admin strictly
       await prisma.rooms.update({ where: { id: roomId }, data: { admin_id: others[0].user_id } });
    }

    await prisma.roomMembers.delete({
       where: { room_id_user_id: { room_id: roomId, user_id: userId } }
    });

    res.json({ message: 'Successfully left clan.' });
  } catch (err) {
     res.status(500).json({ error: 'Failed to leave room.' });
  }
}

async function kickPlayer(req, res) {
  try {
    const { roomId, targetId } = req.params;
    const userId = req.user.userId;

    const room = await prisma.rooms.findUnique({ where: { id: roomId } });
    if (!room) return res.status(404).json({ error: 'Clan not found' });
    if (room.admin_id !== userId) return res.status(403).json({ error: 'Only the Clan Admin can kick players.' });
    if (targetId === userId) return res.status(400).json({ error: 'You cannot kick yourself.' });

    await prisma.roomMembers.delete({
      where: { room_id_user_id: { room_id: roomId, user_id: targetId } }
    });

    res.json({ message: 'Player successfully kicked from clan.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to kick player.' });
  }
}

module.exports = { getMyRooms, getGlobalLeaderboard, getRoomLeaderboard, createRoom, joinRoomByCode, getLiveClanLeaderboard, getClanWarMatchup, leaveRoom, kickPlayer };
