import { useMemo, useState } from 'react';
import { Check, Phone, Search, X } from 'lucide-react';
import { useOrders } from '../../context/OrdersContext';
import type { OrderStatus } from '../../types/dairy';
import { StatusText } from '../../components/ui/StatusText';
import {
  EmptyState,
  ErrorState,
  LoadingSkeletonRows,
  StatePreviewControl,
  type ViewStateMode,
} from '../../components/ui/DataStateView';

const ORDER_STATUS_TABS: ('All' | OrderStatus)[] = [
  'All',
  'Pending Approval',
  'Scheduled',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Paused',
];

export function AdminOrdersPage() {
  const {
    orders,
    pendingApprovalCount,
    approveOrder,
    cancelOrder,
    advanceOrderStatus,
    markPaymentVerified,
  } = useOrders();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [viewState, setViewState] = useState<ViewStateMode>('live');
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [adminBanner, setAdminBanner] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (viewState === 'empty') return [];
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.zone.toLowerCase().includes(q) ||
        order.address.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, search, statusFilter, viewState]);

  const handleApprove = (id: string) => {
    approveOrder(id);
    if (cancellingOrderId === id) {
      setCancellingOrderId(null);
      setCancelReason('');
    }
    setAdminBanner(`Order ${id} approved and moved to Scheduled dispatch.`);
  };

  const handleConfirmCancel = (id: string) => {
    cancelOrder(id, cancelReason);
    setCancellingOrderId(null);
    setCancelReason('');
    setAdminBanner(`Order ${id} has been cancelled.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
        <div>
          <h1 className="text-2xl font-semibold text-[#11382B]">Orders & Approval Queue</h1>
          <p className="mt-1 text-sm text-[#52665C]">
            Review customer-confirmed orders for approval or cancellation, and dispatch routes.
          </p>
        </div>
        <StatePreviewControl value={viewState} onChange={setViewState} />
      </div>

      {pendingApprovalCount > 0 && viewState === 'live' && (
        <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[#11382B]">
            <span className="font-semibold tabular-nums">
              {pendingApprovalCount} {pendingApprovalCount === 1 ? 'order' : 'orders'} awaiting
              admin approval
            </span>{' '}
            after customer confirmation.
          </p>
          {statusFilter !== 'Pending Approval' && (
            <button
              type="button"
              onClick={() => setStatusFilter('Pending Approval')}
              className="text-xs font-medium text-[#1F8A4C] hover:text-[#176D3B] underline text-left cursor-pointer shrink-0"
            >
              Filter Pending Approval
            </button>
          )}
        </div>
      )}

      {adminBanner && (
        <div
          className="p-3.5 rounded-xl bg-[#F2F7F4] border border-[#BBF7D0] text-xs text-[#176D3B] flex items-center justify-between gap-3"
          role="status"
        >
          <span>{adminBanner}</span>
          <button
            type="button"
            onClick={() => setAdminBanner(null)}
            className="text-[#176D3B] hover:opacity-75 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative w-full lg:max-w-xs">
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
            placeholder="Search order ID, customer, address..."
            aria-label="Search orders"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#FAF8F4] rounded-lg border border-[#E5DFD3] overflow-x-auto">
          {ORDER_STATUS_TABS.map((tab) => {
            const label =
              tab === 'Pending Approval' && pendingApprovalCount > 0
                ? `${tab} (${pendingApprovalCount})`
                : tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setStatusFilter(tab);
                  if (viewState !== 'live') setViewState('live');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap tabular-nums ${
                  statusFilter === tab
                    ? 'bg-white text-[#11382B] shadow-xs'
                    : 'text-[#52665C] hover:text-[#11382B]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {viewState === 'loading' ? (
        <LoadingSkeletonRows rows={5} />
      ) : viewState === 'error' ? (
        <ErrorState onRetry={() => setViewState('live')} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No orders match this status or search"
          description="Clear filters to inspect pending approvals, scheduled routes, and completed drops."
          actionLabel="Show All Orders"
          onAction={() => {
            setSearch('');
            setStatusFilter('All');
            setViewState('live');
          }}
        />
      ) : (
        <div className="bg-white border border-[#E5DFD3] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1040px]">
            <thead>
              <tr className="border-b border-[#E5DFD3] bg-[#FAF8F4] text-xs font-medium text-[#52665C]">
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Customer & Address</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Schedule</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE6] text-sm">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF8F4]/70 align-top">
                  <td className="py-3.5 px-4 font-mono text-xs font-medium text-[#11382B]">
                    <p>{order.id}</p>
                    <p className="mt-0.5 text-[11px] font-sans text-[#52665C] tabular-nums">
                      {order.submittedAt}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[260px]">
                    <p className="font-medium text-[#11382B]">{order.customerName}</p>
                    <a
                      href={`tel:${order.phone.replace(/[^\d+]/g, '')}`}
                      className="inline-flex items-center gap-1 text-xs font-mono text-[#1F8A4C] hover:text-[#176D3B] tabular-nums mt-0.5"
                    >
                      <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{order.phone}</span>
                    </a>
                    <p className="text-xs text-[#4A5E54] mt-0.5">{order.address}</p>
                    <p className="text-[11px] text-[#52665C] mt-0.5">
                      {order.zone} · {order.cadence}
                    </p>
                    {order.gateInstructions && (
                      <p className="text-[11px] text-[#52665C] mt-0.5 italic">
                        Note: {order.gateInstructions}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#4A5E54] max-w-[200px]">
                    <p>{order.itemsSummary}</p>
                    <p className="mt-0.5 text-[11px] text-[#52665C] tabular-nums">
                      {order.totalBottles} {order.totalBottles === 1 ? 'bottle' : 'bottles'}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#52665C] tabular-nums">
                    <p className="font-medium text-[#11382B]">
                      {order.date} · {order.deliveryPeriod}
                    </p>
                    <p className="mt-0.5">{order.deliverySlot}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <p className="font-medium text-[#11382B]">
                      {order.paymentMethod ? `${order.paymentMethod} · ${order.paymentApp}` : 'Not selected'}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] font-medium ${
                        order.paymentStatus === 'Paid'
                          ? 'text-[#176D3B]'
                          : order.paymentStatus === 'Awaiting Verification'
                          ? 'text-[#B45309]'
                          : 'text-[#52665C]'
                      }`}
                    >
                      {order.paymentStatus ?? 'Pending Selection'}
                    </p>
                    {order.paymentReference && (
                      <p className="mt-0.5 font-mono text-[11px] text-[#52665C]">
                        Ref: {order.paymentReference}
                      </p>
                    )}
                    {order.paymentStatus === 'Awaiting Verification' && (
                      <button
                        type="button"
                        onClick={() => {
                          markPaymentVerified(order.id);
                          setAdminBanner(`Payment verified as Paid for order ${order.id}.`);
                        }}
                        className="mt-1.5 text-[11px] font-semibold text-[#1F8A4C] hover:underline cursor-pointer"
                      >
                        Verify Paid
                      </button>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs font-medium text-[#11382B] tabular-nums">
                    ${order.amount.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusText status={order.status} />
                    {order.adminNote && (
                      <p className="mt-1 text-[11px] text-[#52665C] max-w-[160px]">
                        {order.adminNote}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {order.status === 'Pending Approval' ? (
                      cancellingOrderId === order.id ? (
                        <div className="inline-flex flex-col items-end gap-2 max-w-[220px]">
                          <input
                            type="text"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="Reason (optional)"
                            aria-label="Cancellation reason"
                            className="w-full px-2.5 py-1.5 rounded-md border border-[#D8D1C4] bg-white text-xs text-[#11382B]"
                          />
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleConfirmCancel(order.id)}
                              className="px-2.5 py-1 rounded-md bg-[#B91C1C] text-white text-xs font-medium hover:bg-[#991B1B] cursor-pointer whitespace-nowrap"
                            >
                              Confirm Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCancellingOrderId(null);
                                setCancelReason('');
                              }}
                              className="px-2.5 py-1 rounded-md border border-[#D8D1C4] bg-white text-xs text-[#52665C] hover:text-[#11382B] cursor-pointer"
                            >
                              Back
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleApprove(order.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer whitespace-nowrap"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCancellingOrderId(order.id);
                              setCancelReason('');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#FECACA] bg-white text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer whitespace-nowrap"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      )
                    ) : order.status === 'Scheduled' ? (
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => advanceOrderStatus(order.id)}
                          className="px-3 py-1.5 rounded-md border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
                        >
                          Mark En Route
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            cancelOrder(order.id, 'Cancelled before route dispatch.');
                            setAdminBanner(`Order ${order.id} cancelled before dispatch.`);
                          }}
                          className="px-2.5 py-1.5 rounded-md border border-[#FECACA] bg-white text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer whitespace-nowrap"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : order.status === 'Out for Delivery' ? (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(order.id)}
                        className="px-3 py-1.5 rounded-md border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
                      >
                        Mark Delivered
                      </button>
                    ) : (
                      <span className="text-xs text-[#788C82]">
                        {order.status === 'Cancelled' ? 'Cancelled' : 'Complete'}
                      </span>
                    )}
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
