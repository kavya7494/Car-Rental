import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { HiUser, HiMail, HiPhone } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { fetchProfile, updateProfile } from '../store/slices/authSlice';

const Profile = () => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', phoneNumber: '' });
  const [editing, setEditing] = useState(false);

  useEffect(() => { dispatch(fetchProfile()); }, [dispatch]);

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phoneNumber: user.phoneNumber || '' });
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await dispatch(updateProfile(form)).unwrap();
      toast.success('Profile updated successfully');
      setEditing(false);
    } catch (err) {
      toast.error(err || 'Update failed');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white mb-6">My Profile</h1>

        <div className="glass-card overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-dark-950 to-dark-800 p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent" />
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-dark-900 text-3xl font-bold mx-auto mb-3 shadow-glow">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
              <p className="text-slate-500 text-sm">{user.email}</p>
              <span className="inline-block mt-2 bg-primary-500/15 text-primary-400 text-xs font-semibold px-3 py-1 rounded-lg border border-primary-500/20">
                {user.role === 'admin' ? 'Administrator' : 'Member'}
              </span>
            </div>
          </div>

          {/* Form */}
          <div className="p-6">
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Full Name</label>
                <div className="relative">
                  <HiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    disabled={!editing}
                    className="w-full bg-dark-800/80 border border-white/[0.06] rounded-xl pl-11 pr-4 py-3 text-sm text-white disabled:text-slate-500 disabled:bg-white/[0.02] focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/30 outline-none transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Email</label>
                <div className="relative">
                  <HiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl pl-11 pr-4 py-3 text-sm text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Phone Number</label>
                <div className="relative">
                  <HiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                  <input
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                    disabled={!editing}
                    className="w-full bg-dark-800/80 border border-white/[0.06] rounded-xl pl-11 pr-4 py-3 text-sm text-white disabled:text-slate-500 disabled:bg-white/[0.02] placeholder-slate-600 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/30 outline-none transition-all duration-300"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                {editing ? (
                  <>
                    <button type="submit" disabled={loading} className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 disabled:opacity-50 text-dark-900 font-bold px-6 py-2.5 rounded-xl transition-all duration-300 shadow-glow text-sm">
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" onClick={() => { setEditing(false); setForm({ name: user.name, phoneNumber: user.phoneNumber || '' }); }} className="border border-white/[0.08] text-slate-400 font-medium px-6 py-2.5 rounded-xl hover:bg-white/[0.06] text-sm transition-all duration-300">
                      Cancel
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setEditing(true)} className="bg-white/[0.06] hover:bg-white/[0.1] text-white font-medium px-6 py-2.5 rounded-xl border border-white/[0.06] transition-all duration-300 text-sm">
                    Edit Profile
                  </button>
                )}
              </div>
            </form>

            <div className="mt-6 pt-6 border-t border-white/[0.06] text-xs text-slate-600">
              <p>Member since: {new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
