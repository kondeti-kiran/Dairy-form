import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { ADMIN_INVENTORY } from '../../data/mockDairyData';
import type { InventoryItem } from '../../types/dairy';
import { StatusText } from '../../components/ui/StatusText';
import {
  EmptyState,
  ErrorState,
  LoadingSkeletonRows,
  StatePreviewControl,
  type ViewStateMode,
} from '../../components/ui/DataStateView';

export function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>(ADMIN_INVENTORY);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InventoryItem['status']>('All');
  const [viewState, setViewState] = useState<ViewStateMode>('live');

  const filtered = useMemo(() => {
    if (viewState === 'empty') return [];
    return items.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.productName.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.coldRoomZone.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [items, search, statusFilter, viewState]);

  const handlePlaceholderRestock = (itemId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              currentStock: item.parLevel + 40,
              expiresInHours: 48,
              status: 'Optimal',
            }
          : item
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
        <div>
          <h1 className="text-2xl font-semibold text-[#11382B]">Cold-Vault Inventory</h1>
          <p className="mt-1 text-sm text-[#52665C]">
            Track chilled bottle counts, vault temperatures, and batch shelf life.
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
            placeholder="Search SKU, product, vault..."
            aria-label="Search inventory"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#FAF8F4] rounded-lg border border-[#E5DFD3] overflow-x-auto">
          {(['All', 'Optimal', 'Low Stock', 'Restock Due'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                if (viewState !== 'live') setViewState('live');
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                statusFilter === status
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
        <ErrorState onRetry={() => setViewState('live')} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No inventory items match your filter"
          description="Reset your search or status filter to view all cold-vault records."
          actionLabel="Reset Inventory Filter"
          onAction={() => {
            setSearch('');
            setStatusFilter('All');
            setViewState('live');
          }}
        />
      ) : (
        <div className="bg-white border border-[#E5DFD3] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#E5DFD3] bg-[#FAF8F4] text-xs font-medium text-[#52665C]">
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Cold Room</th>
                <th className="py-3 px-4 text-right">Stock / Par</th>
                <th className="py-3 px-4 text-right">Temp</th>
                <th className="py-3 px-4 text-right">Shelf Life</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE6] text-sm">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF8F4]/70">
                  <td className="py-3 px-4 font-mono text-xs text-[#52665C]">{item.sku}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#11382B]">{item.productName}</p>
                    <p className="text-xs text-[#52665C]">
                      {item.category} · {item.unitVolume}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#11382B]">{item.coldRoomZone}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {item.currentStock} / {item.parLevel}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-[#0369A1] tabular-nums">
                    {item.tempCelsius.toFixed(1)}°C
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {item.expiresInHours > 0 ? `${item.expiresInHours}h` : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText status={item.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handlePlaceholderRestock(item.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Restock Batch</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
