const Car = require('../models/Car');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { cloudinary } = require('../config/cloudinary');

// ─── Dashboard Analytics ───

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCars,
      totalBookings,
      revenueAgg,
      recentBookings,
      bookingsByStatus,
      monthlyRevenue,
      topCars
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Car.countDocuments(),
      Booking.countDocuments(),
      Booking.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Booking.find()
        .populate('user', 'name email')
        .populate('car', 'name brand')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Booking.aggregate([
        { $group: { _id: '$bookingStatus', count: { $sum: 1 } } }
      ]),
      Booking.aggregate([
        { $match: { paymentStatus: 'paid' } },
        {
          $group: {
            _id: { $month: '$createdAt' },
            revenue: { $sum: '$totalAmount' },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Booking.aggregate([
        { $match: { bookingStatus: { $in: ['confirmed', 'completed'] } } },
        { $group: { _id: '$car', bookingCount: { $sum: 1 } } },
        { $sort: { bookingCount: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'cars',
            localField: '_id',
            foreignField: '_id',
            as: 'carDetails'
          }
        },
        { $unwind: '$carDetails' }
      ])
    ]);

    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    const statusMap = {};
    bookingsByStatus.forEach(item => {
      statusMap[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalCars,
          totalBookings,
          totalRevenue
        },
        bookingsByStatus: statusMap,
        monthlyRevenue,
        topCars: topCars.map(tc => ({
          name: `${tc.carDetails.brand} ${tc.carDetails.name}`,
          bookingCount: tc.bookingCount,
          carId: tc._id
        })),
        recentBookings
      }
    });
  } catch (error) {
    next(error);
  }
};

// ─── Car Management ───

// @desc    Get all cars (admin)
// @route   GET /api/admin/cars
const getAllCars = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [cars, total] = await Promise.all([
      Car.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Car.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        cars,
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

// @desc    Add new car
// @route   POST /api/admin/cars
const addCar = async (req, res, next) => {
  try {
    const carData = { ...req.body };

    // Handle features as array
    if (typeof carData.features === 'string') {
      carData.features = carData.features.split(',').map(f => f.trim()).filter(Boolean);
    }

    // Handle uploaded images
    if (req.files && req.files.length > 0) {
      carData.images = req.files.map(file => ({
        url: file.path,
        publicId: file.filename
      }));
    }

    const car = await Car.create(carData);

    res.status(201).json({
      success: true,
      message: 'Car added successfully.',
      data: { car }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update car
// @route   PUT /api/admin/cars/:id
const updateCar = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    const updateData = { ...req.body };

    if (typeof updateData.features === 'string') {
      updateData.features = updateData.features.split(',').map(f => f.trim()).filter(Boolean);
    }

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => ({
        url: file.path,
        publicId: file.filename
      }));

      // If replaceImages flag is set, delete old images
      if (updateData.replaceImages === 'true') {
        for (const img of car.images) {
          if (img.publicId) {
            await cloudinary.uploader.destroy(img.publicId);
          }
        }
        updateData.images = newImages;
      } else {
        updateData.images = [...car.images, ...newImages];
      }
    }

    delete updateData.replaceImages;

    const updatedCar = await Car.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Car updated successfully.',
      data: { car: updatedCar }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete car
// @route   DELETE /api/admin/cars/:id
const deleteCar = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    // Check for active bookings
    const activeBookings = await Booking.countDocuments({
      car: car._id,
      bookingStatus: { $in: ['pending', 'confirmed'] }
    });

    if (activeBookings > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete. This car has ${activeBookings} active booking(s).`
      });
    }

    // Delete Cloudinary images
    for (const img of car.images) {
      if (img.publicId) {
        await cloudinary.uploader.destroy(img.publicId);
      }
    }

    await Car.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Car deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// ─── Booking Management ───

// @desc    Get all bookings (admin)
// @route   GET /api/admin/bookings
const getAllBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) query.bookingStatus = status;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('user', 'name email phoneNumber')
        .populate('car', 'name brand images city pricePerDay')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(query)
    ]);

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

// @desc    Update booking status (admin)
// @route   PUT /api/admin/bookings/:id
const updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingStatus } = req.body;

    const validStatuses = ['confirmed', 'cancelled', 'completed', 'rejected'];
    if (!validStatuses.includes(bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email')
      .populate('car', 'name brand pricePerDay city');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.'
      });
    }

    booking.bookingStatus = bookingStatus;

    if (bookingStatus === 'confirmed') {
      booking.paymentStatus = 'paid';
    }

    if (['cancelled', 'rejected'].includes(bookingStatus)) {
      booking.cancelledAt = new Date();
      if (booking.paymentStatus === 'paid') {
        booking.paymentStatus = 'refunded';
      }
    }

    await booking.save();

    res.status(200).json({
      success: true,
      message: `Booking ${bookingStatus} successfully.`,
      data: { booking }
    });
  } catch (error) {
    next(error);
  }
};

// ─── User Management ───

// @desc    Get all users (admin)
// @route   GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = { role: 'user' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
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

// @desc    Block/unblock user
// @route   PUT /api/admin/users/:id/block
const toggleBlockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot block an admin user.'
      });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully.`,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllCars,
  addCar,
  updateCar,
  deleteCar,
  getAllBookings,
  updateBookingStatus,
  getAllUsers,
  toggleBlockUser
};
