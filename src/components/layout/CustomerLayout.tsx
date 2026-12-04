import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { CheckCircle2, DoorOpen, Menu, RotateCcw, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getAuthSession } from '../../utils/authSession';
import { CartDrawer } from '../ui/CartDrawer';
import { ToastBanner } from '../ui/ToastBanner';

const CUSTOMER_NAV = [
  { to: '/customer', label: 'Storefront', end: true },
  { to: '/customer/orders', label: 'Order History' },
  { to: '/customer/addresses', label: 'Addresses' },
  { to: '/customer/profile', label: 'Profile' },
];

const INSTRUCTIONS_DISMISSED_KEY = 'milkteam_customer_instructions_dismissed';

const CUSTOMER_MORNING_INSTRUCTIONS = [
  'Rinse empty glass bottles with clean water and return them tomorrow morning to the delivery person during your route window.',
  'Please stay available near your door or keep your outer gate unlatched during delivery hours (05:30 AM – 08:30 AM).',
  'Place yesterday’s empty bottles visibly inside your insulated porch box or beside your main doorstep for quick swap.',
  'Keep bottle caps loose or separate and avoid returning cracked or chipped glass bottles in the crate.',
  'Keep your registered phone nearby so the delivery driver can call you if your gate is locked.',
];

export function CustomerLayout() {
  const { totalItems, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navState = (location.state as { justLoggedIn?: boolean } | null) ?? null;

  const [showInstructions, setShowInstructions] = useState<boolean>(() => {
    if (navState?.justLoggedIn) return true;
    if (typeof window === 'undefined') return true;
    try {
      return window.sessionStorage.getItem(INSTRUCTIONS_DISMISSED_KEY) !== '1';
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
  const customerSession = session?.role === 'customer' ? session : null;

  const dismissInstructions = () => {
    setShowInstructions(false);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(INSTRUCTIONS_DISMISSED_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#102A20]">
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/"
              className="font-display text-xl font-semibold text-[#11382B] whitespace-nowrap shrink-0"
            >
              Milk Team
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-6" aria-label="Customer portal navigation">
            {CUSTOMER_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                    isActive
                      ? 'text-[#11382B] border-b-2 border-[#1F8A4C]'
                      : 'text-[#52665C] hover:text-[#11382B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              className="hidden lg:inline-flex text-xs font-medium text-[#52665C] hover:text-[#11382B] whitespace-nowrap mr-1"
            >
              Public Site
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">Basket ({totalItems})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden w-10 h-10 rounded-lg border border-[#E5DFD3] flex items-center justify-center text-[#11382B] cursor-pointer"
              aria-label="Toggle customer menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#E5DFD3] bg-white px-4 py-3 space-y-1">
            {CUSTOMER_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-[#FAF8F4] text-[#11382B]' : 'text-[#4A5E54]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-[#F3EFE6] flex items-center justify-between px-3 py-1.5 text-xs text-[#52665C]">
              <Link to="/" onClick={() => setMobileOpen(false)}>
                Public Site
              </Link>
              <Link to="/admin" onClick={() => setMobileOpen(false)}>
                Admin Shell
              </Link>
              <Link to="/delivery" onClick={() => setMobileOpen(false)}>
                Delivery Portal
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {showInstructions && (
          <section
            className="bg-white border border-[#C7E0D0] rounded-2xl p-5 sm:p-6 shadow-xs"
            aria-labelledby="morning-return-instructions-title"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#F3EFE6]">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F2F7F4] border border-[#C7E0D0] flex items-center justify-center text-[#1F8A4C] shrink-0">
                  <RotateCcw className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1F8A4C]">
                    {customerSession
                      ? `Welcome, ${customerSession.name} · Tomorrow Morning Delivery Checklist`
                      : 'Customer Morning Bottle Return & Doorstep Guide'}
                  </p>
                  <h2
                    id="morning-return-instructions-title"
                    className="mt-0.5 text-lg font-semibold text-[#11382B] font-sans"
                  >
                    Return Empty Bottles Tomorrow Morning & Stay Available Near Door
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
              {CUSTOMER_MORNING_INSTRUCTIONS.map((point, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-3"
                >
                  {index === 1 ? (
                    <DoorOpen className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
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
                Need to add gate codes or change your porch box location?
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/customer/addresses"
                  className="font-medium text-[#1F8A4C] hover:text-[#176D3B] underline"
                >
                  Update Doorstep Instructions
                </Link>
                <Link
                  to="/customer/orders"
                  className="font-medium text-[#11382B] hover:text-[#1F8A4C] underline"
                >
                  Track Live Delivery
                </Link>
              </div>
            </div>
          </section>
        )}

        <Outlet />
      </main>

      <CartDrawer />
      <ToastBanner />
    </div>
  );
}
