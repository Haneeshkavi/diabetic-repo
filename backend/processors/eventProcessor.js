const { Worker } = require('bullmq');
const connection = require('../config/redis'); // Using basic Redis config if not exported from queues
const prisma = require('../utils/prisma');

const { detectSpike } = require('../engines/spikeDetection');
const { monitorSafety } = require('../engines/hypoglycemiaMonitor');
const { calculateScore } = require('../engines/scoringEngine');
const { aggregateDaily } = require('../engines/dailyAggregation');

function startEventProcessor(io) {
  console.log('Event Processor started, listening on BullMQ "cgm_readings_queue"');
  
  const worker = new Worker('cgm_readings_queue', async job => {
    const { user_id, glucose_value, timestamp } = job.data;
    const user = await prisma.users.findUnique({ where: { id: user_id }});

    if (!user || (user.scoring_disabled_until && user.scoring_disabled_until > new Date(timestamp))) {
      return; 
    }

    // 1. Insert Reading
    const reading = await prisma.glucoseReadings.create({
      data: {
        user_id, value: glucose_value, recorded_at: new Date(timestamp), is_simulated: true
      }
    });

    // 2. Spike Detection 
    const spike = await detectSpike(user_id, glucose_value, timestamp);
    if (spike.isSpike) {
      await prisma.spikeEvents.create({
        data: {
          user_id, start_time: new Date(timestamp), initial_value: spike.baseline, 
          peak_value: glucose_value, delta: spike.delta
        }
      });
      // Update reading metadata
      await prisma.glucoseReadings.update({
        where: { id: reading.id },
        data: { baseline_value: spike.baseline, delta_from_baseline: spike.delta }
      });
    }

    // 3. Hypo Safety Monitor
    const safety = await monitorSafety(user_id, glucose_value, timestamp);
    
    // 4 & 5. Scoring & Aggregation
    let dailyStatus = null;
    let eventPoints = 0;
    if (safety.safe) {
      eventPoints = await calculateScore(user_id, reading.id, glucose_value);
      if (eventPoints !== null) {
         dailyStatus = await aggregateDaily(user_id, eventPoints, glucose_value, timestamp);
      }
    }

    // 6. Broadcast via WebSocket
    if (io) {
      io.to(`user_${user_id}`).emit('GLUCOSE_UPDATE', {
        reading: glucose_value,
        timestamp,
        spikeEvent: spike.isSpike ? spike : null,
        safetyAlert: !safety.safe,
        dailyScore: dailyStatus
      });
    }

  }, { connection });

  worker.on('failed', (job, err) => {
    console.error(`Job failed: ${job.id}`, err);
  });
}

module.exports = { startEventProcessor };
