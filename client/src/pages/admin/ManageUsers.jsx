import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { HiSearch, HiBan, HiCheckCircle } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { fetchAdminUsers, toggleBlockUser } from '../../store/slices/adminSlice';
import { formatDate } from '../../utils/formatters';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

const ManageUsers = () => {
  const dispatch = useDispatch();
  const { users, usersPagination, loading } = useSelector((s) => s.admin);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchAdminUsers({ search: search || undefined, page, limit: 20 }));
  }, [dispatch, search, page]);

  const handleToggleBlock = async (user) => {
    const action = user.isBlocked ? 'unblock' : 'block';
    if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} ${user.name}?`)) return;
    try {
      await dispatch(toggleBlockUser(user._id)).unwrap();
      toast.success(`User ${action}ed successfully`);
    } catch (err) {
      toast.error(err || `Failed to ${action} user`);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Manage Users</h1>

      {/* Search */}
      <div className="relative max-w-md">
        <HiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full bg-dark-800/80 border border-white/[0.06] rounded-xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/30 outline-none transition-all duration-300"
        />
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
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Phone</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Joined</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Status</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {users.map((user, i) => (
                  <motion.tr key={user._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-500/15 flex items-center justify-center text-primary-400 text-sm font-bold">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{user.name}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{user.phoneNumber || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{formatDate(user.createdAt)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${user.isBlocked ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                        {user.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end">
                        <button
                          onClick={() => handleToggleBlock(user)}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                            user.isBlocked
                              ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                              : 'bg-red-500/15 text-red-400 hover:bg-red-500/25'
                          }`}
                        >
                          {user.isBlocked ? <><HiCheckCircle /> Unblock</> : <><HiBan /> Block</>}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {users.length === 0 && <p className="text-center text-slate-600 text-sm py-12">No users found</p>}
        </div>
      )}

      {usersPagination && usersPagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(page - 1)} disabled={page <= 1} className="px-4 py-2 text-sm border border-white/[0.06] text-slate-400 rounded-lg disabled:opacity-40 hover:bg-white/[0.06] transition-colors">Previous</button>
          <span className="text-sm text-slate-500">Page {page} of {usersPagination.pages}</span>
          <button onClick={() => setPage(page + 1)} disabled={page >= usersPagination.pages} className="px-4 py-2 text-sm border border-white/[0.06] text-slate-400 rounded-lg disabled:opacity-40 hover:bg-white/[0.06] transition-colors">Next</button>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
