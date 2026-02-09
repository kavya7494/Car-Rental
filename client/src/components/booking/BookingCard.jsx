import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCar, FaMapMarkerAlt, FaCalendarAlt } from 'react-icons/fa';
import { formatINR, formatDate, getStatusColor } from '../../utils/formatters';

const BookingCard = ({ booking, index = 0 }) => {
  const car = booking.car;
  const imgUrl = car?.images?.[0]?.url || 'https://via.placeholder.com/100x70?text=Car';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="glass-card overflow-hidden hover:border-white/[0.1] transition-all duration-300"
    >
      <div className="flex flex-col sm:flex-row">
        {/* Image */}
        <div className="sm:w-48 h-36 sm:h-auto shrink-0 relative">
          <img src={imgUrl} alt={car?.name} className="w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-dark-900/40 hidden sm:block" />
        </div>

        {/* Content */}
        <div className="flex-1 p-5">
          <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="font-bold text-lg text-white">
                {car?.brand} {car?.name}
              </h3>
              <div className="flex items-center gap-1.5 text-slate-500 text-sm mt-1">
                <FaMapMarkerAlt className="text-primary-500/60 text-xs" />
                <span>{booking.pickupCity}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${getStatusColor(booking.bookingStatus)}`}>
                {booking.bookingStatus?.charAt(0).toUpperCase() + booking.bookingStatus?.slice(1)}
              </span>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${getStatusColor(booking.paymentStatus)}`}>
                {booking.paymentStatus?.charAt(0).toUpperCase() + booking.paymentStatus?.slice(1)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-3">
            <div className="flex items-center gap-1.5">
              <FaCalendarAlt className="text-primary-500/60 text-xs" />
              <span>{formatDate(booking.pickupDate)} → {formatDate(booking.dropDate)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FaCar className="text-primary-500/60 text-xs" />
              <span>{booking.totalDays} day{booking.totalDays > 1 ? 's' : ''}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
            <span className="text-xl font-bold text-gradient">{formatINR(booking.totalAmount)}</span>
            <Link
              to={`/bookings/${booking._id}`}
              className="text-sm font-medium text-slate-300 hover:text-primary-400 border border-white/[0.08] px-4 py-2 rounded-lg hover:border-primary-500/30 transition-all duration-300"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BookingCard;
