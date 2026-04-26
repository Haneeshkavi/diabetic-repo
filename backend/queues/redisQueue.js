const { Queue } = require('bullmq');
const connection = require('../config/redis');

// 1. Create the Queue
const cgmQueue = new Queue('cgm_readings_queue', { connection });

// Helper to add jobs
async function addReadingToQueue(payload) {
  // payload: { user_id, glucose_value, timestamp }
  await cgmQueue.add('reading', payload, {
    removeOnComplete: true,
    removeOnFail: 100 // Keep last 100 failed jobs for debugging
  });
}

// 2. We expose connection and queue. Worker will be defined in eventProcessor.js
module.exports = { connection, cgmQueue, addReadingToQueue };
