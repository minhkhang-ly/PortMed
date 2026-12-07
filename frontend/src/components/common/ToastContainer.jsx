import { useToast } from '../../context/ToastContext';

const TOAST_STYLES = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  error: 'border-rose-200 bg-rose-50 text-rose-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  info: 'border-teal-200 bg-teal-50 text-teal-800',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed right-4 top-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start justify-between gap-2 rounded-xl border px-4 py-3 shadow-md ${
            TOAST_STYLES[toast.type] || TOAST_STYLES.info
          }`}
        >
          <div className="text-xs">
            {toast.title && <p className="font-semibold">{toast.title}</p>}
            {toast.message && <p className="mt-0.5 opacity-90">{toast.message}</p>}
          </div>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            className="text-xs opacity-60 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
