import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchMyBookings } from '../store/slices/bookingSlice';
import BookingCard from '../components/booking/BookingCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';

const statusTabs = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' }
];

const Bookings = () => {
  const dispatch = useDispatch();
  const { bookings, pagination, loading } = useSelector((s) => s.bookings);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchMyBookings({ status: status || undefined, page, limit: 10 }));
  }, [dispatch, status, page]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white mb-1">My Bookings</h1>
        <p className="text-slate-500 text-sm mb-6">{pagination?.total || 0} total bookings</p>
      </motion.div>

      {/* Status Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => { setStatus(tab.value); setPage(1); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-300 ${
              status === tab.value
                ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-dark-900 font-bold shadow-glow'
                : 'bg-white/[0.04] text-slate-400 border border-white/[0.06] hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSkeleton type="table" count={4} />
      ) : bookings.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-slate-400 text-lg mb-1">No bookings found</p>
          <p className="text-slate-600 text-sm">Your bookings will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b, i) => <BookingCard key={b._id} booking={b} index={i} />)}
        </div>
      )}

      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button onClick={() => setPage(page - 1)} disabled={page <= 1} className="p-2 rounded-lg border border-white/[0.06] text-slate-400 disabled:opacity-40 hover:bg-white/[0.06]">
            <HiChevronLeft />
          </button>
          <span className="text-sm text-slate-500">Page {page} of {pagination.pages}</span>
          <button onClick={() => setPage(page + 1)} disabled={page >= pagination.pages} className="p-2 rounded-lg border border-white/[0.06] text-slate-400 disabled:opacity-40 hover:bg-white/[0.06]">
            <HiChevronRight />
          </button>
        </div>
      )}
    </div>
  );
};

export default Bookings;
