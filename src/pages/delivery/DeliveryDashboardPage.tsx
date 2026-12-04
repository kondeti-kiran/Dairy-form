import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  MapPin,
  Package,
  Phone,
  Radio,
  Thermometer,
  Truck,
} from 'lucide-react';
import { DELIVERY_STOPS } from '../../data/mockDairyData';
import type { DeliveryStop } from '../../types/dairy';
import { useDeliveryTracking } from '../../context/DeliveryTrackingContext';
import { useOrders } from '../../context/OrdersContext';
import { LiveFleetMap } from '../../components/delivery/LiveFleetMap';
import { StatusText } from '../../components/ui/StatusText';

export function DeliveryDashboardPage() {
  const { orders, syncOrderStatus } = useOrders();
  const [stops, setStops] = useState<DeliveryStop[]>(DELIVERY_STOPS);
  const {
    drivers,
    gpsRouteCode,
    gpsError,
    startBrowserGps,
    stopBrowserGps,
    advanceDriverStep,
  } = useDeliveryTracking();

  const myDriver = drivers.find((d) => d.routeCode === 'R-04') ?? drivers[0];
  const isSharingGps = gpsRouteCode === 'R-04';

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

  const deliveredCount = allStops.filter((s) => s.status === 'Delivered').length;
  const totalBottles = allStops.reduce((sum, s) => sum + s.bottlesToDeliver, 0);
  const emptiesCollected = allStops
    .filter((s) => s.status === 'Delivered')
    .reduce((sum, s) => sum + s.bottlesToCollect, 0);

  const nextStop =
    allStops.find((s) => s.status === 'En Route') ??
    allStops.find((s) => s.status === 'Pending');

  const updateStopStatus = (stop: DeliveryStop, status: DeliveryStop['status']) => {
    setStops((prev) => {
      const exists = prev.some((s) => s.id === stop.id);
      const updated = exists
        ? prev.map((s) => (s.id === stop.id ? { ...s, status } : s))
        : [...prev, { ...stop, status }];
      const allDone =
        allStops.length > 0 &&
        allStops.every((item) => (item.id === stop.id ? status === 'Delivered' : item.status === 'Delivered'));
      if (allDone && isSharingGps) {
        stopBrowserGps();
      }
      return updated;
    });
    const mapped =
      status === 'Delivered'
        ? 'Delivered'
        : status === 'En Route'
        ? 'Out for Delivery'
        : 'Scheduled';
    syncOrderStatus(stop.orderId, mapped);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
        <div>
          <p className="text-xs font-medium text-[#1F8A4C]">Active Morning Shift · Route R-04</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#11382B]">
            North Ridge Morning Route
          </h1>
        </div>
        <Link
          to="/delivery/orders"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] whitespace-nowrap self-start"
        >
          <span>Full Stop Queue</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Driver Live GPS Sharing Panel */}
      <section className="bg-white border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1F8A4C]">
              <Radio className="w-4 h-4" aria-hidden="true" />
              <span>
                Driver Location Sharing ({isSharingGps ? 'Device GPS Active' : myDriver.locationSource})
              </span>
            </div>
            <p className="text-sm font-mono text-[#11382B] tabular-nums">
              Lat {myDriver.position.lat.toFixed(5)} · Lng {myDriver.position.lng.toFixed(5)}
              {myDriver.accuracyMeters ? ` (±${myDriver.accuracyMeters}m)` : ''} · Updated{' '}
              {myDriver.lastUpdated}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isSharingGps ? (
              <button
                type="button"
                onClick={stopBrowserGps}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] text-xs font-medium text-[#11382B] hover:bg-[#EFEAE0] cursor-pointer whitespace-nowrap"
              >
                Stop GPS Sharing
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startBrowserGps('R-04')}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Share Device GPS</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => advanceDriverStep('R-04')}
              className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
            >
              Simulate Next Hop
            </button>
          </div>
        </div>

        {gpsError && (
          <p className="text-xs text-[#B45309] bg-[#FEF7F5] border border-[#F3D2CA] rounded-lg px-3 py-2">
            {gpsError}
          </p>
        )}

        <LiveFleetMap
          drivers={drivers}
          selectedRouteCode="R-04"
          focusSingleRoute
          heightClass="h-[260px] sm:h-[300px]"
        />
      </section>

      {/* Shift KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5DFD3] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#52665C]">
            <span>Stops Completed</span>
            <CheckCircle2 className="w-4 h-4 text-[#1F8A4C]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
            {deliveredCount} / {allStops.length}
          </p>
        </div>

        <div className="bg-white border border-[#E5DFD3] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#52665C]">
            <span>Bottles Loaded</span>
            <Package className="w-4 h-4 text-[#11382B]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
            {totalBottles}
          </p>
        </div>

        <div className="bg-white border border-[#E5DFD3] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#52665C]">
            <span>Empties Collected</span>
            <Truck className="w-4 h-4 text-[#1F8A4C]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
            {emptiesCollected}
          </p>
        </div>

        <div className="bg-white border border-[#E5DFD3] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#52665C]">
            <span>Cargo Cooler</span>
            <Thermometer className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#0369A1] font-mono tabular-nums">
            3.2°C
          </p>
        </div>
      </div>

      {/* Active Priority Stop */}
      {nextStop ? (
        <section className="bg-white border border-[#E5DFD3] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F3EFE6]">
            <div>
              <p className="text-xs font-mono text-[#1F8A4C]">
                Stop #{nextStop.sequence} · {nextStop.orderId} · {nextStop.window}
              </p>
              <h2 className="mt-1 text-xl font-semibold text-[#11382B] font-sans">
                {nextStop.customerName}
              </h2>
            </div>
            <StatusText status={nextStop.status} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#52665C] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                Delivery Address
              </p>
              <p className="font-medium text-[#11382B]">{nextStop.address}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#52665C]">
                <span>{nextStop.neighborhood}</span>
                <a
                  href={`tel:${nextStop.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#D8D1C4] bg-[#FAF8F4] font-mono text-[#11382B] hover:border-[#1F8A4C] hover:bg-[#F2F7F4] tabular-nums"
                >
                  <Phone className="w-3 h-3 text-[#1F8A4C]" aria-hidden="true" />
                  <span>{nextStop.phone}</span>
                  <span className="font-sans font-semibold text-[#1F8A4C]">· Call</span>
                </a>
              </div>
            </div>

            <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-medium text-[#11382B]">Gate & Crate Instructions</p>
              <p className="text-xs text-[#4A5E54] leading-relaxed">{nextStop.gateNote}</p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F3EFE6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-sm text-[#11382B] tabular-nums">
              <span className="font-medium">{nextStop.itemsSummary}</span>
              <span className="block text-xs text-[#52665C] mt-0.5">
                Deliver {nextStop.bottlesToDeliver} full · Collect {nextStop.bottlesToCollect} empty
                glass
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {nextStop.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => updateStopStatus(nextStop, 'En Route')}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-medium hover:bg-[#0369A1] cursor-pointer whitespace-nowrap"
                >
                  Start Stop
                </button>
              )}
              <button
                type="button"
                onClick={() => updateStopStatus(nextStop, 'Delivered')}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer whitespace-nowrap"
              >
                Mark Delivered
              </button>
            </div>
          </div>
        </section>
      ) : (
        <div className="bg-white border border-[#E5DFD3] rounded-xl p-8 text-center">
          <CheckCircle2 className="w-8 h-8 text-[#1F8A4C] mx-auto" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-[#11382B] font-sans">
            All morning stops delivered
          </h2>
          <p className="mt-1 text-sm text-[#52665C]">
            Route R-04 North Ridge is complete and live location sharing has stopped.
          </p>
        </div>
      )}

      {/* Remaining Stops Preview */}
      <section className="bg-white border border-[#E5DFD3] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5DFD3] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#11382B] font-sans">Route Sequence</h2>
          <span className="text-xs text-[#52665C] tabular-nums">{allStops.length} stops</span>
        </div>
        <div className="divide-y divide-[#F3EFE6]">
          {allStops.map((stop) => (
            <div
              key={stop.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-medium text-[#11382B]">
                  <span className="font-mono text-xs text-[#52665C] mr-2">#{stop.sequence}</span>
                  {stop.customerName} · {stop.address}
                </p>
                <p className="text-xs text-[#52665C] mt-0.5 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>
                    {stop.window} · {stop.itemsSummary}
                  </span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={`tel:${stop.phone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center gap-1 font-mono text-[#11382B] hover:text-[#1F8A4C]"
                  >
                    <Phone className="w-3 h-3 text-[#1F8A4C]" aria-hidden="true" />
                    <span>{stop.phone}</span>
                  </a>
                </p>
              </div>
              <StatusText status={stop.status} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
