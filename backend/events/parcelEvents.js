const { EventEmitter } = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Export a single shared instance used across the app
const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
