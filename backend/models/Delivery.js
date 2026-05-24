const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'in_transit', 'delivered', 'canceled'], default: 'pending' },
  pickupLocation: { type: String, required: true },
  dropoffLocation: { type: String, required: true },
  distanceKm: { type: Number },
  cost: { type: Number },
  driverNotes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);
