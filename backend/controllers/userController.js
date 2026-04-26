const prisma = require('../utils/prisma');

async function getDashboard(req, res) {
  try {
    const userId = req.user.userId;
    
    // Fetch last 50 glucose readings for chart
    const readings = await prisma.glucoseReadings.findMany({
      where: { user_id: userId },
      orderBy: { recorded_at: 'desc' },
      take: 50
    });

    // Fetch daily scores
    const dailyScores = await prisma.dailyScores.findMany({
      where: { user_id: userId },
      orderBy: { record_date: 'desc' },
      take: 14 // Last 2 weeks
    });

    // Fetch user recent activity log
    const activity = await prisma.userActivity.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: 10
    });

    res.json({
      readings: readings.reverse(),
      scores: dailyScores,
      activity
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching dashboard data' });
  }
}

module.exports = { getDashboard };
