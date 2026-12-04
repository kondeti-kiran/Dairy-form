import { AlertTriangle, MilkOff, RefreshCw } from 'lucide-react';

export type ViewStateMode = 'live' | 'loading' | 'empty' | 'error';

interface StatePreviewControlProps {
  value: ViewStateMode;
  onChange: (next: ViewStateMode) => void;
}

export function StatePreviewControl({ value, onChange }: StatePreviewControlProps) {
  const options: { id: ViewStateMode; label: string }[] = [
    { id: 'live', label: 'Live' },
    { id: 'loading', label: 'Loading' },
    { id: 'empty', label: 'Empty' },
    { id: 'error', label: 'Error' },
  ];

  return (
    <div
      className="inline-flex items-center gap-1 p-1 bg-[#F3EFE6] rounded-lg border border-[#E5DFD3]"
      role="group"
      aria-label="Preview view state"
    >
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            value === opt.id
              ? 'bg-white text-[#11382B] shadow-xs'
              : 'text-[#52665C] hover:text-[#11382B]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function LoadingSkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4 bg-white border border-[#E5DFD3] rounded-xl" aria-busy="true" aria-label="Loading records">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between gap-4 py-2.5 border-b border-[#F3EFE6] last:border-b-0 animate-pulse"
        >
          <div className="flex items-center gap-3 flex-1">
            <div className="w-9 h-9 rounded-lg bg-[#F3EFE6] shrink-0" />
            <div className="space-y-2 flex-1 max-w-xs">
              <div className="h-3.5 bg-[#EFEAE0] rounded w-3/4" />
              <div className="h-2.5 bg-[#F3EFE6] rounded w-1/2" />
            </div>
          </div>
          <div className="h-3.5 bg-[#EFEAE0] rounded w-20 hidden sm:block" />
          <div className="h-3.5 bg-[#F3EFE6] rounded w-16" />
        </div>
      ))}
    </div>
  );
}

export function LoadingCardGrid({ cards = 3 }: { cards?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true" aria-label="Loading catalog">
      {Array.from({ length: cards }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-[#E5DFD3] rounded-xl overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] bg-[#F3EFE6]" />
          <div className="p-5 space-y-3">
            <div className="h-3 bg-[#F3EFE6] rounded w-1/3" />
            <div className="h-5 bg-[#EFEAE0] rounded w-3/4" />
            <div className="h-3 bg-[#F3EFE6] rounded w-full" />
            <div className="pt-2 flex items-center justify-between">
              <div className="h-4 bg-[#EFEAE0] rounded w-16" />
              <div className="h-9 bg-[#F3EFE6] rounded-lg w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-6 py-12 text-center">
      <div className="w-11 h-11 rounded-full bg-white border border-[#E5DFD3] flex items-center justify-center mx-auto text-[#11382B]">
        <MilkOff className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#11382B] font-sans">{title}</h3>
      <p className="mt-1.5 text-sm text-[#52665C] max-w-md mx-auto">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#11382B] text-white text-sm font-medium hover:bg-[#0A221A] transition-colors cursor-pointer whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry: () => void;
}

export function ErrorState({
  title = 'Unable to load dairy records',
  description = 'The cold-chain feed is temporarily unreachable in this preview state. Retry to restore sample records.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      className="bg-[#FEF7F5] border border-[#F3D2CA] rounded-xl px-6 py-10 text-center"
      role="alert"
    >
      <div className="w-11 h-11 rounded-full bg-white border border-[#F3D2CA] flex items-center justify-center mx-auto text-[#B91C1C]">
        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#11382B] font-sans">{title}</h3>
      <p className="mt-1.5 text-sm text-[#52665C] max-w-md mx-auto">{description}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors cursor-pointer whitespace-nowrap"
      >
        <RefreshCw className="w-4 h-4" aria-hidden="true" />
        <span>Retry Loading</span>
      </button>
    </div>
  );
}
