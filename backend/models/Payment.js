const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  purpose: { type: String, enum: ['inspection_fee', 'delivery_fee', 'animal_purchase'], required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId } // Could be listingId, inspectionId, deliveryId
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
