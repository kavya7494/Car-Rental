import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiChartBar, HiTruck, HiClipboardList, HiUsers,
  HiMenu, HiX, HiLogout, HiArrowLeft
} from 'react-icons/hi';
import { FaCar } from 'react-icons/fa';
import { logout } from '../store/slices/authSlice';
import API from '../api/axios';

const sidebarLinks = [
  { to: '/admin', icon: HiChartBar, label: 'Dashboard', exact: true },
  { to: '/admin/cars', icon: HiTruck, label: 'Manage Cars' },
  { to: '/admin/bookings', icon: HiClipboardList, label: 'Bookings' },
  { to: '/admin/users', icon: HiUsers, label: 'Users' }
];

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try { await API.post('/auth/logout'); } catch { /* ignore */ }
    dispatch(logout());
    navigate('/login');
  };

  const isActive = (link) => {
    if (link.exact) return location.pathname === link.to;
    return location.pathname.startsWith(link.to);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-white/[0.06]">
        <Link to="/admin" className="flex items-center gap-2">
          <FaCar className="text-primary-500 text-2xl" />
          <span className="text-white font-bold text-xl">Elite<span className="text-gradient">Wheels</span></span>
        </Link>
        <p className="text-xs text-slate-600 mt-1">Admin Dashboard</p>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 space-y-1">
        {sidebarLinks.map((link) => {
          const Icon = link.icon;
          const active = isActive(link);
          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                active
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-dark-900 font-bold shadow-glow'
                  : 'text-slate-500 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Icon className="text-lg" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-white/[0.06] space-y-2">
        <Link to="/" className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-500 hover:text-white rounded-lg hover:bg-white/[0.06] transition-all duration-300">
          <HiArrowLeft /> Back to Site
        </Link>
        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 rounded-lg hover:bg-white/[0.06] transition-all duration-300">
          <HiLogout /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-dark-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-dark-950 flex-col fixed inset-y-0 left-0 z-30 border-r border-white/[0.06]">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="w-64 bg-dark-950 h-full border-r border-white/[0.06]"
              onClick={(e) => e.stopPropagation()}
            >
              <SidebarContent />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top Bar */}
        <header className="bg-dark-900/70 backdrop-blur-2xl border-b border-white/[0.06] sticky top-0 z-20">
          <div className="flex items-center justify-between px-4 sm:px-6 h-16">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-400 text-xl">
              <HiMenu />
            </button>
            <div className="flex items-center gap-3 ml-auto">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-white">{user?.name}</p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-dark-900 text-sm font-bold shadow-glow">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
