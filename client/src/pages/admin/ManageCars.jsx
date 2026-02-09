import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { fetchAdminCars, deleteCar } from '../../store/slices/adminSlice';
import { formatINR } from '../../utils/formatters';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

const ManageCars = () => {
  const dispatch = useDispatch();
  const { cars, carsPagination, loading } = useSelector((s) => s.admin);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    dispatch(fetchAdminCars({ search: search || undefined, page, limit: 20 }));
  }, [dispatch, search, page]);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await dispatch(deleteCar(id)).unwrap();
      toast.success('Car deleted successfully');
    } catch (err) {
      toast.error(err || 'Failed to delete car');
    }
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">Manage Cars</h1>
        <Link
          to="/admin/cars/add"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-dark-900 font-bold px-5 py-2.5 rounded-xl transition-all duration-300 shadow-glow text-sm"
        >
          <HiPlus /> Add New Car
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <HiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
        <input
          type="text"
          placeholder="Search by name or brand..."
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
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Car</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">City</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Category</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Price/Day</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Status</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {cars.map((car, i) => (
                  <motion.tr
                    key={car._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={car.images?.[0]?.url || 'https://via.placeholder.com/48'} alt="" className="w-12 h-9 rounded-lg object-cover" />
                        <div>
                          <p className="text-sm font-semibold text-white">{car.brand} {car.name}</p>
                          <p className="text-xs text-slate-500">{car.fuelType} · {car.transmission}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{car.city}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">{car.category}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-white">{formatINR(car.pricePerDay)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${car.isAvailable ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                        {car.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/admin/cars/edit/${car._id}`} className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors">
                          <HiPencil />
                        </Link>
                        <button
                          onClick={() => handleDelete(car._id, `${car.brand} ${car.name}`)}
                          disabled={deleting === car._id}
                          className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-40"
                        >
                          <HiTrash />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {cars.length === 0 && <p className="text-center text-slate-600 text-sm py-12">No cars found</p>}
        </div>
      )}

      {carsPagination && carsPagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(page - 1)} disabled={page <= 1} className="px-4 py-2 text-sm border border-white/[0.06] text-slate-400 rounded-lg disabled:opacity-40 hover:bg-white/[0.06] transition-colors">Previous</button>
          <span className="text-sm text-slate-500">Page {page} of {carsPagination.pages}</span>
          <button onClick={() => setPage(page + 1)} disabled={page >= carsPagination.pages} className="px-4 py-2 text-sm border border-white/[0.06] text-slate-400 rounded-lg disabled:opacity-40 hover:bg-white/[0.06] transition-colors">Next</button>
        </div>
      )}
    </div>
  );
};

export default ManageCars;
