const { body, validationResult } = require('express-validator');

// Handle validation errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

// Registration validation
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase, and number'),
  body('phoneNumber')
    .optional()
    .matches(/^(\+91)?[6-9]\d{9}$/).withMessage('Please enter a valid Indian phone number'),
  validate
];

// Login validation
const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
  validate
];

// Car validation
const carValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Car name is required')
    .isLength({ max: 100 }).withMessage('Car name cannot exceed 100 characters'),
  body('brand')
    .trim()
    .notEmpty().withMessage('Brand is required')
    .isIn(['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Kia', 'Toyota'])
    .withMessage('Invalid brand'),
  body('category')
    .trim()
    .notEmpty().withMessage('Category is required')
    .isIn(['Hatchback', 'Sedan', 'SUV', 'Luxury', 'Electric'])
    .withMessage('Invalid category'),
  body('city')
    .trim()
    .notEmpty().withMessage('City is required')
    .isIn(['Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Hyderabad', 'Pune', 'Chandigarh', 'Jaipur', 'Kolkata'])
    .withMessage('Invalid city'),
  body('pricePerDay')
    .notEmpty().withMessage('Price per day is required')
    .isNumeric().withMessage('Price must be a number')
    .custom(val => val >= 500 && val <= 50000).withMessage('Price must be between ₹500 and ₹50,000'),
  body('fuelType')
    .trim()
    .notEmpty().withMessage('Fuel type is required')
    .isIn(['Petrol', 'Diesel', 'CNG', 'Electric'])
    .withMessage('Invalid fuel type'),
  body('transmission')
    .trim()
    .notEmpty().withMessage('Transmission is required')
    .isIn(['Manual', 'Automatic'])
    .withMessage('Invalid transmission type'),
  body('seats')
    .notEmpty().withMessage('Seats is required')
    .isInt({ min: 2, max: 8 }).withMessage('Seats must be between 2 and 8'),
  validate
];

// Booking validation
const bookingValidation = [
  body('carId')
    .notEmpty().withMessage('Car ID is required')
    .isMongoId().withMessage('Invalid car ID'),
  body('pickupDate')
    .notEmpty().withMessage('Pickup date is required')
    .isISO8601().withMessage('Invalid pickup date format'),
  body('dropDate')
    .notEmpty().withMessage('Drop date is required')
    .isISO8601().withMessage('Invalid drop date format')
    .custom((dropDate, { req }) => {
      if (new Date(dropDate) <= new Date(req.body.pickupDate)) {
        throw new Error('Drop date must be after pickup date');
      }
      return true;
    }),
  validate
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  carValidation,
  bookingValidation
};
