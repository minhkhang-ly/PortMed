export default function LoadingSpinner({ label = 'Đang xử lý...', size = 'md' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-7 w-7 border-2',
    lg: 'h-10 w-10 border-[3px]',
  };

  return (
    <div className="inline-flex flex-col items-center gap-2 text-slate-500">
      <span
        className={`animate-spin rounded-full border-teal-600 border-t-transparent ${
          sizes[size] || sizes.md
        }`}
      />
      {label && <span className="text-xs font-medium">{label}</span>}
    </div>
  );
}
