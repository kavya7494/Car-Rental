import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { HiUsers, HiTruck, HiClipboardList, HiCurrencyRupee, HiTrendingUp } from 'react-icons/hi';
import { fetchDashboard } from '../../store/slices/adminSlice';
import { formatINR, formatDate, getStatusColor } from '../../utils/formatters';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

const statCards = [
  { key: 'totalUsers', label: 'Total Users', icon: HiUsers, color: 'bg-blue-500' },
  { key: 'totalCars', label: 'Total Cars', icon: HiTruck, color: 'bg-green-500' },
  { key: 'totalBookings', label: 'Total Bookings', icon: HiClipboardList, color: 'bg-purple-500' },
  { key: 'totalRevenue', label: 'Total Revenue', icon: HiCurrencyRupee, color: 'bg-primary-500', isCurrency: true }
];

const Dashboard = () => {
  const dispatch = useDispatch();
  const { dashboard, loading } = useSelector((s) => s.admin);

  useEffect(() => { dispatch(fetchDashboard()); }, [dispatch]);

  if (loading || !dashboard) return <LoadingSkeleton type="table" count={8} />;

  const { stats, bookingsByStatus, monthlyRevenue, topCars, recentBookings } = dashboard;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-500">{card.label}</span>
              <div className={`w-10 h-10 rounded-lg ${card.color}/20 flex items-center justify-center`}>
                <card.icon className={`text-lg ${card.color.replace('bg-', 'text-')}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">
              {card.isCurrency ? formatINR(stats[card.key]) : stats[card.key]?.toLocaleString('en-IN')}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booking Status Breakdown */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
          <h3 className="font-bold text-white mb-4">Bookings by Status</h3>
          <div className="space-y-3">
            {Object.entries(bookingsByStatus || {}).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${getStatusColor(status).replace('text-', 'bg-').split(' ')[0]}`} />
                  <span className="text-sm text-slate-400 capitalize">{status}</span>
                </div>
                <span className="font-semibold text-white">{count}</span>
              </div>
            ))}
            {Object.keys(bookingsByStatus || {}).length === 0 && <p className="text-slate-600 text-sm">No bookings yet</p>}
          </div>
        </motion.div>

        {/* Top Cars */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2"><HiTrendingUp className="text-primary-500" />Top Rented Cars</h3>
          <div className="space-y-3">
            {topCars?.map((car, i) => (
              <div key={car.carId} className="flex items-center justify-between py-2 border-b border-white/[0.06] last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-primary-500/15 text-primary-400 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  <span className="text-sm font-medium text-slate-300">{car.name}</span>
                </div>
                <span className="text-sm font-semibold text-white">{car.bookingCount} bookings</span>
              </div>
            ))}
            {(!topCars || topCars.length === 0) && <p className="text-slate-600 text-sm">No data yet</p>}
          </div>
        </motion.div>
      </div>

      {/* Monthly Revenue */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
        <h3 className="font-bold text-white mb-4">Monthly Revenue</h3>
        {monthlyRevenue?.length > 0 ? (
          <div className="flex items-end gap-3 h-48 overflow-x-auto pb-2">
            {monthlyRevenue.map((m) => {
              const maxRev = Math.max(...monthlyRevenue.map((r) => r.revenue));
              const height = maxRev > 0 ? (m.revenue / maxRev) * 100 : 0;
              return (
                <div key={m._id} className="flex flex-col items-center gap-1 min-w-[50px]">
                  <span className="text-xs text-slate-500 font-medium">{formatINR(m.revenue)}</span>
                  <div className="w-10 bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg transition-all shadow-glow" style={{ height: `${Math.max(height, 4)}%` }} />
                  <span className="text-xs text-slate-500">{months[m._id - 1]}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-slate-600 text-sm">No revenue data yet</p>
        )}
      </motion.div>

      {/* Recent Bookings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/[0.06]">
          <h3 className="font-bold text-white">Recent Bookings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/[0.02]">
              <tr>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">User</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Car</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Amount</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {recentBookings?.map((b) => (
                <tr key={b._id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-3 text-sm text-slate-300">{b.user?.name}</td>
                  <td className="px-6 py-3 text-sm text-slate-300">{b.car?.brand} {b.car?.name}</td>
                  <td className="px-6 py-3 text-sm font-semibold text-white">{formatINR(b.totalAmount)}</td>
                  <td className="px-6 py-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${getStatusColor(b.bookingStatus)}`}>
                      {b.bookingStatus}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm text-slate-500">{formatDate(b.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!recentBookings || recentBookings.length === 0) && <p className="text-center text-slate-600 text-sm py-8">No bookings yet</p>}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
