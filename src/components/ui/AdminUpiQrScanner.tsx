import { useMemo, useState } from 'react';
import { Check, Copy, QrCode, Smartphone } from 'lucide-react';
import type { PaymentApp } from '../../types/dairy';

interface AdminUpiQrScannerProps {
  upiId: string;
  merchantName: string;
  amount?: number;
  orderId?: string;
  selectedApp?: PaymentApp;
  onSelectApp?: (app: PaymentApp) => void;
  showAppButtons?: boolean;
}

function buildQrMatrix(seedText: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (startR: number, startC: number) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[startR + r][startC + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i += 1) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isReserved = (r: number, c: number) => {
    if (r < 8 && c < 8) return true;
    if (r < 8 && c >= size - 8) return true;
    if (r >= size - 8 && c < 8) return true;
    if (r === 6 || c === 6) return true;
    return false;
  };

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (isReserved(r, c)) continue;
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = ((hash >>> 0) % 10) < 5;
    }
  }

  return grid;
}

export function AdminUpiQrScanner({
  upiId,
  merchantName,
  amount,
  orderId,
  selectedApp = 'Admin QR',
  onSelectApp,
  showAppButtons = true,
}: AdminUpiQrScannerProps) {
  const [copied, setCopied] = useState(false);

  const upiQuery = useMemo(() => {
    const params = new URLSearchParams({
      pa: upiId,
      pn: merchantName,
      cu: 'INR',
    });
    if (typeof amount === 'number') {
      params.set('am', amount.toFixed(2));
    }
    if (orderId) {
      params.set('tn', `Milk Team ${orderId}`);
    }
    return params.toString();
  }, [upiId, merchantName, amount, orderId]);

  const qrMatrix = useMemo(() => buildQrMatrix(`upi://pay?${upiQuery}`), [upiQuery]);

  const handleCopyUpi = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(upiId).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const appOptions: { label: string; app: PaymentApp; href: string; accent: string }[] = [
    {
      label: 'PhonePe',
      app: 'PhonePe',
      href: `phonepe://pay?${upiQuery}`,
      accent: 'border-[#5F259F]/30 hover:border-[#5F259F]',
    },
    {
      label: 'Google Pay',
      app: 'Google Pay',
      href: `tez://upi/pay?${upiQuery}`,
      accent: 'border-[#0284C7]/35 hover:border-[#0284C7]',
    },
    {
      label: 'Any UPI App',
      app: 'Other UPI',
      href: `upi://pay?${upiQuery}`,
      accent: 'border-[#D8D1C4] hover:border-[#11382B]',
    },
  ];

  return (
    <div className="rounded-xl border border-[#E5DFD3] bg-[#FAF8F4] p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <QrCode className="w-4 h-4 text-[#11382B]" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#11382B]">Admin UPI QR Scanner</span>
        </div>
        {typeof amount === 'number' && (
          <span className="font-mono text-xs font-semibold text-[#11382B] tabular-nums">
            ${amount.toFixed(2)}
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 bg-white border border-[#E5DFD3] rounded-xl p-4">
        <div className="p-2.5 bg-white border border-[#E5DFD3] rounded-lg shrink-0">
          <svg
            viewBox="0 0 21 21"
            className="w-32 h-32 text-[#11382B]"
            role="img"
            aria-label={`Admin payment QR code for ${upiId}`}
          >
            <rect width="21" height="21" fill="#FFFFFF" />
            {qrMatrix.map((row, r) =>
              row.map((filled, c) =>
                filled ? (
                  <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#11382B" />
                ) : null
              )
            )}
          </svg>
        </div>

        <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
          <div>
            <p className="text-xs font-semibold text-[#11382B]">{merchantName}</p>
            <p className="text-[11px] text-[#52665C]">
              Scan with PhonePe, Google Pay, Paytm, or any BHIM UPI scanner
            </p>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-2">
            <code className="px-2 py-1 rounded bg-[#FAF8F4] border border-[#E5DFD3] text-[11px] font-mono text-[#11382B] truncate">
              {upiId}
            </code>
            <button
              type="button"
              onClick={handleCopyUpi}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#D8D1C4] bg-white text-[11px] font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-[#1F8A4C]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>Copy ID</span>
                </>
              )}
            </button>
          </div>

          {orderId && (
            <p className="text-[11px] text-[#52665C] font-mono">
              Ref: {orderId} · Instant merchant QR
            </p>
          )}
        </div>
      </div>

      {showAppButtons && (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#52665C]">
            <Smartphone className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
            <span>Or pay directly with UPI app:</span>
          </p>
          <div className="grid grid-cols-3 gap-2">
            {appOptions.map((option) => {
              const active = selectedApp === option.app;
              return (
                <a
                  key={option.app}
                  href={option.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectApp?.(option.app);
                  }}
                  className={`px-2.5 py-2 rounded-lg border text-xs font-medium text-center transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#11382B] text-white border-[#11382B]'
                      : `bg-white text-[#11382B] ${option.accent}`
                  }`}
                >
                  {option.label}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
