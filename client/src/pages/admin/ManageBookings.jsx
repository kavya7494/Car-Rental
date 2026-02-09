import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { fetchAdminBookings, updateBookingStatus } from '../../store/slices/adminSlice';
import { formatINR, formatDate, getStatusColor } from '../../utils/formatters';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

const statusTabs = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'rejected', label: 'Rejected' }
];

const ManageBookings = () => {
  const dispatch = useDispatch();
  const { bookings, bookingsPagination, loading } = useSelector((s) => s.admin);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchAdminBookings({ status: status || undefined, page, limit: 20 }));
  }, [dispatch, status, page]);

  const handleStatus = async (id, newStatus) => {
    try {
      await dispatch(updateBookingStatus({ id, bookingStatus: newStatus })).unwrap();
      toast.success(`Booking ${newStatus} successfully`);
    } catch (err) {
      toast.error(err || 'Failed to update booking');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Manage Bookings</h1>

      {/* Status Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => { setStatus(tab.value); setPage(1); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-300 ${
              status === tab.value ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-dark-900 font-bold shadow-glow' : 'bg-white/[0.04] text-slate-400 border border-white/[0.06] hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSkeleton type="table" count={6} />
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/[0.02]">
                <tr>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">User</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Car</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Dates</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Amount</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Status</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Payment</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {bookings.map((b, i) => (
                  <motion.tr key={b._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-white">{b.user?.name}</p>
                      <p className="text-xs text-slate-500">{b.user?.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <img src={b.car?.images?.[0]?.url || 'https://via.placeholder.com/36'} alt="" className="w-9 h-7 rounded object-cover" />
                        <span className="text-sm text-slate-300">{b.car?.brand} {b.car?.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      <div>{formatDate(b.pickupDate)}</div>
                      <div className="text-slate-600">to {formatDate(b.dropDate)}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-white">{formatINR(b.totalAmount)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${getStatusColor(b.bookingStatus)}`}>
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${getStatusColor(b.paymentStatus)}`}>
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {b.bookingStatus === 'pending' && (
                          <>
                            <button onClick={() => handleStatus(b._id, 'confirmed')} className="text-xs bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 font-medium px-3 py-1.5 rounded-lg transition-colors">Approve</button>
                            <button onClick={() => handleStatus(b._id, 'rejected')} className="text-xs bg-red-500/15 text-red-400 hover:bg-red-500/25 font-medium px-3 py-1.5 rounded-lg transition-colors">Reject</button>
                          </>
                        )}
                        {b.bookingStatus === 'confirmed' && (
                          <>
                            <button onClick={() => handleStatus(b._id, 'completed')} className="text-xs bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 font-medium px-3 py-1.5 rounded-lg transition-colors">Complete</button>
                            <button onClick={() => handleStatus(b._id, 'cancelled')} className="text-xs bg-red-500/15 text-red-400 hover:bg-red-500/25 font-medium px-3 py-1.5 rounded-lg transition-colors">Cancel</button>
                          </>
                        )}
                        {['completed', 'cancelled', 'rejected'].includes(b.bookingStatus) && (
                          <span className="text-xs text-slate-600">—</span>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {bookings.length === 0 && <p className="text-center text-slate-600 text-sm py-12">No bookings found</p>}
        </div>
      )}

      {bookingsPagination && bookingsPagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(page - 1)} disabled={page <= 1} className="px-4 py-2 text-sm border border-white/[0.06] text-slate-400 rounded-lg disabled:opacity-40 hover:bg-white/[0.06] transition-colors">Previous</button>
          <span className="text-sm text-slate-500">Page {page} of {bookingsPagination.pages}</span>
          <button onClick={() => setPage(page + 1)} disabled={page >= bookingsPagination.pages} className="px-4 py-2 text-sm border border-white/[0.06] text-slate-400 rounded-lg disabled:opacity-40 hover:bg-white/[0.06] transition-colors">Next</button>
        </div>
      )}
    </div>
  );
};

export default ManageBookings;
