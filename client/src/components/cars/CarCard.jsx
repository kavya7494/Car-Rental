import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaStar, FaGasPump, FaCogs, FaUsers, FaMapMarkerAlt } from 'react-icons/fa';
import { formatINR } from '../../utils/formatters';

const CarCard = ({ car, index = 0 }) => {
  const imgUrl = car.images?.[0]?.url || 'https://via.placeholder.com/400x250?text=No+Image';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card overflow-hidden group hover:border-primary-500/20 transition-all duration-500"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={imgUrl}
          alt={car.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900/60 via-transparent to-transparent" />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="bg-dark-900/70 text-white text-xs font-semibold px-2.5 py-1 rounded-lg backdrop-blur-md border border-white/10">
            {car.brand}
          </span>
          <span className="bg-primary-500/80 text-dark-900 text-xs font-bold px-2.5 py-1 rounded-lg backdrop-blur-md">
            {car.category}
          </span>
        </div>
        {car.isAvailable !== false ? (
          <span className="absolute top-3 right-3 bg-emerald-500/80 text-white text-xs font-semibold px-2.5 py-1 rounded-lg backdrop-blur-md">
            Available
          </span>
        ) : (
          <span className="absolute top-3 right-3 bg-red-500/80 text-white text-xs font-semibold px-2.5 py-1 rounded-lg backdrop-blur-md">
            Unavailable
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-bold text-lg text-white group-hover:text-primary-400 transition-colors duration-300">
            {car.brand} {car.name}
          </h3>
          <div className="flex items-center gap-1 text-primary-400 text-sm">
            <FaStar className="text-xs" />
            <span className="font-semibold text-slate-300 text-sm">{car.rating?.toFixed(1)}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-slate-500 text-sm mb-4">
          <FaMapMarkerAlt className="text-primary-500/60 text-xs" />
          <span>{car.city}</span>
        </div>

        {/* Specs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {[
            { icon: FaGasPump, text: car.fuelType },
            { icon: FaCogs, text: car.transmission },
            { icon: FaUsers, text: `${car.seats} Seats` }
          ].map((spec) => (
            <span key={spec.text} className="inline-flex items-center gap-1.5 bg-white/[0.04] text-slate-400 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-white/[0.06]">
              <spec.icon className="text-primary-500/60 text-[10px]" /> {spec.text}
            </span>
          ))}
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
          <div>
            <span className="text-2xl font-bold text-gradient">{formatINR(car.pricePerDay)}</span>
            <span className="text-slate-600 text-sm">/day</span>
          </div>
          <Link
            to={`/cars/${car._id}`}
            className="bg-white/[0.06] hover:bg-primary-500/10 text-slate-300 hover:text-primary-400 text-sm font-medium px-5 py-2.5 rounded-xl border border-white/[0.06] hover:border-primary-500/20 transition-all duration-300"
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default CarCard;
