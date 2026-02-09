import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FaStar, FaGasPump, FaCogs, FaUsers, FaMapMarkerAlt, FaCalendarAlt, FaCheck, FaCreditCard, FaLock, FaCheckCircle } from 'react-icons/fa';
import { HiX } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { fetchCarById, checkAvailability, clearAvailability } from '../store/slices/carSlice';
import { createBooking, createPaymentOrder, verifyPayment } from '../store/slices/bookingSlice';
import { formatINR, calcDays } from '../utils/formatters';
import LoadingSkeleton from '../components/common/LoadingSkeleton';

const CarDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedCar: car, loading, availability } = useSelector((s) => s.cars);
  const { user } = useSelector((s) => s.auth);
  const { loading: bookingLoading } = useSelector((s) => s.bookings);

  const [selectedImg, setSelectedImg] = useState(0);
  const [dates, setDates] = useState({ pickupDate: '', dropDate: '' });
  const [paymentModal, setPaymentModal] = useState(null); // { orderId, amount, carName, bookingId }
  const [payProcessing, setPayProcessing] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);

  useEffect(() => {
    dispatch(fetchCarById(id));
    return () => { dispatch(clearAvailability()); };
  }, [id, dispatch]);

  const handleCheck = () => {
    if (!dates.pickupDate || !dates.dropDate) return toast.error('Please select both dates');
    if (new Date(dates.dropDate) <= new Date(dates.pickupDate)) return toast.error('Drop date must be after pickup date');
    if (new Date(dates.pickupDate) < new Date(new Date().toDateString())) return toast.error('Pickup date cannot be in the past');
    dispatch(checkAvailability({ id, ...dates }));
  };

  const handleBook = async () => {
    if (!user) return navigate('/login', { state: { from: { pathname: `/cars/${id}` } } });
    if (!availability?.available) return toast.error('Car is not available for selected dates');

    try {
      const bookingResult = await dispatch(createBooking({ carId: id, ...dates })).unwrap();
      const orderResult = await dispatch(createPaymentOrder(bookingResult._id)).unwrap();
      setPaymentModal({
        orderId: orderResult.orderId,
        amount: orderResult.amount / 100,
        carName: orderResult.carName || `${car.brand} ${car.name}`,
        bookingId: bookingResult._id
      });
    } catch (err) {
      toast.error(err || 'Booking failed');
    }
  };

  const handleConfirmPayment = async () => {
    setPayProcessing(true);
    try {
      // Simulate payment processing delay for realism
      await new Promise(r => setTimeout(r, 2000));
      await dispatch(verifyPayment({
        bookingId: paymentModal.bookingId,
        mockPaymentId: 'pay_' + Date.now()
      })).unwrap();
      setPayProcessing(false);
      setPaySuccess(true);
      toast.success('Payment successful! Booking confirmed.');
      setTimeout(() => {
        setPaymentModal(null);
        setPaySuccess(false);
        navigate(`/bookings/${paymentModal.bookingId}`);
      }, 2000);
    } catch (err) {
      setPayProcessing(false);
      toast.error('Payment failed. Please try again.');
    }
  };

  if (loading || !car) return <div className="max-w-5xl mx-auto px-4 py-8"><LoadingSkeleton type="detail" /></div>;

  const images = car.images?.length ? car.images : [{ url: 'https://via.placeholder.com/800x500?text=No+Image' }];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Images & Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Image */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
            <div className="h-64 sm:h-96 relative">
              <img src={images[selectedImg]?.url} alt={car.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-900/50 via-transparent to-transparent" />
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <span className="bg-dark-900/70 text-white text-xs font-semibold px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/10">{car.brand}</span>
                <span className="bg-primary-500/80 text-dark-900 text-xs font-bold px-3 py-1.5 rounded-lg backdrop-blur-md">{car.category}</span>
              </div>
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-4 overflow-x-auto">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImg(i)} className={`w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all duration-300 ${i === selectedImg ? 'border-primary-500 shadow-glow' : 'border-white/[0.06] opacity-60 hover:opacity-100'}`}>
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">{car.brand} {car.name}</h1>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                  <span className="flex items-center gap-1.5"><FaMapMarkerAlt className="text-primary-500/60 text-xs" />{car.city}</span>
                  <span className="flex items-center gap-1.5"><FaStar className="text-primary-400 text-xs" />{car.rating?.toFixed(1)}</span>
                  <span>{car.year}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold text-gradient">{formatINR(car.pricePerDay)}</span>
                <span className="text-slate-600 text-sm">/day</span>
              </div>
            </div>

            {car.description && <p className="text-slate-400 leading-relaxed mb-7">{car.description}</p>}

            {/* Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
              {[
                { icon: FaGasPump, label: 'Fuel', value: car.fuelType },
                { icon: FaCogs, label: 'Transmission', value: car.transmission },
                { icon: FaUsers, label: 'Seats', value: car.seats },
                { icon: FaCalendarAlt, label: 'Mileage', value: car.mileage || 'N/A' }
              ].map((spec) => (
                <div key={spec.label} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 text-center">
                  <spec.icon className="text-primary-500/60 text-lg mx-auto mb-2" />
                  <p className="text-xs text-slate-600 mb-1">{spec.label}</p>
                  <p className="font-semibold text-white text-sm">{spec.value}</p>
                </div>
              ))}
            </div>

            {/* Features */}
            {car.features?.length > 0 && (
              <div>
                <h3 className="font-bold text-white mb-3">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {car.features.map((f) => (
                    <span key={f} className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 text-xs font-medium px-3 py-1.5 rounded-lg border border-emerald-500/20">
                      <FaCheck className="text-emerald-400 text-[10px]" /> {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Right: Booking Box */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6 sticky top-24"
          >
            <h3 className="font-bold text-lg text-white mb-5">Book This Car</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Pickup Date</label>
                <input
                  type="date"
                  value={dates.pickupDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDates({ ...dates, pickupDate: e.target.value })}
                  className="w-full bg-dark-800/80 border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/30 outline-none transition-all duration-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Drop Date</label>
                <input
                  type="date"
                  value={dates.dropDate}
                  min={dates.pickupDate || new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDates({ ...dates, dropDate: e.target.value })}
                  className="w-full bg-dark-800/80 border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/30 outline-none transition-all duration-300"
                />
              </div>

              <button
                onClick={handleCheck}
                className="w-full bg-white/[0.06] hover:bg-white/[0.1] text-white font-medium py-3 rounded-xl border border-white/[0.06] transition-all duration-300"
              >
                Check Availability
              </button>

              {/* Availability Result */}
              {availability && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="border border-white/[0.06] rounded-xl p-5 bg-white/[0.02]">
                  {availability.available ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                        <FaCheck /> Available!
                      </div>
                      <div className="space-y-2.5 text-sm text-slate-400">
                        <div className="flex justify-between">
                          <span>Duration</span>
                          <span className="font-medium text-slate-300">{availability.totalDays} day{availability.totalDays > 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Price/day</span>
                          <span className="font-medium text-slate-300">{formatINR(availability.pricePerDay)}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/[0.06] pt-3 text-base">
                          <span className="font-semibold text-white">Total</span>
                          <span className="font-bold text-gradient">{formatINR(availability.totalAmount)}</span>
                        </div>
                      </div>
                      <button
                        onClick={handleBook}
                        disabled={bookingLoading}
                        className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 disabled:opacity-50 text-dark-900 font-bold py-3 rounded-xl transition-all duration-300 shadow-glow hover:shadow-glow-lg"
                      >
                        {bookingLoading ? 'Processing...' : `Pay ${formatINR(availability.totalAmount)}`}
                      </button>
                    </div>
                  ) : (
                    <div className="text-red-400 text-sm font-medium">
                      {availability.reason || 'Car not available for selected dates. Please try different dates.'}
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {!user && (
              <p className="text-xs text-slate-600 text-center mt-5">
                You need to <span className="text-primary-400 font-medium cursor-pointer hover:text-primary-300 transition-colors" onClick={() => navigate('/login')}>login</span> to book.
              </p>
            )}
          </motion.div>
        </div>
      </div>

      {/* Payment Modal */}
      <AnimatePresence>
        {paymentModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-dark-800 border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-dark-900/30 rounded-xl flex items-center justify-center">
                      <FaLock className="text-dark-900 text-sm" />
                    </div>
                    <div>
                      <h3 className="font-bold text-dark-900 text-lg">Secure Payment</h3>
                      <p className="text-dark-900/60 text-xs">EliteWheels Checkout</p>
                    </div>
                  </div>
                  {!payProcessing && !paySuccess && (
                    <button onClick={() => setPaymentModal(null)} className="text-dark-900/50 hover:text-dark-900 transition-colors">
                      <HiX className="text-xl" />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-6">
                {paySuccess ? (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center py-8">
                    <FaCheckCircle className="text-emerald-400 text-6xl mx-auto mb-4" />
                    <h4 className="text-xl font-bold text-white mb-2">Payment Successful!</h4>
                    <p className="text-slate-400 text-sm">Redirecting to your booking...</p>
                  </motion.div>
                ) : (
                  <>
                    {/* Order Summary */}
                    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 mb-5">
                      <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">Order Summary</p>
                      <div className="flex items-center justify-between">
                        <span className="text-white font-medium">{paymentModal.carName}</span>
                        <span className="text-2xl font-bold text-gradient">{formatINR(paymentModal.amount)}</span>
                      </div>
                      <p className="text-slate-600 text-xs mt-1 font-mono">Order: {paymentModal.orderId?.slice(0, 24)}...</p>
                    </div>

                    {/* Simulated Card Input (visual only) */}
                    <div className="space-y-3 mb-6">
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Card Number</label>
                        <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 flex items-center gap-3">
                          <FaCreditCard className="text-slate-600" />
                          <span className="text-slate-300 text-sm font-mono tracking-wider">4111 •••• •••• 1111</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">Expiry</label>
                          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3">
                            <span className="text-slate-300 text-sm font-mono">12/28</span>
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">CVV</label>
                          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3">
                            <span className="text-slate-300 text-sm font-mono">•••</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Pay Button */}
                    <button
                      onClick={handleConfirmPayment}
                      disabled={payProcessing}
                      className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 disabled:opacity-60 text-dark-900 font-bold py-4 rounded-xl transition-all duration-300 shadow-glow hover:shadow-glow-lg flex items-center justify-center gap-2"
                    >
                      {payProcessing ? (
                        <>
                          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                          Processing Payment...
                        </>
                      ) : (
                        <>
                          <FaLock className="text-sm" />
                          Pay {formatINR(paymentModal.amount)}
                        </>
                      )}
                    </button>

                    <p className="text-center text-xs text-slate-600 mt-4 flex items-center justify-center gap-1.5">
                      <FaLock className="text-[10px]" /> Secured by EliteWheels • Demo Mode
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CarDetail;
