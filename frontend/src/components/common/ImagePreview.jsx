import { useState } from 'react';
import Modal from './Modal';

export default function ImagePreview({
  src,
  alt = 'Ảnh đơn thuốc',
  className = '',
}) {
  const [zoomed, setZoomed] = useState(false);

  if (!src) {
    return (
      <div className="flex h-44 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
        Chưa có ảnh đơn thuốc
      </div>
    );
  }

  return (
    <>
      <div
        className={`group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50 ${className}`}
      >
        <img
          src={src}
          alt={alt}
          className="h-48 w-full cursor-pointer object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          onClick={() => setZoomed(true)}
        />
        <button
          type="button"
          onClick={() => setZoomed(true)}
          className="absolute bottom-2 right-2 rounded-md bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-900"
        >
          Phóng to
        </button>
      </div>

      <Modal
        isOpen={zoomed}
        onClose={() => setZoomed(false)}
        title={alt}
        maxWidth="max-w-3xl"
      >
        <img src={src} alt={alt} className="mx-auto max-h-[68vh] rounded-lg object-contain" />
      </Modal>
    </>
  );
}
