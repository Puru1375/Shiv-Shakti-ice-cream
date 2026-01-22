const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(express.json());
app.use(cors());

// --- ⬇️ NEW CODE STARTS HERE ⬇️ ---
// Import Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
// --- ⬆️ NEW CODE ENDS HERE ⬆️ ---

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected to Shiv Shakti DB'))
  .catch((err) => console.log('❌ Database Error:', err));

app.get('/', (req, res) => {
  res.send('Shiv Shakti Ice Cream Server is Running! 🍦');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});