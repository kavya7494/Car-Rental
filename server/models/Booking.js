const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  car: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: [true, 'Car is required']
  },
  pickupDate: {
    type: Date,
    required: [true, 'Pickup date is required']
  },
  dropDate: {
    type: Date,
    required: [true, 'Drop date is required']
  },
  totalDays: {
    type: Number,
    required: true,
    min: [1, 'Minimum booking is 1 day']
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  bookingStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'rejected'],
    default: 'pending'
  },
  razorpayOrderId: {
    type: String,
    default: ''
  },
  razorpayPaymentId: {
    type: String,
    default: ''
  },
  razorpaySignature: {
    type: String,
    default: ''
  },
  pickupCity: {
    type: String,
    required: true
  },
  cancellationReason: {
    type: String,
    default: ''
  },
  cancelledAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ car: 1, pickupDate: 1, dropDate: 1 });
bookingSchema.index({ bookingStatus: 1 });
bookingSchema.index({ paymentStatus: 1 });
bookingSchema.index({ razorpayOrderId: 1 });

// Validate drop date is after pickup date
bookingSchema.pre('validate', function (next) {
  if (this.dropDate <= this.pickupDate) {
    this.invalidate('dropDate', 'Drop date must be after pickup date');
  }
  next();
});

// Calculate total days before saving
bookingSchema.pre('save', function (next) {
  if (this.isModified('pickupDate') || this.isModified('dropDate')) {
    const diffTime = Math.abs(this.dropDate - this.pickupDate);
    this.totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  next();
});

// Static method to check for date overlaps (prevent double booking)
bookingSchema.statics.hasOverlap = async function (carId, pickupDate, dropDate, excludeBookingId = null) {
  const query = {
    car: carId,
    bookingStatus: { $in: ['pending', 'confirmed'] },
    $or: [
      {
        pickupDate: { $lt: new Date(dropDate) },
        dropDate: { $gt: new Date(pickupDate) }
      }
    ]
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const overlap = await this.findOne(query);
  return !!overlap;
};

// Virtual for formatted amount
bookingSchema.virtual('formattedAmount').get(function () {
  return `₹${this.totalAmount.toLocaleString('en-IN')}`;
});

bookingSchema.set('toJSON', { virtuals: true });
bookingSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Booking', bookingSchema);
