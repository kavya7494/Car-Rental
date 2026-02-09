const Car = require('../models/Car');
const Booking = require('../models/Booking');

// @desc    Get all cars with filters
// @route   GET /api/cars
const getCars = async (req, res, next) => {
  try {
    const {
      city,
      brand,
      category,
      fuelType,
      transmission,
      minPrice,
      maxPrice,
      seats,
      search,
      sortBy,
      page = 1,
      limit = 12,
      pickupDate,
      dropDate
    } = req.query;

    const query = { isAvailable: true };

    if (city) query.city = city;
    if (brand) query.brand = brand;
    if (category) query.category = category;
    if (fuelType) query.fuelType = fuelType;
    if (transmission) query.transmission = transmission;
    if (seats) query.seats = parseInt(seats);

    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = parseInt(minPrice);
      if (maxPrice) query.pricePerDay.$lte = parseInt(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Sort options
    let sortOption = { createdAt: -1 };
    if (sortBy === 'price_low') sortOption = { pricePerDay: 1 };
    else if (sortBy === 'price_high') sortOption = { pricePerDay: -1 };
    else if (sortBy === 'rating') sortOption = { rating: -1 };
    else if (sortBy === 'newest') sortOption = { createdAt: -1 };

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    let cars = await Car.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Filter out cars with date overlaps if dates provided
    if (pickupDate && dropDate) {
      const bookedCarIds = await Booking.find({
        bookingStatus: { $in: ['pending', 'confirmed'] },
        $or: [{
          pickupDate: { $lt: new Date(dropDate) },
          dropDate: { $gt: new Date(pickupDate) }
        }]
      }).distinct('car');

      cars = cars.filter(car => !bookedCarIds.some(id => id.toString() === car._id.toString()));
    }

    const total = await Car.countDocuments(query);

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

// @desc    Get single car
// @route   GET /api/cars/:id
const getCarById = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id).lean();

    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    res.status(200).json({
      success: true,
      data: { car }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get available cities
// @route   GET /api/cars/cities
const getCities = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        cities: Car.INDIAN_CITIES,
        fuelTypes: Car.FUEL_TYPES,
        transmissionTypes: Car.TRANSMISSION_TYPES,
        categories: Car.CATEGORIES,
        brands: Car.BRANDS
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check car availability for dates
// @route   POST /api/cars/:id/check-availability
const checkAvailability = async (req, res, next) => {
  try {
    const { pickupDate, dropDate } = req.body;
    const carId = req.params.id;

    if (!pickupDate || !dropDate) {
      return res.status(400).json({
        success: false,
        message: 'Pickup and drop dates are required.'
      });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found.'
      });
    }

    if (!car.isAvailable) {
      return res.status(200).json({
        success: true,
        data: { available: false, reason: 'Car is currently unavailable.' }
      });
    }

    const hasOverlap = await Booking.hasOverlap(carId, pickupDate, dropDate);

    const diffTime = Math.abs(new Date(dropDate) - new Date(pickupDate));
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const totalAmount = totalDays * car.pricePerDay;

    res.status(200).json({
      success: true,
      data: {
        available: !hasOverlap,
        totalDays,
        totalAmount,
        pricePerDay: car.pricePerDay,
        reason: hasOverlap ? 'Car is already booked for selected dates.' : null
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCars, getCarById, getCities, checkAvailability };
