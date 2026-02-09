const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { sendBookingConfirmation, sendBookingCancellation } = require('../utils/emailService');

// @desc    Create new booking
// @route   POST /api/bookings
const createBooking = async (req, res, next) => {
  try {
    const { carId, pickupDate, dropDate } = req.body;

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    if (!car.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'This car is currently unavailable for booking.'
      });
    }

    // Check for date overlaps
    const hasOverlap = await Booking.hasOverlap(carId, pickupDate, dropDate);
    if (hasOverlap) {
      return res.status(409).json({
        success: false,
        message: 'This car is already booked for the selected dates. Please choose different dates.'
      });
    }

    // Calculate total
    const diffTime = Math.abs(new Date(dropDate) - new Date(pickupDate));
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const totalAmount = totalDays * car.pricePerDay;

    const booking = await Booking.create({
      user: req.user._id,
      car: carId,
      pickupDate: new Date(pickupDate),
      dropDate: new Date(dropDate),
      totalDays,
      totalAmount,
      pickupCity: car.city,
      bookingStatus: 'pending',
      paymentStatus: 'pending'
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('car', 'name brand images pricePerDay city category')
      .populate('user', 'name email phoneNumber');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully. Please proceed to payment.',
      data: { booking: populatedBooking }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings/my
const getMyBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { user: req.user._id };
    if (status) query.bookingStatus = status;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const bookings = await Booking.find(query)
      .populate('car', 'name brand images pricePerDay city category fuelType transmission')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Booking.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        bookings,
        pagination: {
          total,
          page: pageNum,
          pages: Math.ceil(total / limitNum),
          limit: limitNum
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('car', 'name brand images pricePerDay city category fuelType transmission seats')
      .populate('user', 'name email phoneNumber');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.'
      });
    }

    // Verify ownership or admin
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking.'
      });
    }

    res.status(200).json({
      success: true,
      data: { booking }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
const cancelBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;

    const booking = await Booking.findById(req.params.id)
      .populate('car', 'name brand images pricePerDay city')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.'
      });
    }

    // Verify ownership
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking.'
      });
    }

    if (['cancelled', 'completed', 'rejected'].includes(booking.bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a booking that is already ${booking.bookingStatus}.`
      });
    }

    booking.bookingStatus = 'cancelled';
    booking.cancellationReason = reason || 'Cancelled by user';
    booking.cancelledAt = new Date();

    if (booking.paymentStatus === 'paid') {
      booking.paymentStatus = 'refunded';
    }

    await booking.save();

    // Send cancellation email
    sendBookingCancellation(booking, booking.user, booking.car).catch(err =>
      console.error('Cancellation email error:', err.message)
    );

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      data: { booking }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking };
