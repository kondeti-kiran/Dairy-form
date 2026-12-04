import { useMemo, useState } from 'react';
import { Search, ShieldCheck, Thermometer, FlaskConical } from 'lucide-react';
import { HERO_MEDIA, QUALITY_BATCHES } from '../../data/mockDairyData';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { StatusText } from '../../components/ui/StatusText';
import {
  EmptyState,
  ErrorState,
  LoadingSkeletonRows,
  StatePreviewControl,
  type ViewStateMode,
} from '../../components/ui/DataStateView';

const LAB_BENCHMARKS = [
  {
    code: '01',
    title: 'Antibiotic & Adulterant Screen',
    spec: '0.00 ppb beta-lactam',
    detail: 'Every farm tanker is screened prior to unloading into cold-room silos.',
  },
  {
    code: '02',
    title: 'Butterfat & SNF Assay',
    spec: '3.8% – 6.5% verified',
    detail: 'Ultrasonic lactometer measurement confirms natural herd butterfat richness.',
  },
  {
    code: '03',
    title: 'Somatic Cell Threshold',
    spec: '< 200,000 cells / ml',
    detail: 'Strict herd wellness ceiling well below national Grade-A regulatory limits.',
  },
  {
    code: '04',
    title: 'Cold-Chain Verification',
    spec: '2.8°C – 3.5°C',
    detail: 'Continuous temperature logging from bulk farm chillers to insulated delivery crates.',
  },
];

export function QualityPage() {
  const [search, setSearch] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<'All' | 'Approved' | 'Hold'>('All');
  const [viewState, setViewState] = useState<ViewStateMode>('live');

  const filteredBatches = useMemo(() => {
    if (viewState === 'empty') return [];
    return QUALITY_BATCHES.filter((batch) => {
      const matchesVerdict = verdictFilter === 'All' || batch.verdict === verdictFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        batch.batchId.toLowerCase().includes(q) ||
        batch.productName.toLowerCase().includes(q) ||
        batch.farmSource.toLowerCase().includes(q);
      return matchesVerdict && matchesSearch;
    });
  }, [search, verdictFilter, viewState]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      {/* Lab Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#1F8A4C]">Daily Laboratory Protocol</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-[#11382B] tracking-tight">
            Purity verified in every morning batch.
          </h1>
          <p className="mt-3 text-sm text-[#4A5E54] leading-relaxed">
            Before Milk Team dispatches a single crate, certified dairy technologists test raw
            tanker samples for antibiotic absence, butterfat balance, and microbial freshness.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 pt-6 border-t border-[#E5DFD3]">
            <div className="flex items-start gap-2.5">
              <FlaskConical className="w-4 h-4 text-[#1F8A4C] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#11382B] tabular-nums">100% Tankers</p>
                <p className="text-xs text-[#52665C]">Tested pre-bottling</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Thermometer className="w-4 h-4 text-[#0284C7] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#11382B] tabular-nums">3.2°C Avg</p>
                <p className="text-xs text-[#52665C]">Chilled vault target</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-[#E5DFD3]">
            <MediaFrame
              src={HERO_MEDIA.qualityLab}
              alt="Dairy quality assurance technician running morning milk tests"
              aspectClass="h-full w-full aspect-[16/9]"
            />
          </div>
        </div>
      </section>

      {/* 4 Quality Benchmarks */}
      <section>
        <h2 className="text-xl sm:text-2xl font-semibold text-[#11382B]">
          Four-Stage Morning Inspection
        </h2>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LAB_BENCHMARKS.map((item) => (
            <div
              key={item.code}
              className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-mono text-[#1F8A4C]">
                  {item.code}. {item.spec}
                </p>
                <h3 className="mt-2 text-base font-semibold text-[#11382B] font-sans">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-[#4A5E54] leading-relaxed">{item.detail}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E5DFD3] flex items-center gap-1.5 text-xs text-[#11382B]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                <span>Automated & Manual Sign-off</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Daily Batch Ledger */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#11382B]">
              Morning Batch Assay Log
            </h2>
            <p className="text-xs text-[#52665C] mt-1">
              Sample daily inspection results recorded at Greenfield Creamery Lab.
            </p>
          </div>
          <StatePreviewControl value={viewState} onChange={setViewState} />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="w-4 h-4 text-[#52665C] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (viewState !== 'live') setViewState('live');
              }}
              placeholder="Search batch ID or farm..."
              aria-label="Search quality batches"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#FAF8F4] rounded-lg border border-[#E5DFD3] self-start">
            {(['All', 'Approved', 'Hold'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setVerdictFilter(status);
                  if (viewState !== 'live') setViewState('live');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  verdictFilter === status
                    ? 'bg-white text-[#11382B] shadow-xs'
                    : 'text-[#52665C] hover:text-[#11382B]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {viewState === 'loading' ? (
          <LoadingSkeletonRows rows={5} />
        ) : viewState === 'error' ? (
          <ErrorState
            title="Lab telemetry log unavailable"
            description="Unable to fetch morning batch quality certificates. Retry to restore."
            onRetry={() => setViewState('live')}
          />
        ) : filteredBatches.length === 0 ? (
          <EmptyState
            title="No batch assays match your search"
            description="Clear the batch filter or search term to inspect all recorded morning lots."
            actionLabel="Reset Batch Filter"
            onAction={() => {
              setSearch('');
              setVerdictFilter('All');
              setViewState('live');
            }}
          />
        ) : (
          <div className="bg-white border border-[#E5DFD3] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[#E5DFD3] bg-[#FAF8F4] text-xs font-medium text-[#52665C]">
                  <th className="py-3 px-4">Batch ID</th>
                  <th className="py-3 px-4">Product & Farm</th>
                  <th className="py-3 px-4">Collected</th>
                  <th className="py-3 px-4 text-right">Fat %</th>
                  <th className="py-3 px-4 text-right">SNF %</th>
                  <th className="py-3 px-4 text-right">Temp</th>
                  <th className="py-3 px-4">Antibiotic</th>
                  <th className="py-3 px-4">Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFE6] text-sm">
                {filteredBatches.map((batch) => (
                  <tr key={batch.batchId} className="hover:bg-[#FAF8F4]/70 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs font-medium text-[#11382B]">
                      {batch.batchId}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#11382B]">{batch.productName}</p>
                      <p className="text-xs text-[#52665C]">{batch.farmSource}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#52665C] tabular-nums">
                      {batch.collectedAt}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#11382B] tabular-nums">
                      {batch.fatPercent.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#11382B] tabular-nums">
                      {batch.snfPercent.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#0369A1] tabular-nums">
                      {batch.tempCelsius.toFixed(1)}°C
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={batch.antibioticScreen} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={batch.verdict} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
