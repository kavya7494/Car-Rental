import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { HiArrowLeft, HiPhotograph, HiX } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { addCar, updateCar } from '../../store/slices/adminSlice';
import { CITIES, FUEL_TYPES, TRANSMISSION_TYPES, CATEGORIES, BRANDS } from '../../utils/constants';
import API from '../../api/axios';

const AddEditCar = () => {
  const { id } = useParams();
  const isEdit = !!id;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [form, setForm] = useState({
    name: '', brand: '', category: '', city: '',
    pricePerDay: '', fuelType: '', transmission: '',
    seats: '', description: '', features: '',
    year: new Date().getFullYear(), mileage: '',
    isAvailable: true
  });

  useEffect(() => {
    if (isEdit) {
      (async () => {
        try {
          const { data } = await API.get(`/cars/${id}`);
          const car = data.data.car;
          setForm({
            name: car.name || '',
            brand: car.brand || '',
            category: car.category || '',
            city: car.city || '',
            pricePerDay: car.pricePerDay || '',
            fuelType: car.fuelType || '',
            transmission: car.transmission || '',
            seats: car.seats || '',
            description: car.description || '',
            features: car.features?.join(', ') || '',
            year: car.year || new Date().getFullYear(),
            mileage: car.mileage || '',
            isAvailable: car.isAvailable !== false
          });
          setExistingImages(car.images || []);
        } catch {
          toast.error('Failed to load car data');
          navigate('/admin/cars');
        }
      })();
    }
  }, [id, isEdit, navigate]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + imageFiles.length + existingImages.length > 5) {
      return toast.error('Maximum 5 images allowed');
    }
    setImageFiles([...imageFiles, ...files]);
  };

  const removeNewImage = (index) => setImageFiles(imageFiles.filter((_, i) => i !== index));
  const removeExistingImage = (index) => setExistingImages(existingImages.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.brand || !form.city || !form.pricePerDay) {
      return toast.error('Please fill all required fields');
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (val !== '' && val !== undefined) formData.append(key, val);
      });

      imageFiles.forEach((file) => formData.append('images', file));

      if (isEdit) {
        if (existingImages.length === 0 && imageFiles.length > 0) {
          formData.append('replaceImages', 'true');
        }
        await dispatch(updateCar({ id, formData })).unwrap();
        toast.success('Car updated successfully');
      } else {
        await dispatch(addCar(formData)).unwrap();
        toast.success('Car added successfully');
      }
      navigate('/admin/cars');
    } catch (err) {
      toast.error(err || `Failed to ${isEdit ? 'update' : 'add'} car`);
    }
    setLoading(false);
  };

  const selectClass = 'w-full bg-dark-800/80 border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/30 outline-none transition-all duration-300';

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={() => navigate('/admin/cars')} className="flex items-center gap-1 text-sm text-slate-500 hover:text-primary-400 mb-4 transition-colors">
        <HiArrowLeft /> Back to Cars
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-white mb-6">{isEdit ? 'Edit Car' : 'Add New Car'}</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Car Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={selectClass} placeholder="e.g. Swift, Nexon" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Brand *</label>
              <select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className={selectClass}>
                <option value="">Select Brand</option>
                {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Category *</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={selectClass}>
                <option value="">Select Category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">City *</label>
              <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={selectClass}>
                <option value="">Select City</option>
                {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Price Per Day (₹) *</label>
              <input type="number" value={form.pricePerDay} onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })} className={selectClass} placeholder="e.g. 1500" min="500" max="50000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Fuel Type *</label>
              <select value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })} className={selectClass}>
                <option value="">Select Fuel Type</option>
                {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Transmission *</label>
              <select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })} className={selectClass}>
                <option value="">Select Transmission</option>
                {TRANSMISSION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Seats *</label>
              <input type="number" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} className={selectClass} placeholder="e.g. 5" min="2" max="8" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Year</label>
              <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className={selectClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Mileage</label>
              <input type="text" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} className={selectClass} placeholder="e.g. 22 km/l" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={`${selectClass} resize-none`} placeholder="Brief description of the car..." />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Features (comma-separated)</label>
            <input type="text" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} className={selectClass} placeholder="AC, Sunroof, Cruise Control, Rear Camera" />
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="isAvailable" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="w-4 h-4 text-primary-500 rounded bg-dark-800 border-white/[0.1]" />
            <label htmlFor="isAvailable" className="text-sm text-slate-400">Available for booking</label>
          </div>

          {/* Images */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Car Images (max 5)</label>

            {/* Existing Images */}
            {existingImages.length > 0 && (
              <div className="flex flex-wrap gap-3 mb-3">
                {existingImages.map((img, i) => (
                  <div key={i} className="relative w-24 h-18 rounded-lg overflow-hidden border border-white/[0.06]">
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeExistingImage(i)} className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"><HiX /></button>
                  </div>
                ))}
              </div>
            )}

            {/* New Image Previews */}
            {imageFiles.length > 0 && (
              <div className="flex flex-wrap gap-3 mb-3">
                {imageFiles.map((file, i) => (
                  <div key={i} className="relative w-24 h-18 rounded-lg overflow-hidden border border-primary-500/30">
                    <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeNewImage(i)} className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"><HiX /></button>
                  </div>
                ))}
              </div>
            )}

            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-white/[0.08] rounded-xl p-6 cursor-pointer hover:border-primary-500/30 hover:bg-primary-500/[0.03] transition-all duration-300">
              <HiPhotograph className="text-2xl text-slate-600" />
              <span className="text-sm text-slate-500">Click to upload images</span>
              <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="submit" disabled={loading} className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 disabled:opacity-50 text-dark-900 font-bold px-8 py-3 rounded-xl transition-all duration-300 shadow-glow hover:shadow-glow-lg">
              {loading ? 'Saving...' : isEdit ? 'Update Car' : 'Add Car'}
            </button>
            <button type="button" onClick={() => navigate('/admin/cars')} className="border border-white/[0.08] text-slate-400 font-medium px-6 py-3 rounded-xl hover:bg-white/[0.06] transition-all duration-300">
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default AddEditCar;
