const prisma = require('../utils/prisma');

async function aggregateDaily(userId, eventScoreAdded, readingValue, timestamp) {
  const startDay = new Date(timestamp);
  startDay.setUTCHours(0, 0, 0, 0);

  // Upsert or Fetch
  let record = await prisma.dailyScores.findUnique({
    where: { user_id_record_date: { user_id: userId, record_date: startDay } }
  });

  if (!record) {
    record = await prisma.dailyScores.create({
      data: { user_id: userId, record_date: startDay }
    });
  }

  // Calculate new total and Hypo counts
  const newTotal = record.total_score + eventScoreAdded;
  const newHypoCount = readingValue < 70 ? record.hypo_events_count + 1 : record.hypo_events_count;

  // Recalculate TIR over current day readings
  const daysReadings = await prisma.glucoseReadings.findMany({
    where: { user_id: userId, recorded_at: { gte: startDay } }
  });

  // Calculate strict TIR 80-150
  let inRange = 0;
  let inRangeSeq = 0;
  let earnedBonus = false;

  daysReadings.forEach(r => {
    if (r.value >= 80 && r.value <= 150) {
      inRange++;
      inRangeSeq++;
      if (inRangeSeq === 3) earnedBonus = true; // Any sequence of 3 gives a static +20 (simplification for daily block)
    } else {
      inRangeSeq = 0;
    }
  });

  const tir = daysReadings.length > 0 ? (inRange / daysReadings.length) * 100 : 0;
  const finalBonus = earnedBonus ? 20 : record.bonus_points;

  const finalUpdate = await prisma.dailyScores.update({
    where: { id: record.id },
    data: {
      total_score: newTotal + (earnedBonus && record.bonus_points === 0 ? 20 : 0),
      bonus_points: finalBonus,
      time_in_range_pct: tir,
      hypo_events_count: newHypoCount
    }
  });

  return finalUpdate;
}

module.exports = { aggregateDaily };
