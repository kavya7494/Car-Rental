const LoadingSkeleton = ({ type = 'card', count = 6 }) => {
  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-white/[0.04] rounded-2xl overflow-hidden border border-white/[0.06] animate-pulse">
            <div className="h-48 bg-white/[0.06]" />
            <div className="p-5 space-y-3">
              <div className="h-4 bg-white/[0.06] rounded w-3/4" />
              <div className="h-3 bg-white/[0.06] rounded w-1/2" />
              <div className="flex gap-2">
                <div className="h-6 bg-white/[0.06] rounded-lg w-16" />
                <div className="h-6 bg-white/[0.06] rounded-lg w-16" />
                <div className="h-6 bg-white/[0.06] rounded-lg w-16" />
              </div>
              <div className="flex justify-between items-center pt-2">
                <div className="h-5 bg-white/[0.06] rounded w-20" />
                <div className="h-9 bg-white/[0.06] rounded-lg w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'detail') {
    return (
      <div className="animate-pulse max-w-5xl mx-auto">
        <div className="h-80 bg-white/[0.06] rounded-2xl mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="h-8 bg-white/[0.06] rounded w-2/3" />
            <div className="h-4 bg-white/[0.06] rounded w-full" />
            <div className="h-4 bg-white/[0.06] rounded w-3/4" />
          </div>
          <div className="space-y-4">
            <div className="h-40 bg-white/[0.06] rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="animate-pulse space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="h-14 bg-white/[0.04] rounded-lg border border-white/[0.06]" />
        ))}
      </div>
    );
  }

  return null;
};

export default LoadingSkeleton;
