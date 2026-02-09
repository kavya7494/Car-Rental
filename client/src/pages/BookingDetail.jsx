import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FaMapMarkerAlt, FaCalendarAlt, FaCar, FaGasPump, FaCogs, FaUsers, FaCreditCard, FaLock, FaCheckCircle } from 'react-icons/fa';
import { HiX } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { fetchBookingById, cancelBooking, createPaymentOrder, verifyPayment } from '../store/slices/bookingSlice';
import { formatINR, formatDate, getStatusColor } from '../utils/formatters';
import LoadingSkeleton from '../components/common/LoadingSkeleton';

const BookingDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedBooking: booking, loading } = useSelector((s) => s.bookings);
  const { user } = useSelector((s) => s.auth);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancel, setShowCancel] = useState(false);
  const [paymentModal, setPaymentModal] = useState(null);
  const [payProcessing, setPayProcessing] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);

  useEffect(() => { dispatch(fetchBookingById(id)); }, [id, dispatch]);

  const handleCancel = async () => {
    try {
      await dispatch(cancelBooking({ id, reason: cancelReason || 'Cancelled by user' })).unwrap();
      toast.success('Booking cancelled successfully');
      setShowCancel(false);
    } catch (err) {
      toast.error(err || 'Cancellation failed');
    }
  };

  const handlePay = async () => {
    try {
      const orderResult = await dispatch(createPaymentOrder(booking._id)).unwrap();
      setPaymentModal({
        orderId: orderResult.orderId,
        amount: orderResult.amount / 100,
        carName: orderResult.carName || `${booking.car?.brand} ${booking.car?.name}`,
        bookingId: booking._id
      });
    } catch (err) {
      toast.error(err || 'Payment initiation failed');
    }
  };

  const handleConfirmPayment = async () => {
    setPayProcessing(true);
    try {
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
        dispatch(fetchBookingById(id));
      }, 2000);
    } catch (err) {
      setPayProcessing(false);
      toast.error('Payment failed. Please try again.');
    }
  };

  if (loading || !booking) return <div className="max-w-4xl mx-auto px-4 py-8"><LoadingSkeleton type="detail" /></div>;

  const car = booking.car;
  const imgUrl = car?.images?.[0]?.url || 'https://via.placeholder.com/400x250?text=Car';
  const canCancel = ['pending', 'confirmed'].includes(booking.bookingStatus);
  const canPay = booking.bookingStatus === 'pending' && booking.paymentStatus === 'pending';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate('/bookings')} className="text-sm text-slate-500 hover:text-primary-400 mb-4 inline-block transition-colors">&larr; Back to Bookings</button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
        {/* Car Image Header */}
        <div className="h-48 sm:h-64 relative">
          <img src={imgUrl} alt={car?.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-dark-900/30 to-transparent" />
          <div className="absolute bottom-4 left-6 text-white">
            <h1 className="text-2xl font-bold">{car?.brand} {car?.name}</h1>
            <div className="flex items-center gap-2 text-sm mt-1 text-white/70">
              <FaMapMarkerAlt /> {booking.pickupCity}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Status */}
          <div className="flex flex-wrap gap-3">
            <span className={`text-sm font-semibold px-4 py-1.5 rounded-lg ${getStatusColor(booking.bookingStatus)}`}>
              Booking: {booking.bookingStatus?.charAt(0).toUpperCase() + booking.bookingStatus?.slice(1)}
            </span>
            <span className={`text-sm font-semibold px-4 py-1.5 rounded-lg ${getStatusColor(booking.paymentStatus)}`}>
              Payment: {booking.paymentStatus?.charAt(0).toUpperCase() + booking.paymentStatus?.slice(1)}
            </span>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-1"><FaCalendarAlt className="text-primary-500/60" /> Pickup</div>
              <p className="font-semibold text-white">{formatDate(booking.pickupDate)}</p>
            </div>
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-1"><FaCalendarAlt className="text-primary-500/60" /> Drop-off</div>
              <p className="font-semibold text-white">{formatDate(booking.dropDate)}</p>
            </div>
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-1"><FaCar className="text-primary-500/60" /> Duration</div>
              <p className="font-semibold text-white">{booking.totalDays} day{booking.totalDays > 1 ? 's' : ''}</p>
            </div>
            <div className="bg-primary-500/[0.08] border border-primary-500/20 rounded-xl p-4">
              <div className="text-sm text-primary-400/80 mb-1">Total Amount</div>
              <p className="text-2xl font-bold text-gradient">{formatINR(booking.totalAmount)}</p>
            </div>
          </div>

          {/* Car Specs */}
          <div className="flex flex-wrap gap-3">
            {car?.fuelType && <span className="inline-flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] text-slate-400 text-sm px-3 py-1.5 rounded-lg"><FaGasPump className="text-primary-500/60" />{car.fuelType}</span>}
            {car?.transmission && <span className="inline-flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] text-slate-400 text-sm px-3 py-1.5 rounded-lg"><FaCogs className="text-primary-500/60" />{car.transmission}</span>}
            {car?.seats && <span className="inline-flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] text-slate-400 text-sm px-3 py-1.5 rounded-lg"><FaUsers className="text-primary-500/60" />{car.seats} Seats</span>}
          </div>

          {/* Booking ID */}
          <div className="text-xs text-slate-600">
            Booking ID: <span className="font-mono text-slate-500">{booking._id}</span>
            {booking.razorpayPaymentId && <span className="ml-4">Payment ID: <span className="font-mono text-slate-500">{booking.razorpayPaymentId}</span></span>}
          </div>

          {booking.cancellationReason && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
              <p className="text-sm text-red-400"><strong>Cancellation Reason:</strong> {booking.cancellationReason}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            {canPay && (
              <button onClick={handlePay} className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-dark-900 font-bold px-6 py-3 rounded-xl transition-all duration-300 shadow-glow hover:shadow-glow-lg">
                Pay {formatINR(booking.totalAmount)}
              </button>
            )}
            {canCancel && (
              <button onClick={() => setShowCancel(!showCancel)} className="border border-red-500/30 text-red-400 hover:bg-red-500/10 font-medium px-6 py-3 rounded-xl transition-all duration-300">
                Cancel Booking
              </button>
            )}
          </div>

          {/* Cancel Form */}
          {showCancel && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 space-y-3">
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Reason for cancellation (optional)"
                className="w-full bg-dark-800/80 border border-red-500/20 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:ring-2 focus:ring-red-500/30 outline-none resize-none"
                rows={3}
              />
              <div className="flex gap-2">
                <button onClick={handleCancel} className="bg-red-600 hover:bg-red-700 text-white font-medium px-5 py-2 rounded-lg text-sm transition-colors">Confirm Cancel</button>
                <button onClick={() => setShowCancel(false)} className="text-slate-500 hover:text-slate-300 text-sm font-medium px-4 py-2 transition-colors">Never mind</button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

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
                    <p className="text-slate-400 text-sm">Your booking is confirmed.</p>
                  </motion.div>
                ) : (
                  <>
                    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 mb-5">
                      <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">Order Summary</p>
                      <div className="flex items-center justify-between">
                        <span className="text-white font-medium">{paymentModal.carName}</span>
                        <span className="text-2xl font-bold text-gradient">{formatINR(paymentModal.amount)}</span>
                      </div>
                    </div>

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

                    <button
                      onClick={handleConfirmPayment}
                      disabled={payProcessing}
                      className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 disabled:opacity-60 text-dark-900 font-bold py-4 rounded-xl transition-all duration-300 shadow-glow hover:shadow-glow-lg flex items-center justify-center gap-2"
                    >
                      {payProcessing ? (
                        <>
                          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                          Processing...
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

export default BookingDetail;
