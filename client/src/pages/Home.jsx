import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaCalendarAlt, FaStar, FaShieldAlt, FaHeadset, FaRupeeSign, FaCar } from 'react-icons/fa';
import { HiArrowRight, HiSparkles } from 'react-icons/hi';
import { CITIES, CATEGORIES } from '../utils/constants';

const Home = () => {
  const [selectedCity, setSelectedCity] = useState('');
  const navigate = useNavigate();

  const features = [
    { icon: FaShieldAlt, title: 'Insured Cars', desc: 'All cars are fully insured for a worry-free ride.' },
    { icon: FaRupeeSign, title: 'Best Prices', desc: 'Competitive prices starting from ₹500/day.' },
    { icon: FaHeadset, title: '24/7 Support', desc: 'Round-the-clock customer support across India.' },
    { icon: FaCar, title: 'Wide Selection', desc: 'Hatchbacks, Sedans, SUVs, Luxury & Electric cars.' }
  ];

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (selectedCity) params.set('city', selectedCity);
    navigate(`/cars?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 bg-dark-900" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(234,179,8,0.08)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(234,179,8,0.04)_0%,transparent_50%)]" />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.015]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
              <span className="inline-flex items-center gap-2 bg-primary-500/10 text-primary-400 text-sm font-semibold px-5 py-2 rounded-full border border-primary-500/20 mb-8 backdrop-blur-sm">
                <HiSparkles className="text-primary-400" /> India&apos;s Premium Car Rental
              </span>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.08] mb-6 tracking-tight">
                Drive Your Dream<br />
                <span className="text-gradient">Car Across India</span>
              </h1>
              <p className="text-lg text-slate-400 mb-12 max-w-xl leading-relaxed">
                Rent premium cars in Delhi, Mumbai, Bengaluru, Chennai & more. Self-drive hatchbacks, sedans, SUVs & luxury vehicles at the best prices.
              </p>
            </motion.div>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="glass-card p-2"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 relative">
                  <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-400 text-sm" />
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full bg-white/[0.06] text-white border-0 rounded-xl pl-11 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary-500/40 outline-none appearance-none cursor-pointer transition-colors hover:bg-white/[0.08]"
                  >
                    <option value="" className="bg-dark-800 text-white">Select City</option>
                    {CITIES.map((c) => (
                      <option key={c} value={c} className="bg-dark-800 text-white">{c}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleSearch}
                  className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-dark-900 font-bold px-8 py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-glow hover:shadow-glow-lg"
                >
                  Search Cars <HiArrowRight />
                </button>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap gap-10 mt-14"
            >
              {[
                { val: '9+', label: 'Cities' },
                { val: '50+', label: 'Cars' },
                { val: '1000+', label: 'Happy Customers' },
                { val: '4.5', label: 'Avg Rating', icon: FaStar }
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-bold text-white flex items-center gap-1.5">
                    {s.icon && <s.icon className="text-primary-400 text-lg" />}
                    {s.val}
                  </div>
                  <div className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-medium">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-dark-900 via-dark-800/50 to-dark-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Why Choose EliteWheels?</h2>
            <p className="text-slate-500 max-w-xl mx-auto">India&apos;s most trusted car rental platform with a wide fleet and transparent pricing.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="glass-card p-7 text-center group hover:border-primary-500/20 transition-all duration-500"
              >
                <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-500/10 flex items-center justify-center text-primary-400 text-xl mb-5 group-hover:scale-110 group-hover:shadow-glow transition-all duration-500">
                  <f.icon />
                </div>
                <h3 className="font-bold text-white mb-2 text-lg">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-dark-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Browse by Category</h2>
            <p className="text-slate-500">Find the perfect car for every occasion.</p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.5 }}
              >
                <Link
                  to={`/cars?category=${cat}`}
                  className="block glass-card p-7 text-center group hover:border-primary-500/20 transition-all duration-500"
                >
                  <FaCar className="text-3xl text-primary-500/60 mx-auto mb-3 group-hover:text-primary-400 group-hover:scale-110 transition-all duration-500" />
                  <span className="font-semibold text-slate-300 text-sm group-hover:text-white transition-colors">{cat}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by City */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-dark-900 via-dark-800/50 to-dark-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Available in Major Indian Cities</h2>
            <p className="text-slate-500">Pick up a car anywhere across India&apos;s top metro cities.</p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {CITIES.map((city, i) => (
              <motion.div
                key={city}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.5 }}
              >
                <Link
                  to={`/cars?city=${city}`}
                  className="block glass-card p-6 text-center group hover:border-primary-500/20 hover:bg-primary-500/[0.06] transition-all duration-500"
                >
                  <FaMapMarkerAlt className="text-xl text-primary-500/60 group-hover:text-primary-400 mx-auto mb-2 transition-all duration-500" />
                  <span className="font-semibold text-slate-300 text-sm group-hover:text-white transition-colors">{city}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-600/10 via-primary-500/5 to-primary-600/10" />
        <div className="absolute inset-0 bg-dark-900/80" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-primary-500/[0.06] blur-[100px]" />
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-5xl font-bold text-white mb-5">Ready to Hit the Road?</h2>
            <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Book your dream car today and experience premium road trips across India.
            </p>
            <Link
              to="/cars"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-500 to-primary-600 text-dark-900 font-bold px-10 py-4 rounded-2xl transition-all duration-300 text-lg shadow-glow-lg hover:shadow-[0_0_60px_rgba(234,179,8,0.3)] hover:scale-[1.02]"
            >
              Browse All Cars <HiArrowRight />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
