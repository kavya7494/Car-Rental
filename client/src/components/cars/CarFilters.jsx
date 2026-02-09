import { useState } from 'react';
import { HiSearch, HiX, HiAdjustments } from 'react-icons/hi';
import { motion, AnimatePresence } from 'framer-motion';
import { CITIES, FUEL_TYPES, TRANSMISSION_TYPES, CATEGORIES, BRANDS, SORT_OPTIONS } from '../../utils/constants';

const CarFilters = ({ filters, onChange, onClear }) => {
  const [showMobile, setShowMobile] = useState(false);

  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const selectClass = 'w-full bg-dark-800/80 border border-white/[0.06] rounded-xl px-3 py-2.5 text-sm text-slate-300 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/30 outline-none transition-all duration-300 appearance-none cursor-pointer hover:bg-white/[0.06]';

  const FilterContent = () => (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Search cars..."
          value={filters.search || ''}
          onChange={(e) => handleChange('search', e.target.value)}
          className="w-full bg-dark-800/80 border border-white/[0.06] rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-300 placeholder-slate-600 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/30 outline-none transition-all duration-300"
        />
      </div>

      {/* City */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-[0.15em] mb-2">City</label>
        <select value={filters.city || ''} onChange={(e) => handleChange('city', e.target.value)} className={selectClass}>
          <option value="">All Cities</option>
          {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Brand */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-[0.15em] mb-2">Brand</label>
        <select value={filters.brand || ''} onChange={(e) => handleChange('brand', e.target.value)} className={selectClass}>
          <option value="">All Brands</option>
          {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-[0.15em] mb-2">Category</label>
        <select value={filters.category || ''} onChange={(e) => handleChange('category', e.target.value)} className={selectClass}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Fuel Type */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-[0.15em] mb-2">Fuel Type</label>
        <select value={filters.fuelType || ''} onChange={(e) => handleChange('fuelType', e.target.value)} className={selectClass}>
          <option value="">All Fuel Types</option>
          {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>

      {/* Transmission */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-[0.15em] mb-2">Transmission</label>
        <select value={filters.transmission || ''} onChange={(e) => handleChange('transmission', e.target.value)} className={selectClass}>
          <option value="">All Transmissions</option>
          {TRANSMISSION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Price Range */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-[0.15em] mb-2">Min ₹</label>
          <input
            type="number"
            placeholder="500"
            value={filters.minPrice || ''}
            onChange={(e) => handleChange('minPrice', e.target.value)}
            className={selectClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-[0.15em] mb-2">Max ₹</label>
          <input
            type="number"
            placeholder="50000"
            value={filters.maxPrice || ''}
            onChange={(e) => handleChange('maxPrice', e.target.value)}
            className={selectClass}
          />
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-[0.15em] mb-2">Sort By</label>
        <select value={filters.sortBy || 'newest'} onChange={(e) => handleChange('sortBy', e.target.value)} className={selectClass}>
          {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <button onClick={onClear} className="w-full text-sm text-primary-400 hover:text-primary-300 font-medium py-2.5 border border-primary-500/20 rounded-xl hover:bg-primary-500/10 transition-all duration-300">
        Clear All Filters
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:block w-72 shrink-0">
        <div className="glass-card p-5 sticky top-24">
          <h3 className="font-bold text-lg text-white mb-5">Filters</h3>
          <FilterContent />
        </div>
      </div>

      {/* Mobile filter button */}
      <button
        onClick={() => setShowMobile(true)}
        className="lg:hidden fixed bottom-6 right-6 z-40 bg-gradient-to-r from-primary-500 to-primary-600 text-dark-900 p-4 rounded-2xl shadow-glow-lg hover:shadow-[0_0_40px_rgba(234,179,8,0.3)] transition-all duration-300"
      >
        <HiAdjustments className="text-xl" />
      </button>

      {/* Mobile filter overlay */}
      <AnimatePresence>
        {showMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowMobile(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="absolute right-0 top-0 bottom-0 w-80 bg-dark-900 border-l border-white/[0.06] p-5 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-lg text-white">Filters</h3>
                <button onClick={() => setShowMobile(false)} className="text-slate-500 hover:text-white transition-colors"><HiX className="text-xl" /></button>
              </div>
              <FilterContent />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CarFilters;
