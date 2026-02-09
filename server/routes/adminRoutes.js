const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllCars,
  addCar,
  updateCar,
  deleteCar,
  getAllBookings,
  updateBookingStatus,
  getAllUsers,
  toggleBlockUser
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const { carValidation } = require('../utils/validators');

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

// Dashboard
router.get('/dashboard', getDashboardStats);

// Car management
router.get('/cars', getAllCars);
router.post('/cars', upload.array('images', 5), carValidation, addCar);
router.put('/cars/:id', upload.array('images', 5), updateCar);
router.delete('/cars/:id', deleteCar);

// Booking management
router.get('/bookings', getAllBookings);
router.put('/bookings/:id', updateBookingStatus);

// User management
router.get('/users', getAllUsers);
router.put('/users/:id/block', toggleBlockUser);

module.exports = router;
