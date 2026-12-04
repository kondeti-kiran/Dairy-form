import { useState } from 'react';
import { Navigation, Radio, RefreshCw } from 'lucide-react';
import {
  CREAMERY_HUB,
  type DeliveryPersonLocation,
  type GeoPoint,
  useDeliveryTracking,
} from '../../context/DeliveryTrackingContext';

interface LiveFleetMapProps {
  drivers: DeliveryPersonLocation[];
  selectedRouteCode?: string;
  onSelectDriver?: (routeCode: string) => void;
  focusSingleRoute?: boolean;
  heightClass?: string;
  onRefresh?: () => void;
}

const BOUNDS = {
  minLat: 37.738,
  maxLat: 37.786,
  minLng: -122.472,
  maxLng: -122.412,
};

function projectPoint(point: GeoPoint): { x: number; y: number } {
  // Clamp points smoothly into viewport if real device GPS is outside Greenfield sample bounds
  const clampedLng = Math.min(BOUNDS.maxLng, Math.max(BOUNDS.minLng, point.lng));
  const clampedLat = Math.min(BOUNDS.maxLat, Math.max(BOUNDS.minLat, point.lat));
  const x = ((clampedLng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 760 + 40;
  const y = ((BOUNDS.maxLat - clampedLat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 380 + 30;
  return { x, y };
}

export function LiveFleetMap({
  drivers,
  selectedRouteCode,
  onSelectDriver,
  focusSingleRoute = false,
  heightClass = 'h-[360px] sm:h-[420px]',
  onRefresh,
}: LiveFleetMapProps) {
  const { refreshLiveLocations } = useDeliveryTracking();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const hubXY = projectPoint(CREAMERY_HUB);

  const visibleDrivers =
    focusSingleRoute && selectedRouteCode
      ? drivers.filter((d) => d.routeCode === selectedRouteCode)
      : drivers;

  const handleRefresh = () => {
    setIsRefreshing(true);
    if (onRefresh) {
      onRefresh();
    } else {
      refreshLiveLocations(focusSingleRoute ? selectedRouteCode : undefined);
    }
    window.setTimeout(() => setIsRefreshing(false), 450);
  };

  return (
    <div className="bg-white border border-[#E5DFD3] rounded-2xl overflow-hidden">
      <div className="px-4 py-3 bg-[#FAF8F4] border-b border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-[#11382B] font-medium">
          <Radio className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
          <span>
            {focusSingleRoute ? 'Live Order Route Telemetry' : 'Greenfield Live Fleet Map'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[#52665C]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1F8A4C] inline-block" />
            On Route
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7] inline-block" />
            Destination
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#11382B] inline-block" />
            Creamery Hub
          </span>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh live map location"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:border-[#1F8A4C] hover:bg-[#F2F7F4] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#1F8A4C] ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh Map'}</span>
          </button>
        </div>
      </div>

      <div className={`relative w-full bg-[#FAF8F4] ${heightClass}`}>
        <svg
          viewBox="0 0 840 440"
          className="w-full h-full select-none"
          role="img"
          aria-label="Live delivery person location map"
        >
          {/* Subtle Neighborhood Street Grid */}
          <defs>
            <pattern id="milk-grid" width="42" height="42" patternUnits="userSpaceOnUse">
              <path
                d="M 42 0 L 0 0 0 42"
                fill="none"
                stroke="#EAE4D8"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="840" height="440" fill="#FAF8F4" />
          <rect width="840" height="440" fill="url(#milk-grid)" />

          {/* Secondary Neighborhood Roads */}
          <path
            d="M 60 220 Q 340 210 780 190"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 320 30 L 340 410"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 140 80 L 680 370"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Neighborhood Labels */}
          <text x="110" y="96" className="fill-[#788C82] text-[11px] font-medium">
            Elmwood Court
          </text>
          <text x="410" y="64" className="fill-[#788C82] text-[11px] font-medium">
            North Ridge
          </text>
          <text x="640" y="132" className="fill-[#788C82] text-[11px] font-medium">
            Willow Park
          </text>
          <text x="610" y="378" className="fill-[#788C82] text-[11px] font-medium">
            Cedar Lane
          </text>

          {/* Route Polylines & Destinations */}
          {visibleDrivers.map((driver) => {
            const isSelected = driver.routeCode === selectedRouteCode;
            const pathPoints = driver.waypoints
              .map((wp) => {
                const { x, y } = projectPoint(wp);
                return `${x},${y}`;
              })
              .join(' ');
            const destXY = projectPoint(driver.destination);

            return (
              <g key={`route-${driver.routeCode}`}>
                <polyline
                  points={pathPoints}
                  fill="none"
                  stroke={
                    driver.status === 'On Route'
                      ? isSelected
                        ? '#1F8A4C'
                        : '#86C9A1'
                      : '#CBD5E1'
                  }
                  strokeWidth={isSelected ? 4 : 2.5}
                  strokeDasharray={driver.status === 'On Route' ? 'none' : '6 5'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Customer Destination Pin */}
                <circle
                  cx={destXY.x}
                  cy={destXY.y}
                  r={isSelected ? 7 : 5}
                  fill="#0284C7"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                {isSelected && (
                  <g transform={`translate(${destXY.x + 12}, ${destXY.y - 6})`}>
                    <rect
                      x="0"
                      y="-12"
                      width="172"
                      height="24"
                      rx="6"
                      fill="#FFFFFF"
                      stroke="#E5DFD3"
                    />
                    <text
                      x="8"
                      y="3"
                      className="fill-[#11382B] text-[10px] font-medium"
                    >
                      {driver.destinationLabel.slice(0, 26)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Greenfield Creamery Hub */}
          <g transform={`translate(${hubXY.x}, ${hubXY.y})`}>
            <rect
              x="-11"
              y="-11"
              width="22"
              height="22"
              rx="6"
              fill="#11382B"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <text
              x="16"
              y="4"
              className="fill-[#11382B] text-[11px] font-semibold"
            >
              Creamery Cold Hub
            </text>
          </g>

          {/* Moving Delivery Person Markers */}
          {visibleDrivers.map((driver) => {
            const posXY = projectPoint(driver.position);
            const isSelected = driver.routeCode === selectedRouteCode;
            const markerColor =
              driver.status === 'On Route'
                ? '#1F8A4C'
                : driver.status === 'Completed'
                ? '#475569'
                : '#B45309';

            return (
              <g
                key={driver.routeCode}
                transform={`translate(${posXY.x}, ${posXY.y})`}
                onClick={() => onSelectDriver?.(driver.routeCode)}
                className={onSelectDriver ? 'cursor-pointer' : undefined}
              >
                {driver.status === 'On Route' && (
                  <circle
                    cx="0"
                    cy="0"
                    r={isSelected ? 22 : 16}
                    fill="#1F8A4C"
                    opacity="0.16"
                  />
                )}
                <circle
                  cx="0"
                  cy="0"
                  r={isSelected ? 13 : 10}
                  fill={markerColor}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  x="0"
                  y="3.5"
                  textAnchor="middle"
                  className="fill-white text-[9px] font-mono font-semibold"
                >
                  {driver.routeCode.replace('R-', '')}
                </text>

                <g transform="translate(16, -12)">
                  <rect
                    x="0"
                    y="0"
                    width="124"
                    height="26"
                    rx="6"
                    fill={isSelected ? '#11382B' : '#FFFFFF'}
                    stroke={isSelected ? '#11382B' : '#E5DFD3'}
                  />
                  <text
                    x="8"
                    y="16"
                    className={`text-[10px] font-medium ${
                      isSelected ? 'fill-white' : 'fill-[#11382B]'
                    }`}
                  >
                    {driver.driverName} · {driver.status === 'On Route' ? `${driver.etaMinutes}m` : driver.status}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 sm:max-w-sm bg-white/95 backdrop-blur-xs border border-[#E5DFD3] rounded-lg px-3 py-2 text-[11px] text-[#52665C] flex items-center gap-2">
          <Navigation className="w-3.5 h-3.5 text-[#0284C7] shrink-0" aria-hidden="true" />
          <span>
            Interactive neighborhood route canvas (real Browser GPS + live telemetry feed; street
            map tiles optional later).
          </span>
        </div>
      </div>
    </div>
  );
}
