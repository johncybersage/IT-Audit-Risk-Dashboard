export const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-3">
    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    <span className="text-slate-400 text-sm">{message}</span>
  </div>
);

export const ErrorMessage = ({ message }) => (
  <div className="rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 text-sm">
    ⚠ {message}
  </div>
);

export const EmptyState = ({ message = 'No data available.' }) => (
  <div className="text-center py-16 text-slate-500 text-sm">{message}</div>
);
