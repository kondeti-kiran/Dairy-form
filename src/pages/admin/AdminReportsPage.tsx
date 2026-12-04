import { useState } from 'react';
import { CheckCircle2, Download } from 'lucide-react';

const WEEKLY_DISPATCH = [
  { day: 'Mon', liters: 820 },
  { day: 'Tue', liters: 790 },
  { day: 'Wed', liters: 845 },
  { day: 'Thu', liters: 860 },
  { day: 'Fri', liters: 910 },
  { day: 'Sat', liters: 980 },
  { day: 'Sun', liters: 940 },
];

export function AdminReportsPage() {
  const [exported, setExported] = useState(false);
  const maxLiters = Math.max(...WEEKLY_DISPATCH.map((d) => d.liters));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
        <div>
          <h1 className="text-2xl font-semibold text-[#11382B]">Dairy Operations Reports</h1>
          <p className="mt-1 text-sm text-[#52665C]">
            Weekly volume dispatched, glass bottle return efficiency, and cold-chain compliance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExported(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] cursor-pointer whitespace-nowrap self-start"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export Weekly CSV</span>
        </button>
      </div>

      {exported && (
        <div
          className="p-3.5 rounded-xl bg-[#F2F7F4] border border-[#BBF7D0] text-xs text-[#176D3B] flex items-center justify-between"
          role="status"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            Placeholder CSV export prepared (milkteam-weekly-summary.csv).
          </span>
          <button
            type="button"
            onClick={() => setExported(false)}
            className="underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5">
          <p className="text-xs text-[#52665C]">7-Day Milk Dispatched</p>
          <p className="mt-2 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
            6,145 L
          </p>
          <p className="mt-1 text-xs text-[#176D3B]">+6.4% vs prior week</p>
        </div>
        <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5">
          <p className="text-xs text-[#52665C]">Glass Bottle Recovery</p>
          <p className="mt-2 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
            95.8%
          </p>
          <p className="mt-1 text-xs text-[#52665C]">Returned & sanitized</p>
        </div>
        <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5">
          <p className="text-xs text-[#52665C]">Cold-Chain Compliance</p>
          <p className="mt-2 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
            99.4%
          </p>
          <p className="mt-1 text-xs text-[#0369A1]">Below 4.0°C threshold</p>
        </div>
      </div>

      <section className="bg-white border border-[#E5DFD3] rounded-xl p-6">
        <h2 className="text-base font-semibold text-[#11382B] font-sans">
          Daily Bottled Volume (Liters)
        </h2>
        <p className="text-xs text-[#52665C] mt-1">
          Sample morning dispatch across all 4 neighborhood routes.
        </p>

        <div className="mt-6 grid grid-cols-7 gap-3 items-end h-52 pt-4">
          {WEEKLY_DISPATCH.map((item) => {
            const heightPct = Math.round((item.liters / maxLiters) * 100);
            return (
              <div key={item.day} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-mono text-[#52665C] tabular-nums">
                  {item.liters}
                </span>
                <div className="w-full max-w-[44px] bg-[#FAF8F4] border border-[#E5DFD3] rounded-t-lg flex items-end h-36 overflow-hidden">
                  <div
                    className="w-full bg-[#1F8A4C] rounded-t-md transition-all"
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-[#11382B]">{item.day}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
