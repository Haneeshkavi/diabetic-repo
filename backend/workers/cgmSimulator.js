const cron = require('node-cron');
const prisma = require('../utils/prisma');
const { addReadingToQueue } = require('../queues/redisQueue');

function generateRealisticGlucose(profile) {
  const base = 100;
  // Variance logic mimicking noise and meal spikes
  // Random variance between -20 and +40
  const variance = Math.floor(Math.random() * 60) - 20;
  let val = base + variance;
  
  if (profile && profile.duration_years > 5 && Math.random() > 0.8) {
      val += 50; 
  }
  
  // Floor and ceiling
  if (val < 50) val = 50;
  if (val > 300) val = 300;

  return val;
}

const startCGMSimulator = () => {
  console.log('CGM Simulator Worker initialized. Running every 5 minutes.');

  cron.schedule('*/5 * * * *', async () => {
    try {
      console.log('Generating CGM data...');
      // Fetch active users with profiles
      const users = await prisma.users.findMany({
        where: { active_scoring: true },
        include: { profile: true }
      });

      let count = 0;
      for (const user of users) {
        if (user.scoring_disabled_until && new Date() < user.scoring_disabled_until) {
          continue; // Skip user if Hypoglycemia monitor disabled them
        }

        const readingValue = generateRealisticGlucose(user.profile);
        
        await addReadingToQueue({
          user_id: user.id,
          glucose_value: readingValue,
          timestamp: new Date().toISOString()
        });
        count++;
      }
      console.log(`Pushed ${count} readings to Redis queue.`);
    } catch (error) {
      console.error('CGM Simulator error:', error);
    }
  });
};

module.exports = { startCGMSimulator };
