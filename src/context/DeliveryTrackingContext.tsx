import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface DeliveryPersonLocation {
  routeCode: string;
  driverName: string;
  phone: string;
  vanId: string;
  neighborhood: string;
  vanTemp: string;
  status: 'On Route' | 'Preparing' | 'Completed';
  locationSource: 'GPS' | 'Route Feed';
  position: GeoPoint;
  destination: GeoPoint;
  destinationLabel: string;
  waypoints: GeoPoint[];
  waypointIndex: number;
  speedKmh: number;
  etaMinutes: number;
  stopsDone: number;
  stopsTotal: number;
  lastUpdated: string;
  accuracyMeters?: number;
}

export const CREAMERY_HUB: GeoPoint = {
  lat: 37.7525,
  lng: -122.4475,
};

const INITIAL_DRIVERS: DeliveryPersonLocation[] = [
  {
    routeCode: 'R-01',
    driverName: 'S. Patel',
    phone: '+1 (555) 301-4420',
    vanId: 'VAN-01',
    neighborhood: 'Elmwood Court',
    vanTemp: '3.1°C',
    status: 'Completed',
    locationSource: 'Route Feed',
    position: { lat: 37.7685, lng: -122.464 },
    destination: { lat: 37.7685, lng: -122.464 },
    destinationLabel: 'Elmwood Depot Loop',
    waypoints: [
      { lat: 37.7525, lng: -122.4475 },
      { lat: 37.761, lng: -122.456 },
      { lat: 37.7685, lng: -122.464 },
    ],
    waypointIndex: 2,
    speedKmh: 0,
    etaMinutes: 0,
    stopsDone: 28,
    stopsTotal: 28,
    lastUpdated: '06:28 AM',
  },
  {
    routeCode: 'R-02',
    driverName: 'J. Vance',
    phone: '+1 (555) 301-7812',
    vanId: 'VAN-02',
    neighborhood: 'Willow Park',
    vanTemp: '3.3°C',
    status: 'On Route',
    locationSource: 'Route Feed',
    position: { lat: 37.7625, lng: -122.431 },
    destination: { lat: 37.7715, lng: -122.421 },
    destinationLabel: '92 Orchard Lane (Subramanian)',
    waypoints: [
      { lat: 37.7525, lng: -122.4475 },
      { lat: 37.7575, lng: -122.439 },
      { lat: 37.7625, lng: -122.431 },
      { lat: 37.7675, lng: -122.4255 },
      { lat: 37.7715, lng: -122.421 },
    ],
    waypointIndex: 2,
    speedKmh: 28,
    etaMinutes: 7,
    stopsDone: 19,
    stopsTotal: 31,
    lastUpdated: 'Just now',
  },
  {
    routeCode: 'R-03',
    driverName: 'L. Chen',
    phone: '+1 (555) 301-9034',
    vanId: 'VAN-03',
    neighborhood: 'Cedar Lane',
    vanTemp: '3.2°C',
    status: 'Preparing',
    locationSource: 'Route Feed',
    position: { lat: 37.7515, lng: -122.445 },
    destination: { lat: 37.743, lng: -122.424 },
    destinationLabel: '118 Cedar Lane (Bennett)',
    waypoints: [
      { lat: 37.7525, lng: -122.4475 },
      { lat: 37.7485, lng: -122.436 },
      { lat: 37.743, lng: -122.424 },
    ],
    waypointIndex: 0,
    speedKmh: 0,
    etaMinutes: 14,
    stopsDone: 0,
    stopsTotal: 24,
    lastUpdated: '06:30 AM',
  },
  {
    routeCode: 'R-04',
    driverName: 'M. Alvarez',
    phone: '+1 (555) 301-5588',
    vanId: 'VAN-04',
    neighborhood: 'North Ridge',
    vanTemp: '3.2°C',
    status: 'On Route',
    locationSource: 'Route Feed',
    position: { lat: 37.771, lng: -122.4485 },
    destination: { lat: 37.7795, lng: -122.442 },
    destinationLabel: '418 Sycamore Terrace (Deshmukh)',
    waypoints: [
      { lat: 37.7525, lng: -122.4475 },
      { lat: 37.7615, lng: -122.451 },
      { lat: 37.771, lng: -122.4485 },
      { lat: 37.7755, lng: -122.445 },
      { lat: 37.7795, lng: -122.442 },
    ],
    waypointIndex: 2,
    speedKmh: 26,
    etaMinutes: 4,
    stopsDone: 14,
    stopsTotal: 34,
    lastUpdated: 'Just now',
  },
];

interface DeliveryTrackingContextValue {
  drivers: DeliveryPersonLocation[];
  selectedRouteCode: string;
  setSelectedRouteCode: (code: string) => void;
  isLiveUpdating: boolean;
  toggleLiveUpdating: () => void;
  gpsRouteCode: string | null;
  gpsError: string | null;
  startBrowserGps: (routeCode: string) => void;
  stopBrowserGps: () => void;
  advanceDriverStep: (routeCode?: string) => void;
  refreshLiveLocations: (routeCode?: string) => void;
  markRouteStarted: (routeCode: string) => void;
}

const DeliveryTrackingContext = createContext<DeliveryTrackingContextValue | undefined>(undefined);

function formatClockNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function DeliveryTrackingProvider({ children }: { children: React.ReactNode }) {
  const [drivers, setDrivers] = useState<DeliveryPersonLocation[]>(INITIAL_DRIVERS);
  const [selectedRouteCode, setSelectedRouteCode] = useState<string>('R-04');
  const [isLiveUpdating, setIsLiveUpdating] = useState<boolean>(true);
  const [gpsRouteCode, setGpsRouteCode] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const advanceDriverStep = (targetRouteCode?: string) => {
    const nowLabel = formatClockNow();
    setDrivers((prev) =>
      prev.map((driver) => {
        if (targetRouteCode && driver.routeCode !== targetRouteCode) return driver;
        if (driver.status !== 'On Route') return driver;
        if (driver.locationSource === 'GPS' && gpsRouteCode === driver.routeCode) return driver;

        const nextIdx =
          driver.waypointIndex + 1 < driver.waypoints.length ? driver.waypointIndex + 1 : 1;
        const nextPos = driver.waypoints[nextIdx];
        const remainingHops = Math.max(0, driver.waypoints.length - 1 - nextIdx);
        const nextEta = Math.max(1, remainingHops * 3 + 1);

        return {
          ...driver,
          waypointIndex: nextIdx,
          position: nextPos,
          etaMinutes: nextEta,
          speedKmh: 24 + ((nextIdx * 3) % 9),
          lastUpdated: nowLabel,
        };
      })
    );
  };

  useEffect(() => {
    if (!isLiveUpdating) return;
    const timer = window.setInterval(() => {
      advanceDriverStep();
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isLiveUpdating, gpsRouteCode]);

  const stopBrowserGps = () => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setDrivers((prev) =>
      prev.map((d) =>
        d.routeCode === gpsRouteCode ? { ...d, locationSource: 'Route Feed' } : d
      )
    );
    setGpsRouteCode(null);
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const startBrowserGps = (routeCode: string) => {
    setGpsError(null);
    if (!('geolocation' in navigator)) {
      setGpsError('Browser Geolocation API is not supported in this browser.');
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    setGpsRouteCode(routeCode);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed } = pos.coords;
        setGpsError(null);
        setDrivers((prev) =>
          prev.map((d) =>
            d.routeCode === routeCode
              ? {
                  ...d,
                  status: 'On Route',
                  locationSource: 'GPS',
                  position: { lat: latitude, lng: longitude },
                  accuracyMeters: Math.round(accuracy),
                  speedKmh: speed ? Math.round(speed * 3.6) : 22,
                  lastUpdated: formatClockNow(),
                }
              : d
          )
        );
      },
      (err) => {
        setGpsRouteCode(null);
        setGpsError(
          err.code === 1
            ? 'GPS permission denied. Using simulated route coordinates instead.'
            : 'Unable to acquire device GPS fix. Using route feed coordinates.'
        );
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  };

  const refreshLiveLocations = (targetRouteCode?: string) => {
    const nowLabel = formatClockNow();
    const activeGpsRoute = gpsRouteCode;
    if (
      activeGpsRoute &&
      (!targetRouteCode || activeGpsRoute === targetRouteCode) &&
      'geolocation' in navigator
    ) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude, accuracy, speed } = pos.coords;
          setDrivers((prev) =>
            prev.map((d) =>
              d.routeCode === activeGpsRoute
                ? {
                    ...d,
                    position: { lat: latitude, lng: longitude },
                    accuracyMeters: Math.round(accuracy),
                    speedKmh: speed ? Math.round(speed * 3.6) : d.speedKmh,
                    lastUpdated: formatClockNow(),
                  }
                : d
            )
          );
        },
        () => {
          // Keep current coordinates and update timestamp if GPS poll fails transiently.
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 6000 }
      );
    }

    setDrivers((prev) =>
      prev.map((driver) => {
        if (targetRouteCode && driver.routeCode !== targetRouteCode) return driver;
        if (driver.status !== 'On Route') {
          return { ...driver, lastUpdated: nowLabel };
        }
        if (driver.locationSource === 'GPS' && gpsRouteCode === driver.routeCode) {
          return { ...driver, lastUpdated: nowLabel };
        }

        const nextIdx =
          driver.waypointIndex + 1 < driver.waypoints.length ? driver.waypointIndex + 1 : 1;
        const nextPos = driver.waypoints[nextIdx];
        const remainingHops = Math.max(0, driver.waypoints.length - 1 - nextIdx);
        const nextEta = Math.max(1, remainingHops * 3 + 1);

        return {
          ...driver,
          waypointIndex: nextIdx,
          position: nextPos,
          etaMinutes: nextEta,
          speedKmh: 24 + ((nextIdx * 3) % 9),
          lastUpdated: nowLabel,
        };
      })
    );
  };

  const markRouteStarted = (routeCode: string) => {
    const nowLabel = formatClockNow();
    setDrivers((prev) =>
      prev.map((d) =>
        d.routeCode === routeCode
          ? {
              ...d,
              status: 'On Route',
              speedKmh: 26,
              lastUpdated: nowLabel,
            }
          : d
      )
    );
  };

  return (
    <DeliveryTrackingContext.Provider
      value={{
        drivers,
        selectedRouteCode,
        setSelectedRouteCode,
        isLiveUpdating,
        toggleLiveUpdating: () => setIsLiveUpdating((prev) => !prev),
        gpsRouteCode,
        gpsError,
        startBrowserGps,
        stopBrowserGps,
        advanceDriverStep,
        refreshLiveLocations,
        markRouteStarted,
      }}
    >
      {children}
    </DeliveryTrackingContext.Provider>
  );
}

export function useDeliveryTracking() {
  const ctx = useContext(DeliveryTrackingContext);
  if (!ctx) {
    throw new Error('useDeliveryTracking must be used within DeliveryTrackingProvider');
  }
  return ctx;
}
