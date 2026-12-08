const parcelEvents = require('../events/parcelEvents');

const registerNotificationListener = () => {
  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
    try {
      console.log(`[NOTIFY] start — SMS to ${email} for parcel ${trackingId} → ${destinationCity} at ${new Date().toISOString()}`);
      // Simulate async SMS delivery (2-second delay)
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log(`[NOTIFY] done — SMS sent for ${trackingId} at ${new Date().toISOString()}`);
    } catch (err) {
      // Never crash the server due to notification failure
      console.error('[NOTIFY] error:', err.message);
    }
  });
};

module.exports = registerNotificationListener;
