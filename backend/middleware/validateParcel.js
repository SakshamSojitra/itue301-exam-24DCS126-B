const mongoose = require('mongoose');

const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!mongoose.isValidObjectId(originHubId)) {
    return res.status(400).json({ success: false, message: 'A valid origin hub is required' });
  }
  if (!destinationCity || !destinationCity.trim()) {
    return res.status(400).json({ success: false, message: 'Destination city is required' });
  }
  if (weightKg === undefined || weightKg === null || isNaN(Number(weightKg))) {
    return res.status(400).json({ success: false, message: 'Weight must be a valid number' });
  }
  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'Service type must be standard or express' });
  }
  next();
};

module.exports = validateParcel;
