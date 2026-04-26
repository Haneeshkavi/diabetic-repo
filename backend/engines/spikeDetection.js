const prisma = require('../utils/prisma');

// Calculates a 30-60 min rolling median baseline for delta checks
async function detectSpike(userId, currentValue, timestamp) {
  // 60 minute window
  const startWindow = new Date(new Date(timestamp).getTime() - 60 * 60 * 1000);

  const pastReadings = await prisma.glucoseReadings.findMany({
    where: { 
      user_id: userId,
      recorded_at: { gte: startWindow }
    },
    orderBy: { recorded_at: 'asc' }
  });

  if (pastReadings.length < 3) {
    return { isSpike: false, baseline: currentValue, delta: 0 };
  }

  const values = pastReadings.map(r => r.value).sort((a, b) => a - b);
  const median = values[Math.floor(values.length / 2)];
  
  const delta = currentValue - median;

  // threshold > 40
  if (Math.abs(delta) > 40) {
    return { isSpike: true, baseline: median, delta };
  }

  return { isSpike: false, baseline: median, delta };
}

module.exports = { detectSpike };
