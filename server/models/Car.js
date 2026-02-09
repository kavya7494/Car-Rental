const mongoose = require('mongoose');

const INDIAN_CITIES = [
  'Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Hyderabad',
  'Pune', 'Chandigarh', 'Jaipur', 'Kolkata'
];

const FUEL_TYPES = ['Petrol', 'Diesel', 'CNG', 'Electric'];
const TRANSMISSION_TYPES = ['Manual', 'Automatic'];
const CATEGORIES = ['Hatchback', 'Sedan', 'SUV', 'Luxury', 'Electric'];
const BRANDS = ['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Kia', 'Toyota'];

const carSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Car name is required'],
    trim: true,
    maxlength: [100, 'Car name cannot exceed 100 characters']
  },
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    enum: {
      values: BRANDS,
      message: '{VALUE} is not a supported brand'
    }
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: CATEGORIES,
      message: '{VALUE} is not a supported category'
    }
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    enum: {
      values: INDIAN_CITIES,
      message: '{VALUE} is not a supported city'
    }
  },
  pricePerDay: {
    type: Number,
    required: [true, 'Price per day is required'],
    min: [500, 'Price must be at least ₹500'],
    max: [50000, 'Price cannot exceed ₹50,000']
  },
  fuelType: {
    type: String,
    required: [true, 'Fuel type is required'],
    enum: {
      values: FUEL_TYPES,
      message: '{VALUE} is not a supported fuel type'
    }
  },
  transmission: {
    type: String,
    required: [true, 'Transmission type is required'],
    enum: {
      values: TRANSMISSION_TYPES,
      message: '{VALUE} is not a supported transmission type'
    }
  },
  seats: {
    type: Number,
    required: [true, 'Number of seats is required'],
    min: [2, 'Minimum 2 seats'],
    max: [8, 'Maximum 8 seats']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
    default: ''
  },
  images: [{
    url: { type: String, required: true },
    publicId: { type: String, default: '' }
  }],
  rating: {
    type: Number,
    default: 4.0,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  features: [{
    type: String,
    trim: true
  }],
  isAvailable: {
    type: Boolean,
    default: true
  },
  year: {
    type: Number,
    default: new Date().getFullYear()
  },
  mileage: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Indexes for optimized queries
carSchema.index({ city: 1, isAvailable: 1 });
carSchema.index({ brand: 1 });
carSchema.index({ category: 1 });
carSchema.index({ pricePerDay: 1 });
carSchema.index({ fuelType: 1 });
carSchema.index({ transmission: 1 });
carSchema.index({ city: 1, fuelType: 1, transmission: 1, pricePerDay: 1 });
carSchema.index({ name: 'text', brand: 'text', description: 'text' });

// Virtual for formatted price
carSchema.virtual('formattedPrice').get(function () {
  return `₹${this.pricePerDay.toLocaleString('en-IN')}`;
});

carSchema.set('toJSON', { virtuals: true });
carSchema.set('toObject', { virtuals: true });

// Statics
carSchema.statics.INDIAN_CITIES = INDIAN_CITIES;
carSchema.statics.FUEL_TYPES = FUEL_TYPES;
carSchema.statics.TRANSMISSION_TYPES = TRANSMISSION_TYPES;
carSchema.statics.CATEGORIES = CATEGORIES;
carSchema.statics.BRANDS = BRANDS;

module.exports = mongoose.model('Car', carSchema);
