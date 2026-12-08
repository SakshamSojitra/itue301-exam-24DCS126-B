const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const cache = new NodeCache({ stdTTL: 60 }); // 60-second TTL
const CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs — public, cached
const getHubs = async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (Array.isArray(cached) && cached.length > 0) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, count: cached.length, data: cached });
    }
    // Empty results are not reusable: hubs may have been seeded by another process.
    cache.del(CACHE_KEY);
    const hubs = await Hub.find().lean();
    if (hubs.length > 0) cache.set(CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, count: hubs.length, data: hubs });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/hubs/:id — agent only, invalidates cache
const updateHub = async (req, res, next) => {
  try {
    const hub = await Hub.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    cache.del(CACHE_KEY); // Invalidate so next GET returns fresh data
    res.json({ success: true, data: hub });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHubs, updateHub };
