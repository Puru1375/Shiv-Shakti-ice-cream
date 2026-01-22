const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true } // Price at time of order
    }
  ],
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'], 
    default: 'Pending' 
  },
  paymentMethod: { type: String, enum: ['Cash', 'UPI'], default: 'Cash' },
  address: { type: String, required: true }
}, { timestamps: true }); // Automatically adds createdAt time

module.exports = mongoose.model('Order', OrderSchema);