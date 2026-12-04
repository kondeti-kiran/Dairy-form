import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  MapPin,
  Pause,
  Play,
  StepForward,
  Thermometer,
  Truck,
} from 'lucide-react';
import { useDeliveryTracking } from '../../context/DeliveryTrackingContext';
import { LiveFleetMap } from '../../components/delivery/LiveFleetMap';
import { StatusText } from '../../components/ui/StatusText';

export function AdminDeliveryPage() {
  const {
    drivers,
    selectedRouteCode,
    setSelectedRouteCode,
    isLiveUpdating,
    toggleLiveUpdating,
    advanceDriverStep,
    markRouteStarted,
  } = useDeliveryTracking();

  const selectedDriver =
    drivers.find((d) => d.routeCode === selectedRouteCode) ?? drivers[0];

  const mapStatusLabel = (status: 'On Route' | 'Preparing' | 'Completed') => {
    if (status === 'On Route') return 'Out for Delivery';
    if (status === 'Preparing') return 'Scheduled';
    return 'Delivered';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
        <div>
          <h1 className="text-2xl font-semibold text-[#11382B]">
            Live Delivery Person Locations & Fleet
          </h1>
          <p className="mt-1 text-sm text-[#52665C]">
            Real-time coordinates, active routes, cold-box temperatures, and stop progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLiveUpdating}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
          >
            {isLiveUpdating ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pause Live Feed</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Resume Live Feed</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => advanceDriverStep()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
          >
            <StepForward className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Step Fleet</span>
          </button>

          <Link
            to="/delivery"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] whitespace-nowrap"
          >
            <span>Open Driver Portal</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Live Map + Selected Driver Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8">
          <LiveFleetMap
            drivers={drivers}
            selectedRouteCode={selectedRouteCode}
            onSelectDriver={setSelectedRouteCode}
          />
        </div>

        <aside className="lg:col-span-4 bg-white border border-[#E5DFD3] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#F3EFE6]">
              <div>
                <p className="text-xs font-mono text-[#52665C]">
                  {selectedDriver.routeCode} · {selectedDriver.vanId}
                </p>
                <h2 className="mt-1 text-lg font-semibold text-[#11382B] font-sans">
                  {selectedDriver.driverName}
                </h2>
                <p className="text-xs text-[#52665C]">{selectedDriver.neighborhood}</p>
              </div>
              <StatusText status={mapStatusLabel(selectedDriver.status)} />
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                  Coordinates
                </dt>
                <dd className="font-mono text-[#11382B] tabular-nums">
                  {selectedDriver.position.lat.toFixed(4)}, {selectedDriver.position.lng.toFixed(4)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C]">Source & Speed</dt>
                <dd className="font-mono text-[#11382B] tabular-nums">
                  {selectedDriver.locationSource} · {selectedDriver.speedKmh} km/h
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C]">Next Stop</dt>
                <dd className="text-right font-medium text-[#11382B] truncate max-w-[180px]">
                  {selectedDriver.destinationLabel}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                  Estimated ETA
                </dt>
                <dd className="font-mono font-medium text-[#11382B] tabular-nums">
                  {selectedDriver.status === 'On Route'
                    ? `${selectedDriver.etaMinutes} min`
                    : selectedDriver.status}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C] flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                  Cargo Cooler
                </dt>
                <dd className="font-mono text-[#0369A1] tabular-nums">{selectedDriver.vanTemp}</dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C]">Last Location Ping</dt>
                <dd className="font-mono text-[#52665C] tabular-nums">
                  {selectedDriver.lastUpdated}
                </dd>
              </div>
            </dl>
          </div>

          {selectedDriver.status === 'Preparing' && (
            <button
              type="button"
              onClick={() => markRouteStarted(selectedDriver.routeCode)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer"
            >
              <Truck className="w-4 h-4" aria-hidden="true" />
              <span>Start Route Dispatch</span>
            </button>
          )}
        </aside>
      </div>

      {/* All Delivery Persons Fleet Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {drivers.map((driver) => {
          const pct = Math.round((driver.stopsDone / driver.stopsTotal) * 100);
          const isSelected = driver.routeCode === selectedRouteCode;
          return (
            <div
              key={driver.routeCode}
              onClick={() => setSelectedRouteCode(driver.routeCode)}
              className={`bg-white rounded-xl p-5 space-y-4 cursor-pointer transition-colors border ${
                isSelected ? 'border-[#1F8A4C] ring-1 ring-[#1F8A4C]/20' : 'border-[#E5DFD3]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-[#52665C]">
                    {driver.routeCode} · {driver.vanId} · {driver.locationSource}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-[#11382B] font-sans">
                    {driver.driverName} — {driver.neighborhood}
                  </h3>
                  <p className="text-xs font-mono text-[#52665C] mt-0.5 tabular-nums">
                    {driver.position.lat.toFixed(4)}, {driver.position.lng.toFixed(4)} · Updated{' '}
                    {driver.lastUpdated}
                  </p>
                </div>
                <StatusText status={mapStatusLabel(driver.status)} />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#52665C] tabular-nums">
                  <span>
                    Stops: {driver.stopsDone} / {driver.stopsTotal}
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#F3EFE6] overflow-hidden">
                  <div
                    className="h-full bg-[#1F8A4C] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#F3EFE6] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#0369A1] font-mono tabular-nums">
                  <Thermometer className="w-3.5 h-3.5" aria-hidden="true" />
                  Box {driver.vanTemp}
                </span>

                {driver.status === 'Preparing' ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      markRouteStarted(driver.routeCode);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1F8A4C] text-white font-medium hover:bg-[#176D3B] cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dispatch Van</span>
                  </button>
                ) : (
                  <span className="text-[#52665C] tabular-nums">
                    {driver.status === 'On Route'
                      ? `ETA ${driver.etaMinutes} min to next stop`
                      : 'Shift complete'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
