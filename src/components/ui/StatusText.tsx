import { AlertCircle, CheckCircle2, Clock, PauseCircle, Truck, XCircle } from 'lucide-react';

interface StatusTextProps {
  status: string;
}

export function StatusText({ status }: StatusTextProps) {
  const normalized = status.toLowerCase();

  if (
    normalized.includes('approved') ||
    normalized.includes('optimal') ||
    normalized.includes('delivered') ||
    normalized.includes('active') ||
    normalized.includes('negative') ||
    normalized.includes('in stock')
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#176D3B] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (normalized.includes('cancelled') || normalized.includes('canceled')) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (normalized.includes('pending approval')) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (normalized.includes('out for delivery') || normalized.includes('en route')) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0369A1] whitespace-nowrap">
        <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (
    normalized.includes('scheduled') ||
    normalized.includes('pending') ||
    normalized.includes('paused')
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] whitespace-nowrap">
        {normalized.includes('paused') ? (
          <PauseCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] whitespace-nowrap">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
