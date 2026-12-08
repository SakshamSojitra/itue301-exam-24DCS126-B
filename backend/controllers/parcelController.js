const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

// Status progression order for validation
const STATUS_ORDER = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// Calculate charge server-side (client-supplied charge is ignored)
const calcCharge = (weightKg, serviceType) => {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
};

// Generate unique tracking ID: SP + timestamp + 4 random digits
const genTrackingId = () => `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

// POST /api/v1/parcels — customer only
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub) return res.status(400).json({ success: false, message: 'Origin hub not found' });
    if (hub.isOperational !== true) {
      return res.status(400).json({ success: false, message: 'Selected hub is not operational' });
    }

    const charge = calcCharge(Number(weightKg), serviceType);
    const trackingId = genTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg: Number(weightKg),
      serviceType,
      charge,
    });

    // Fetch customer email for notification (non-blocking)
    Customer.findById(req.user.id).then((customer) => {
      parcelEvents.emit('parcel-booked', {
        trackingId,
        destinationCity,
        email: customer?.email || 'unknown',
      });
    });

    res.status(201).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/parcels/my — customer only
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: parcels });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/parcels/:id/cancel — owner only
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this parcel' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/parcels/:id/status — agent only
const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

    const currentIdx = STATUS_ORDER.indexOf(parcel.status);
    const nextIdx = STATUS_ORDER.indexOf(status);

    // Only allow immediate next status in the progression
    if (nextIdx !== currentIdx + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition. Current: ${parcel.status}. Only next allowed status is: ${STATUS_ORDER[currentIdx + 1] || 'none'}`,
      });
    }

    parcel.status = status;
    await parcel.save();
    res.json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};

module.exports = { bookParcel, getMyParcels, cancelParcel, updateStatus };
