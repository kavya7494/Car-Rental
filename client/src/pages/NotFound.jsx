import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="text-8xl font-extrabold text-gradient mb-4">404</h1>
        <h2 className="text-2xl font-bold text-white mb-2">Page Not Found</h2>
        <p className="text-slate-500 mb-8">The page you are looking for doesn&apos;t exist or has been moved.</p>
        <Link to="/" className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-dark-900 font-bold px-8 py-3 rounded-xl transition-all duration-300 shadow-glow hover:shadow-glow-lg inline-block">
          Go Home
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
