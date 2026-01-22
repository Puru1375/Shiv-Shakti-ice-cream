const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true }, // e.g., 'Cup', 'Family Pack', 'Cone'
  image: { type: String, required: true }, // URL from Cloudinary
  inStock: { type: Boolean, default: true } // If false, user can't order
});

module.exports = mongoose.model('Product', ProductSchema);