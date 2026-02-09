import { Link } from 'react-router-dom';
import { FaCar, FaInstagram, FaTwitter, FaLinkedin } from 'react-icons/fa';
import { CITIES } from '../../utils/constants';

const Footer = () => {
  return (
    <footer className="bg-dark-950 border-t border-white/[0.04] relative overflow-hidden">
      {/* Subtle glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-px bg-gradient-to-r from-transparent via-primary-500/20 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-glow">
                <FaCar className="text-dark-900 text-sm" />
              </div>
              <span className="text-white font-bold text-xl">Elite<span className="text-gradient">Wheels</span></span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed mb-5">
              Premium car rentals across India. Drive your dream car in Delhi, Mumbai, Bengaluru & more.
            </p>
            <div className="flex gap-2">
              {[FaInstagram, FaTwitter, FaLinkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-slate-500 hover:text-primary-400 hover:bg-primary-500/10 hover:border-primary-500/20 transition-all duration-300">
                  <Icon className="text-sm" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-5 text-xs uppercase tracking-[0.2em]">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {[{ to: '/cars', label: 'Browse Cars' }, { to: '/bookings', label: 'My Bookings' }, { to: '/profile', label: 'My Profile' }].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-slate-500 hover:text-primary-400 transition-colors duration-300">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Cities */}
          <div>
            <h4 className="text-white font-semibold mb-5 text-xs uppercase tracking-[0.2em]">Cities</h4>
            <ul className="space-y-3 text-sm">
              {CITIES.slice(0, 6).map((city) => (
                <li key={city}>
                  <Link to={`/cars?city=${city}`} className="text-slate-500 hover:text-primary-400 transition-colors duration-300">{city}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-5 text-xs uppercase tracking-[0.2em]">Contact</h4>
            <ul className="space-y-3 text-sm text-slate-500">
              <li>support@elitewheels.in</li>
              <li>+91 98765 43210</li>
              <li>Mon-Sat: 9 AM – 8 PM IST</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.04] mt-14 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
          <p className="text-slate-600">© {new Date().getFullYear()} EliteWheels India. All rights reserved.</p>
          <p className="text-xs text-slate-700">Made with ♥ in India</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
