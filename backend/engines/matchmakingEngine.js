const prisma = require('../utils/prisma');

async function processMatchmakingQueue() {
  console.log('Matchmaking worker checking pending queues...');
  const pendingUsers = await prisma.pendingMatchQueues.findMany({
    orderBy: { joined_queue_at: 'asc' }
  });

  if (pendingUsers.length < 10) return;

  const buckets = {};
  
  pendingUsers.forEach(user => {
    // Exact grouping requested: age bucket, diabetes duration bucket, med type, diab type
    const ageBucket = Math.floor(user.age / 10) * 10;
    const durBucket = Math.floor(user.duration_years / 5) * 5;
    const key = `${user.diabetes_type}_${user.medication_type}_${ageBucket}_${durBucket}`;
    
    if (!buckets[key]) buckets[key] = [];
    buckets[key].push(user);
  });

  for (const [key, queuedUsers] of Object.entries(buckets)) {
    // Form rooms sequentially if >10 exist
    while (queuedUsers.length >= 10) {
      const roomSize = Math.min(queuedUsers.length, 15);
      const players = queuedUsers.splice(0, roomSize);
      
      const newRoom = await prisma.rooms.create({
        data: {
          name: `Squad ${Math.random().toString(36).substring(7).toUpperCase()}`,
          capacity: roomSize,
          match_type: 'STANDARD'
        }
      });

      const memberInserts = players.map(p => ({
        room_id: newRoom.id,
        user_id: p.user_id,
      }));

      await prisma.roomMembers.createMany({ data: memberInserts });

      await prisma.pendingMatchQueues.deleteMany({
        where: { user_id: { in: players.map(p => p.user_id) } }
      });
      
      console.log(`Matched room ${newRoom.name} tightly clustered to: [${key}]`);
    }
  }
}

function startMatchmakingWorker() {
    const cron = require('node-cron');
    cron.schedule('*/10 * * * *', async () => {
        try {
            await processMatchmakingQueue();
        } catch(err) {
            console.error('Matchmaking failure:', err);
        }
    });
}

module.exports = { startMatchmakingWorker };
