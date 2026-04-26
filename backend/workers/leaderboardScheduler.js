const cron = require('node-cron');
const prisma = require('../utils/prisma');

const startLeaderboardScheduler = () => {
  console.log('Leaderboard Scheduler Worker initialized. Running hourly.');

  cron.schedule('0 * * * *', async () => {
    try {
      console.log('Generating Hourly Leaderboard Snapshots...');
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const dailyScores = await prisma.dailyScores.findMany({
        where: { record_date: today },
        include: { user: { include: { profile: true } } }
      });

      // GLOBAL TIE BREAKER ALGORITHM
      // 1. Score
      // 2. TIR%
      // 3. Lowest Hypoglycemia Count
      const globalRankings = dailyScores.sort((a, b) => {
        if (b.total_score !== a.total_score) return b.total_score - a.total_score;
        if (b.time_in_range_pct !== a.time_in_range_pct) return b.time_in_range_pct - a.time_in_range_pct;
        return a.hypo_events_count - b.hypo_events_count;
      }).map((ds, index) => ({
        rank: index + 1,
        user_id: ds.user_id,
        email: ds.user.email,
        total_score: ds.total_score,
        tir: ds.time_in_range_pct,
        avatar: ds.user.profile?.avatar_url
      }));

      await prisma.leaderboardSnapshots.create({
        data: { scope: 'GLOBAL', timeframe: 'DAILY', rankings: globalRankings }
      });

      // ROOM TIE BREAKERS
      const rooms = await prisma.rooms.findMany({ include: { members: true } });
      for (const room of rooms) {
        const memberIds = room.members.map(m => m.user_id);
        const roomScores = dailyScores.filter(ds => memberIds.includes(ds.user_id));
        
        const roomRankings = roomScores.sort((a, b) => {
          if (b.total_score !== a.total_score) return b.total_score - a.total_score;
          if (b.time_in_range_pct !== a.time_in_range_pct) return b.time_in_range_pct - a.time_in_range_pct;
          return a.hypo_events_count - b.hypo_events_count;
        }).map((ds, index) => ({
          rank: index + 1,
          user_id: ds.user_id,
          total_score: ds.total_score,
          tir: ds.time_in_range_pct
        }));

        await prisma.leaderboardSnapshots.create({
          data: {
            scope: `ROOM_${room.id}`,
            timeframe: 'DAILY',
            room_id: room.id,
            rankings: roomRankings
          }
        });
      }

    } catch (error) {
      console.error('Error generating leaderboards:', error);
    }
  });
};

module.exports = { startLeaderboardScheduler };
