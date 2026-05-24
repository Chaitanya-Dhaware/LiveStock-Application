const mongoose = require('mongoose');

const inspectionSchema = new mongoose.Schema({
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // The admin or field agent
  status: { type: String, enum: ['requested', 'assigned', 'completed', 'canceled'], default: 'requested' },
  scheduledDate: { type: Date },
  reportNotes: { type: String },
  reportImages: [{ type: String }],
  isVerified: { type: Boolean, default: false } // Did the animal pass inspection?
}, { timestamps: true });

module.exports = mongoose.model('Inspection', inspectionSchema);
