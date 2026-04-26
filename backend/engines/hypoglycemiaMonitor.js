const prisma = require('../utils/prisma');

async function monitorSafety(userId, currentValue, timestamp) {
  if (currentValue >= 70) return { safe: true };

  // Fetch last 2 readings
  const history = await prisma.glucoseReadings.findMany({
    where: { user_id: userId },
    orderBy: { recorded_at: 'desc' },
    take: 2
  });

  if (history.length === 2 && history[0].value < 70 && history[1].value < 70) {
    console.warn(`[SAFETY] User ${userId} hit 3 sequential <70 mg/dL.`);

    const disableUntil = new Date(new Date(timestamp).getTime() + 4 * 60 * 60 * 1000);
    
    // Disable scoring 4 hours
    await prisma.users.update({
      where: { id: userId },
      data: { scoring_disabled_until: disableUntil }
    });

    // Log Activity Alert
    await prisma.userActivity.create({
      data: {
        user_id: userId,
        event_type: 'HYPOGLYCEMIA_REPEATED_ALERT',
        metadata: { message: 'Scoring blocked for 4 hours due to risk.', threshold: 70 },
        created_at: new Date(timestamp)
      }
    });

    return { safe: false, alertTriggered: true };
  }

  return { safe: true };
}

module.exports = { monitorSafety };
