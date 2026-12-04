import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  History,
  LayoutGrid,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getAuthSession } from '../../utils/authSession';
import { ToastBanner } from '../ui/ToastBanner';

const DELIVERY_NAV = [
  { to: '/delivery', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/delivery/orders', label: 'Assigned Orders', icon: ClipboardList },
  { to: '/delivery/history', label: 'Delivery History', icon: History },
];

const DELIVERY_INSTRUCTIONS_DISMISSED_KEY = 'milkteam_delivery_instructions_dismissed';

const DELIVERY_CONDUCT_INSTRUCTIONS = [
  'Wear your clean Milk Team uniform and visible driver ID badge daily on every morning and evening route.',
  'Never behave harshly, argue, or raise your voice with any customer — always respond politely and calmly.',
  'Greet households courteously during handoffs, verify bottle counts patiently, and escalate any dispute to Dispatch Admin instead of arguing.',
  'Call the customer politely or ring doorbells gently if a gate is locked, respecting early-morning and evening quiet hours.',
  'Handle chilled crates and return glass bottles carefully, and place milk neatly inside the customer’s doorstep box.',
];

export function DeliveryLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navState = (location.state as { justLoggedIn?: boolean } | null) ?? null;

  const [showInstructions, setShowInstructions] = useState<boolean>(() => {
    if (navState?.justLoggedIn) return true;
    if (typeof window === 'undefined') return true;
    try {
      return window.sessionStorage.getItem(DELIVERY_INSTRUCTIONS_DISMISSED_KEY) !== '1';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (navState?.justLoggedIn) {
      setShowInstructions(true);
    }
  }, [navState?.justLoggedIn]);

  const session = getAuthSession();
  const deliverySession = session?.role === 'delivery' ? session : null;

  const dismissInstructions = () => {
    setShowInstructions(false);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(DELIVERY_INSTRUCTIONS_DISMISSED_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#102A20]">
      <header className="sticky top-0 z-40 bg-[#11382B] text-white border-b border-[#1E5341]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <Link
            to="/"
            className="font-display text-xl font-semibold text-white whitespace-nowrap shrink-0"
          >
            Milk Team
          </Link>

          <nav className="hidden md:flex items-center gap-6" aria-label="Delivery portal navigation">
            {DELIVERY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                    isActive
                      ? 'text-white border-b-2 border-[#6EE7B7]'
                      : 'text-[#C6DDD1] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/login"
              className="hidden sm:inline-flex text-xs font-medium text-[#C6DDD1] hover:text-white whitespace-nowrap"
            >
              Switch Portal
            </Link>

            <div className="flex items-center gap-2.5 pl-3 border-l border-white/15">
              <div className="w-8 h-8 rounded-full bg-[#1F8A4C] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {(deliverySession?.name || 'M. Alvarez')
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase() ?? '')
                  .join('') || 'MA'}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-semibold text-white whitespace-nowrap">
                  {deliverySession?.name || 'M. Alvarez'}
                </p>
                <p className="text-[11px] text-[#C6DDD1] whitespace-nowrap">Route R-04</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden w-11 h-11 rounded-lg border border-white/20 flex items-center justify-center text-white cursor-pointer"
              aria-label="Toggle delivery menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-[#0E2F24] border-t border-white/15 px-4 py-3 space-y-1">
            {DELIVERY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-[#1F8A4C] text-white' : 'text-[#D1E3DA]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <div className="pt-2 border-t border-white/15 flex items-center justify-between px-3 py-2 text-xs text-[#C6DDD1]">
              <Link to="/" onClick={() => setMobileOpen(false)}>
                Public Site
              </Link>
              <Link to="/customer" onClick={() => setMobileOpen(false)}>
                Customer Store
              </Link>
              <Link to="/admin" onClick={() => setMobileOpen(false)}>
                Admin Shell
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {showInstructions && (
          <section
            className="bg-white border border-[#C7E0D0] rounded-2xl p-5 sm:p-6 shadow-xs"
            aria-labelledby="delivery-conduct-instructions-title"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#F3EFE6]">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F2F7F4] border border-[#C7E0D0] flex items-center justify-center text-[#1F8A4C] shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1F8A4C]">
                    {deliverySession
                      ? `Welcome, ${deliverySession.name} · Daily Shift & Conduct Checklist`
                      : 'Delivery Partner Daily Uniform & Customer Conduct Guide'}
                  </p>
                  <h2
                    id="delivery-conduct-instructions-title"
                    className="mt-0.5 text-lg font-semibold text-[#11382B] font-sans"
                  >
                    Wear Your Uniform Daily & Always Be Courteous With Customers
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={dismissInstructions}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] text-xs font-medium text-[#11382B] hover:bg-[#EFEAE0] cursor-pointer self-start shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Got it</span>
              </button>
            </div>

            <ul className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[#4A5E54]">
              {DELIVERY_CONDUCT_INSTRUCTIONS.map((point, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-3"
                >
                  {index === 1 ? (
                    <HeartHandshake
                      className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle2
                      className="w-4 h-4 text-[#1F8A4C] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <span className="leading-relaxed text-[#11382B]">{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 pt-3 border-t border-[#F3EFE6] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#52665C]">
                Need help resolving a customer doorstep issue? Contact Dispatch instead of arguing.
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/delivery/orders"
                  className="font-medium text-[#1F8A4C] hover:text-[#176D3B] underline"
                >
                  View Assigned Stops
                </Link>
                <Link
                  to="/delivery/history"
                  className="font-medium text-[#11382B] hover:text-[#1F8A4C] underline"
                >
                  Review Shift History
                </Link>
              </div>
            </div>
          </section>
        )}

        <Outlet />
      </main>

      <ToastBanner />
    </div>
  );
}
