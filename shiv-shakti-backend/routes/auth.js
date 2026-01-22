const express = require('express');
const router = express.Router();
const User = require('../models/User');

// @route   POST /api/auth/login
// @desc    Register or Login user via Mobile Number
router.post('/login', async (req, res) => {
  const { mobileNumber } = req.body;

  if (!mobileNumber) {
    return res.status(400).json({ message: 'Mobile number is required' });
  }

  try {
    // 1. Check if user exists
    let user = await User.findOne({ mobileNumber });

    if (!user) {
      // 2. If not, create a new user
      user = new User({ mobileNumber });
      await user.save();
      console.log('✨ New User Created:', mobileNumber);
    } else {
      console.log('👋 User Logged In:', mobileNumber);
    }

    // 3. Return user data (Frontend will save this ID)
    res.json(user);
    
  } catch (err) {
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

router.put('/add-address', async (req, res) => {
  const { userId, address } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Add address if it doesn't exist already
    if (!user.savedAddresses.includes(address)) {
      user.savedAddresses.push(address);
      await user.save();
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/update-profile', async (req, res) => {
  const { userId, name, city, state, pincode } = req.body;
  try {
    const user = await User.findByIdAndUpdate(
      userId, 
      { name, city, state, pincode }, 
      { new: true } // Return the updated user
    );
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;