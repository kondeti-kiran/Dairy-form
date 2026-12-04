import { CheckCircle2, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export function ToastBanner() {
  const { lastActionNote, dismissActionNote, openDrawer, totalItems } = useCart();

  if (!lastActionNote) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#11382B] text-white px-4 py-3 rounded-xl shadow-lg border border-[#1E5341] flex items-start gap-3"
      role="status"
      aria-live="polite"
    >
      <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 space-y-1.5">
        <p className="text-xs leading-relaxed">{lastActionNote}</p>
        {totalItems > 0 && lastActionNote.includes('Added') && (
          <button
            type="button"
            onClick={() => {
              dismissActionNote();
              openDrawer();
            }}
            className="text-[11px] font-semibold text-[#6EE7B7] hover:text-white underline cursor-pointer"
          >
            Choose Date & Time
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={dismissActionNote}
        className="text-white/70 hover:text-white p-0.5 cursor-pointer"
        aria-label="Dismiss message"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
