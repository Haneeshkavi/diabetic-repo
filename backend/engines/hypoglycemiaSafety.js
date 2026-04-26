const prisma = require('../utils/prisma');

async function checkHypoglycemiaSafety(userId, currentReadingValue, currentReadingTime) {
  if (currentReadingValue >= 70) return { safe: true };

  // Fetch last 2 readings (to check if there are 3 consecutive < 70)
  const pastReadings = await prisma.glucoseReading.findMany({
    where: { user_id: userId },
    orderBy: { recorded_at: 'desc' },
    take: 2
  });

  if (pastReadings.length === 2 && pastReadings[0].value < 70 && pastReadings[1].value < 70) {
    // 3 consecutive lows
    console.log(`[SAFETY ALERT] User ${userId} has critical hypoglycemia! Disabling scoring.`);

    // Disable scoring for 4 hours
    const disabledUntil = new Date(new Date(currentReadingTime).getTime() + 4 * 60 * 60 * 1000);
    await prisma.user.update({
      where: { id: userId },
      data: { scoring_disabled_until: disabledUntil }
    });

    await prisma.userActivity.create({
      data: {
        user_id: userId,
        event_type: 'HYPO_ALERT',
        metadata: { message: 'Scoring disabled due to 3 consecutive <70 mg/dL readings.' },
        created_at: new Date(currentReadingTime)
      }
    });

    return { safe: false, alertTriggered: true };
  }

  return { safe: true };
}

module.exports = { checkHypoglycemiaSafety };
