import { useMemo, useState } from 'react';
import { Banknote, Bell, Clock, MapPin, Phone, QrCode, RotateCcw } from 'lucide-react';
import type { ManagedOrder, OrderStatus, PaymentApp } from '../../types/dairy';
import { useCart } from '../../context/CartContext';
import { useDeliveryTracking } from '../../context/DeliveryTrackingContext';
import { useOrders } from '../../context/OrdersContext';
import { useProducts } from '../../context/ProductsContext';
import { LiveFleetMap } from '../../components/delivery/LiveFleetMap';
import { AdminUpiQrScanner } from '../../components/ui/AdminUpiQrScanner';
import { StatusText } from '../../components/ui/StatusText';
import {
  EmptyState,
  ErrorState,
  LoadingSkeletonRows,
  StatePreviewControl,
  type ViewStateMode,
} from '../../components/ui/DataStateView';

const OTHER_HOUSEHOLD_SEED_IDS = new Set([
  'ORD-8422',
  'ORD-8423',
  'ORD-8424',
  'ORD-8425',
  'ORD-8426',
]);

const CUSTOMER_STATUS_TABS: ('All' | OrderStatus)[] = [
  'All',
  'Pending Approval',
  'Scheduled',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export function CustomerOrdersPage() {
  const { addItem, openDrawer, showActionNote } = useCart();
  const { drivers } = useDeliveryTracking();
  const { orders, adminUpiConfig, updateOrderPayment } = useOrders();
  const { products } = useProducts();
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [viewState, setViewState] = useState<ViewStateMode>('live');
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>('ORD-8421');
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [selectedUpiApp, setSelectedUpiApp] = useState<PaymentApp>('PhonePe');
  const [upiRefInput, setUpiRefInput] = useState('');

  const customerOrders = useMemo(
    () => orders.filter((order) => !OTHER_HOUSEHOLD_SEED_IDS.has(order.id)),
    [orders]
  );

  const trackedOrder = useMemo(
    () => customerOrders.find((order) => order.id === trackingOrderId) ?? null,
    [customerOrders, trackingOrderId]
  );

  const assignedDriver = useMemo(() => {
    const matched = trackedOrder
      ? drivers.find((d) => trackedOrder.zone.includes(d.routeCode))
      : undefined;
    return matched ?? drivers.find((d) => d.routeCode === 'R-04') ?? drivers[0];
  }, [drivers, trackedOrder]);

  const filtered = useMemo(() => {
    if (viewState === 'empty') return [];
    return customerOrders.filter(
      (order) => statusFilter === 'All' || order.status === statusFilter
    );
  }, [customerOrders, statusFilter, viewState]);

  const handleReorder = (order: ManagedOrder) => {
    let addedAny = false;
    order.items.forEach((item) => {
      const match = products.find((p) => p.name === item.name);
      if (match) {
        addItem(match, item.quantity);
        if (match.inStock) addedAny = true;
      }
    });
    if (addedAny) {
      openDrawer();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
        <div>
          <h1 className="text-2xl font-semibold text-[#11382B]">Order History & Live Delivery</h1>
          <p className="mt-1 text-sm text-[#52665C]">
            Track admin approval, scheduled morning or evening drops, and live driver location.
          </p>
        </div>
        <StatePreviewControl value={viewState} onChange={setViewState} />
      </div>

      {/* Live Order Tracking Panel */}
      {trackedOrder && trackedOrder.status !== 'Cancelled' && viewState === 'live' && (
        <section className="bg-white border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-3 border-b border-[#F3EFE6]">
            <div>
              <p className="text-xs font-mono text-[#1F8A4C]">
                Live Delivery Tracking · {trackedOrder.id} · Route {assignedDriver.routeCode}
              </p>
              <h2 className="mt-1 text-lg font-semibold text-[#11382B] font-sans">
                Driver {assignedDriver.driverName} is{' '}
                {assignedDriver.status === 'On Route'
                  ? 'Out for Delivery'
                  : assignedDriver.status}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={`tel:${assignedDriver.phone}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] text-xs font-medium text-[#11382B] hover:bg-[#EFEAE0]"
              >
                <Phone className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                <span>Call Driver</span>
              </a>
              <button
                type="button"
                onClick={() => setTrackingOrderId(null)}
                className="text-xs text-[#52665C] hover:text-[#11382B] cursor-pointer"
              >
                Hide Map
              </button>
            </div>
          </div>

          {assignedDriver.status === 'On Route' && assignedDriver.etaMinutes <= 5 && (
            <div
              className="p-3 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs text-[#0369A1] flex items-center gap-2"
              role="status"
            >
              <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-medium tabular-nums">
                Arriving soon: {assignedDriver.driverName} is approximately{' '}
                {assignedDriver.etaMinutes} minutes away from your doorstep.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg p-3">
              <p className="text-[#52665C] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                Estimated Arrival
              </p>
              <p className="mt-1 text-sm font-semibold text-[#11382B] font-mono tabular-nums">
                {assignedDriver.etaMinutes} min
              </p>
            </div>
            <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg p-3">
              <p className="text-[#52665C] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                Driver Coordinates
              </p>
              <p className="mt-1 text-sm font-semibold text-[#11382B] font-mono tabular-nums">
                {assignedDriver.position.lat.toFixed(4)}, {assignedDriver.position.lng.toFixed(4)}
              </p>
            </div>
            <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg p-3">
              <p className="text-[#52665C]">Last Location Update</p>
              <p className="mt-1 text-sm font-semibold text-[#11382B] font-mono tabular-nums">
                {assignedDriver.lastUpdated}
              </p>
            </div>
          </div>

          <LiveFleetMap
            drivers={drivers}
            selectedRouteCode={assignedDriver.routeCode}
            focusSingleRoute
            heightClass="h-[280px] sm:h-[320px]"
          />
        </section>
      )}

      <div className="inline-flex items-center gap-1 p-1 bg-white rounded-lg border border-[#E5DFD3] overflow-x-auto max-w-full">
        {CUSTOMER_STATUS_TABS.map((status) => (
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

      {viewState === 'loading' ? (
        <LoadingSkeletonRows rows={4} />
      ) : viewState === 'error' ? (
        <ErrorState onRetry={() => setViewState('live')} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="No milk orders match the selected filter."
          actionLabel="Show All Orders"
          onAction={() => {
            setStatusFilter('All');
            setViewState('live');
          }}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#E5DFD3] rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F3EFE6]">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#52665C]">
                  <span className="font-mono font-medium text-[#11382B]">{order.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{order.date}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#11382B]">{order.deliveryPeriod}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{order.deliverySlot}</span>
                </div>
                <StatusText status={order.status} />
              </div>

              <div className="space-y-1.5">
                {order.items.map((item) => (
                  <div
                    key={`${order.id}-${item.name}`}
                    className="flex items-center justify-between text-sm text-[#11382B]"
                  >
                    <span>
                      {item.quantity}× {item.name}{' '}
                      <span className="text-xs text-[#52665C]">({item.volume})</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="text-xs text-[#52665C] space-y-1">
                <p>
                  Deliver to <span className="font-medium text-[#11382B]">{order.customerName}</span>{' '}
                  ({order.phone}) · {order.address}
                </p>
                <p>
                  Payment:{' '}
                  <span className="font-medium text-[#11382B]">
                    {order.paymentMethod
                      ? `${order.paymentMethod} (${order.paymentApp})`
                      : 'Pending Selection'}
                  </span>
                  {order.paymentStatus && ` · ${order.paymentStatus}`}
                  {order.paymentReference && ` · Ref: ${order.paymentReference}`}
                </p>
                {order.adminNote && (
                  <p
                    className={
                      order.status === 'Cancelled'
                        ? 'text-[#B91C1C]'
                        : order.status === 'Pending Approval'
                        ? 'text-[#B45309]'
                        : 'text-[#176D3B]'
                    }
                  >
                    {order.adminNote}
                  </p>
                )}
              </div>

              {payingOrderId === order.id && (
                <div className="pt-3 border-t border-[#F3EFE6] space-y-3">
                  <AdminUpiQrScanner
                    upiId={adminUpiConfig.upiId}
                    merchantName={adminUpiConfig.merchantName}
                    amount={order.amount}
                    orderId={order.id}
                    selectedApp={selectedUpiApp}
                    onSelectApp={setSelectedUpiApp}
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={upiRefInput}
                      onChange={(e) => setUpiRefInput(e.target.value)}
                      placeholder={`Optional UTR / Reference (${selectedUpiApp})`}
                      aria-label="UPI reference number"
                      className="flex-1 px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-mono text-[#11382B]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        updateOrderPayment(order.id, {
                          paymentMethod: 'Online',
                          paymentApp: selectedUpiApp,
                          paymentStatus: 'Awaiting Verification',
                          paymentReference: upiRefInput,
                        });
                        setPayingOrderId(null);
                        setUpiRefInput('');
                        showActionNote(
                          `${order.id}: Online payment submitted via ${selectedUpiApp}.`
                        );
                      }}
                      className="px-4 py-2 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] cursor-pointer whitespace-nowrap"
                    >
                      Confirm Online Payment
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateOrderPayment(order.id, {
                          paymentMethod: 'Offline',
                          paymentApp: 'Cash on Delivery',
                          paymentStatus: 'Pay on Delivery',
                        });
                        setPayingOrderId(null);
                        showActionNote(`${order.id}: Switched to Offline payment on delivery.`);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
                    >
                      <Banknote className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Switch to Offline</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[#F3EFE6] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#52665C] tabular-nums">
                  Total{' '}
                  <span className="font-semibold text-[#11382B]">${order.amount.toFixed(2)}</span> ·{' '}
                  {order.bottlesReturned} empty glass bottles collected
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {order.status !== 'Cancelled' &&
                    order.status !== 'Delivered' &&
                    order.paymentStatus !== 'Paid' && (
                      <button
                        type="button"
                        onClick={() =>
                          setPayingOrderId((prev) => (prev === order.id ? null : order.id))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
                      >
                        <QrCode className="w-3.5 h-3.5 text-[#11382B]" aria-hidden="true" />
                        <span>
                          {payingOrderId === order.id
                            ? 'Hide QR Scanner'
                            : 'Pay Online / Admin QR'}
                        </span>
                      </button>
                    )}

                  {(order.status === 'Scheduled' || order.status === 'Out for Delivery') && (
                    <button
                      type="button"
                      onClick={() => setTrackingOrderId(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer whitespace-nowrap"
                    >
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Track My Order</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleReorder(order)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] text-xs font-medium text-[#11382B] hover:bg-[#EFEAE0] cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add to Next Drop</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
