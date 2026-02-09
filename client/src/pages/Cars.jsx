import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchCars } from '../store/slices/carSlice';
import CarCard from '../components/cars/CarCard';
import CarFilters from '../components/cars/CarFilters';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';

const Cars = () => {
  const dispatch = useDispatch();
  const { cars, pagination, loading } = useSelector((s) => s.cars);
  const [searchParams, setSearchParams] = useSearchParams();

  const getFilters = () => ({
    city: searchParams.get('city') || '',
    brand: searchParams.get('brand') || '',
    category: searchParams.get('category') || '',
    fuelType: searchParams.get('fuelType') || '',
    transmission: searchParams.get('transmission') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    search: searchParams.get('search') || '',
    sortBy: searchParams.get('sortBy') || 'newest',
    page: parseInt(searchParams.get('page') || '1')
  });

  const [filters, setFilters] = useState(getFilters);

  useEffect(() => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== '' && v !== 'newest') params[k] = v;
    });
    if (filters.sortBy !== 'newest') params.sortBy = filters.sortBy;
    setSearchParams(params, { replace: true });
    dispatch(fetchCars(filters));
  }, [filters, dispatch]);

  const handleFilterChange = (newFilters) => setFilters(newFilters);
  const handleClear = () => setFilters({ city: '', brand: '', category: '', fuelType: '', transmission: '', minPrice: '', maxPrice: '', search: '', sortBy: 'newest', page: 1 });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white">Browse Cars</h1>
        <p className="text-slate-500 text-sm mt-2">
          {pagination?.total || 0} cars available
          {filters.city ? ` in ${filters.city}` : ' across India'}
        </p>
      </motion.div>

      <div className="flex gap-8">
        <CarFilters filters={filters} onChange={handleFilterChange} onClear={handleClear} />

        <div className="flex-1 min-w-0">
          {loading ? (
            <LoadingSkeleton type="card" count={6} />
          ) : cars.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-16 text-center">
              <p className="text-slate-400 text-lg mb-2">No cars found</p>
              <p className="text-slate-600 text-sm">Try adjusting your filters</p>
              <button onClick={handleClear} className="mt-5 text-primary-400 font-medium text-sm hover:text-primary-300 transition-colors">Clear all filters</button>
            </motion.div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {cars.map((car, i) => (
                  <CarCard key={car._id} car={car} index={i} />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  <button
                    onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                    disabled={filters.page <= 1}
                    className="p-2.5 rounded-xl border border-white/[0.06] disabled:opacity-30 hover:bg-white/[0.04] transition-all duration-300 text-slate-400"
                  >
                    <HiChevronLeft />
                  </button>
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setFilters({ ...filters, page: p })}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-all duration-300 ${
                        p === filters.page
                          ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-dark-900 font-bold shadow-glow'
                          : 'border border-white/[0.06] text-slate-500 hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                    disabled={filters.page >= pagination.pages}
                    className="p-2.5 rounded-xl border border-white/[0.06] disabled:opacity-30 hover:bg-white/[0.04] transition-all duration-300 text-slate-400"
                  >
                    <HiChevronRight />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cars;
