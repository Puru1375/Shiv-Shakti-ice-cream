const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  mobileNumber: { type: String, required: true, unique: true },
  name: { type: String, default: '' },
  city: { type: String, default: '' }, // NEW
  state: { type: String, default: '' }, // NEW
  pincode: { type: String, default: '' }, // NEW
  savedAddresses: [{ type: String }], // Array of addresses
  role: { type: String, enum: ['customer', 'delivery', 'admin'], default: 'customer' }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);