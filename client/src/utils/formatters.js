export const formatINR = (amount) => {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
};

export const formatDate = (date) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

export const toInputDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

export const calcDays = (pickup, drop) => {
  const diff = Math.abs(new Date(drop) - new Date(pickup));
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const getStatusColor = (status) => {
  const map = {
    pending: 'bg-yellow-500/15 text-yellow-400',
    confirmed: 'bg-emerald-500/15 text-emerald-400',
    completed: 'bg-blue-500/15 text-blue-400',
    cancelled: 'bg-red-500/15 text-red-400',
    rejected: 'bg-red-500/15 text-red-400',
    paid: 'bg-emerald-500/15 text-emerald-400',
    refunded: 'bg-purple-500/15 text-purple-400',
    failed: 'bg-red-500/15 text-red-400'
  };
  return map[status] || 'bg-slate-500/15 text-slate-400';
};

export const truncate = (str, len = 80) => {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '...' : str;
};
