const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// @route   POST /api/orders
// @desc    Place a new order (Customer)
router.post('/', async (req, res) => {
  const { userId, items, totalAmount, address, paymentMethod } = req.body;

  try {
    const newOrder = new Order({
      userId,
      items,
      totalAmount,
      address,
      paymentMethod
    });

    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// @route   GET /api/orders
// @desc    Get ALL orders (Admin Dashboard)
router.get('/', async (req, res) => {
  try {
    // Populate replaces IDs with actual data (User name, Product details)
    const orders = await Order.find()
      .populate('userId', 'mobileNumber name')
      .populate('items.productId', 'name price')
      .sort({ createdAt: -1 }); // Newest first
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   GET /api/orders/user/:userId
// @desc    Get orders for specific user (App History)
router.get('/user/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId })
        .populate('items.productId', 'name image')
        .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   PUT /api/orders/:id
// @desc    Update Order Status (Admin: Pending -> Delivered)
router.put('/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id, 
            { status }, 
            { new: true }
        );
        res.json(updatedOrder);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.get('/delivery/pending', async (req, res) => {
  try {
    const orders = await Order.find({ status: 'Out for Delivery' })
      .populate('userId', 'name mobileNumber')
      .sort({ updatedAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;