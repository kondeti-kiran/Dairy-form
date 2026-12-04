import { useMemo, useState } from 'react';
import { MapPin, Phone, Search } from 'lucide-react';
import { DELIVERY_STOPS } from '../../data/mockDairyData';
import { useOrders } from '../../context/OrdersContext';
import type { DeliveryStop } from '../../types/dairy';
import { StatusText } from '../../components/ui/StatusText';
import {
  EmptyState,
  ErrorState,
  LoadingSkeletonRows,
  StatePreviewControl,
  type ViewStateMode,
} from '../../components/ui/DataStateView';

function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function DeliveryOrdersPage() {
  const { orders, syncOrderStatus } = useOrders();
  const [stops, setStops] = useState<DeliveryStop[]>(DELIVERY_STOPS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | DeliveryStop['status']>('All');
  const [viewState, setViewState] = useState<ViewStateMode>('live');

  const allStops = useMemo(() => {
    const existingIds = new Set(stops.map((s) => s.orderId));
    const extraApproved: DeliveryStop[] = orders
      .filter(
        (order) =>
          !existingIds.has(order.id) &&
          (order.status === 'Scheduled' || order.status === 'Out for Delivery') &&
          order.zone.includes('R-04')
      )
      .map((order, idx) => ({
        id: `live-${order.id}`,
        orderId: order.id,
        sequence: stops.length + idx + 1,
        customerName: order.customerName,
        phone: order.phone,
        address: order.address,
        neighborhood: order.zone.split('·')[0].trim(),
        gateNote: order.gateInstructions || 'Standard doorstep crate drop.',
        itemsSummary: order.itemsSummary,
        bottlesToDeliver: order.totalBottles,
        bottlesToCollect: order.bottlesReturned,
        window: order.deliverySlot,
        status: order.status === 'Out for Delivery' ? 'En Route' : 'Pending',
      }));
    return [...stops, ...extraApproved];
  }, [orders, stops]);

  const filtered = useMemo(() => {
    if (viewState === 'empty') return [];
    const q = search.trim().toLowerCase();
    return allStops.filter((stop) => {
      const matchesStatus = statusFilter === 'All' || stop.status === statusFilter;
      const matchesQuery =
        !q ||
        stop.customerName.toLowerCase().includes(q) ||
        stop.phone.toLowerCase().includes(q) ||
        stop.address.toLowerCase().includes(q) ||
        stop.orderId.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [allStops, search, statusFilter, viewState]);

  const setStatus = (stop: DeliveryStop, nextStatus: DeliveryStop['status']) => {
    setStops((prev) => {
      const exists = prev.some((s) => s.id === stop.id);
      if (exists) {
        return prev.map((s) => (s.id === stop.id ? { ...s, status: nextStatus } : s));
      }
      return [...prev, { ...stop, status: nextStatus }];
    });
    const mapped =
      nextStatus === 'Delivered'
        ? 'Delivered'
        : nextStatus === 'En Route'
        ? 'Out for Delivery'
        : 'Scheduled';
    syncOrderStatus(stop.orderId, mapped);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
        <div>
          <h1 className="text-2xl font-semibold text-[#11382B]">Assigned Morning Orders</h1>
          <p className="mt-1 text-sm text-[#52665C]">
            Route R-04 customer addresses, contact phone numbers, bottle counts, and live delivery status updates.
          </p>
        </div>
        <StatePreviewControl value={viewState} onChange={setViewState} />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative w-full md:max-w-xs">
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
            placeholder="Search customer, phone, street, order ID..."
            aria-label="Search assigned delivery orders"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#E5DFD3] overflow-x-auto">
          {(['All', 'Pending', 'En Route', 'Delivered'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                if (viewState !== 'live') setViewState('live');
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-[#11382B] text-white'
                  : 'text-[#52665C] hover:text-[#11382B]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {viewState === 'loading' ? (
        <LoadingSkeletonRows rows={4} />
      ) : viewState === 'error' ? (
        <ErrorState onRetry={() => setViewState('live')} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No assigned stops match your filter"
          description="Reset your search or status filter to view all stops on Route R-04."
          actionLabel="Show All Stops"
          onAction={() => {
            setSearch('');
            setStatusFilter('All');
            setViewState('live');
          }}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((stop) => (
            <article
              key={stop.id}
              className="bg-white border border-[#E5DFD3] rounded-xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-[#52665C]">
                    Stop #{stop.sequence} · {stop.orderId} · {stop.window}
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-[#11382B] font-sans">
                    {stop.customerName}
                  </h2>
                </div>
                <StatusText status={stop.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-sm text-[#4A5E54]">
                <div className="md:col-span-7 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#1F8A4C] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#11382B]">{stop.address}</p>
                    <p className="text-xs text-[#52665C]">
                      {stop.neighborhood} · Gate note: {stop.gateNote}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5 flex items-center md:justify-end gap-2">
                  <a
                    href={toTelHref(stop.phone)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] text-xs font-medium text-[#11382B] hover:border-[#1F8A4C] hover:bg-[#F2F7F4] transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#1F8A4C] shrink-0" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{stop.phone}</span>
                    <span className="text-[#1F8A4C] font-semibold">· Call</span>
                  </a>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F3EFE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#11382B] tabular-nums">
                  {stop.itemsSummary} · Collect {stop.bottlesToCollect} empty bottles
                </p>

                <div className="flex flex-wrap gap-2">
                  {stop.status !== 'En Route' && stop.status !== 'Delivered' && (
                    <button
                      type="button"
                      onClick={() => setStatus(stop, 'En Route')}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-[#0284C7] text-[#0369A1] text-xs font-medium hover:bg-[#E0F2FE]/50 cursor-pointer whitespace-nowrap"
                    >
                      Mark En Route
                    </button>
                  )}
                  {stop.status !== 'Delivered' && (
                    <button
                      type="button"
                      onClick={() => setStatus(stop, 'Delivered')}
                      className="min-h-[40px] px-4 py-1.5 rounded-lg bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer whitespace-nowrap"
                    >
                      Mark Delivered
                    </button>
                  )}
                  {stop.status === 'Delivered' && (
                    <button
                      type="button"
                      onClick={() => setStatus(stop, 'Pending')}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#D8D1C4] text-xs font-medium text-[#52665C] hover:text-[#11382B] cursor-pointer whitespace-nowrap"
                    >
                      Undo
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
