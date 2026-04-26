const prisma = require('../utils/prisma');

async function calculateScore(userId, readingId, value) {
  const userProf = await prisma.profiles.findUnique({ where: { user_id: userId } });
  if (!userProf) return null;

  // Base Points (BP)
  let basePoints = -10; // <70 or >250
  if (value >= 80 && value <= 150) basePoints = 10;
  else if (value >= 151 && value <= 180) basePoints = 5;
  else if (value >= 70 && value <= 79) basePoints = 3;
  else if (value > 180 && value <= 250) basePoints = -10; // Assuming out of range is -10 based on table

  // Age-Based Fairness Multiplier (Am)
  let am = 1.0;
  if (userProf.age <= 30) am = 0.9;
  else if (userProf.age >= 31 && userProf.age <= 45) am = 1.0;
  else if (userProf.age >= 46 && userProf.age <= 60) am = 1.1;
  else if (userProf.age > 60) am = 1.2;

  // Diabetes Duration-Based Fairness Multiplier (Dm)
  let dm = 1.0;
  if (userProf.duration_years < 5) dm = 1.0;
  else if (userProf.duration_years >= 5 && userProf.duration_years <= 10) dm = 0.95;
  else if (userProf.duration_years > 10) dm = 0.9;

  // Final Fairness Multiplier Calculation
  const fm = (am + dm) / 2;
  const eventScore = basePoints * fm;

  // Insert Score entity
  await prisma.scores.create({
    data: {
      user_id: userId,
      reading_id: readingId,
      base_points: basePoints,
      fairness_multiplier: fm,
      event_score: eventScore
    }
  });

  return eventScore;
}

module.exports = { calculateScore };
