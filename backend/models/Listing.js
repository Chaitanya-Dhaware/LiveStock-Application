const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['Cow', 'Buffalo', 'Goat', 'Horse', 'Sheep', 'Other'], required: true },
  breed: { type: String, required: true },
  ageYears: { type: Number, required: true },
  weightKg: { type: Number, required: true },
  milkProductionLiters: { type: Number, default: 0 },
  healthStatus: { type: String, default: 'Unverified' },
  price: { type: Number, required: true },
  location: { type: String, required: true }, // Simple string for now
  images: [{ type: String }],
  description: { type: String },
  status: { type: String, enum: ['active', 'sold', 'pending_inspection'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Listing', listingSchema);
