const crypto = require('crypto');
const Booking = require('../models/Booking');
const { sendBookingConfirmation } = require('../utils/emailService');

// ─── Mock Payment System (No Razorpay needed) ───

// @desc    Create mock payment order
// @route   POST /api/payments/create-order
const createOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate('car', 'name brand')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'This booking is already paid.' });
    }

    // Generate a mock order ID
    const mockOrderId = 'mock_order_' + crypto.randomBytes(12).toString('hex');
    booking.razorpayOrderId = mockOrderId;
    await booking.save();

    res.status(200).json({
      success: true,
      data: {
        orderId: mockOrderId,
        amount: Math.round(booking.totalAmount * 100),
        currency: 'INR',
        bookingId: booking._id,
        carName: `${booking.car.brand} ${booking.car.name}`,
        userName: booking.user.name,
        userEmail: booking.user.email,
        mock: true
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm mock payment (simulate success)
// @route   POST /api/payments/verify
const verifyPayment = async (req, res, next) => {
  try {
    const { bookingId, mockPaymentId } = req.body;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID is required.' });
    }

    const booking = await Booking.findById(bookingId)
      .populate('car', 'name brand images pricePerDay city')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Generate mock payment ID
    const paymentId = mockPaymentId || 'mock_pay_' + crypto.randomBytes(12).toString('hex');
    
    booking.razorpayPaymentId = paymentId;
    booking.paymentStatus = 'paid';
    booking.bookingStatus = 'confirmed';
    await booking.save();

    // Send confirmation email (won't error if SMTP not configured)
    sendBookingConfirmation(booking, booking.user, booking.car).catch(err =>
      console.error('Confirmation email error:', err.message)
    );

    res.status(200).json({
      success: true,
      message: 'Payment successful! Booking confirmed!',
      data: { booking }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment key (returns mock indicator)
// @route   GET /api/payments/key
const getRazorpayKey = async (req, res) => {
  res.status(200).json({
    success: true,
    data: { key: 'mock_mode', mock: true }
  });
};

module.exports = { createOrder, verifyPayment, getRazorpayKey };
