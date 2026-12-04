import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { CartDrawer } from '../ui/CartDrawer';
import { NotificationMenu } from '../ui/NotificationMenu';
import { ToastBanner } from '../ui/ToastBanner';

const NAV_LINKS = [
  { to: '/products', label: 'Products' },
  { to: '/quality', label: 'Quality' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/customer', label: 'Customer Store' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#102A20]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="font-display text-xl font-semibold tracking-tight text-[#11382B] whitespace-nowrap shrink-0"
          >
            Milk Team
          </Link>

          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <div key={link.to} className="flex items-center gap-6">
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
                      isActive
                        ? 'text-[#11382B] border-b-2 border-[#1F8A4C]'
                        : 'text-[#4A5E54] hover:text-[#11382B]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
                {link.to === '/quality' && <NotificationMenu />}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden w-11 h-11 rounded-lg border border-[#E5DFD3] flex items-center justify-center text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#E5DFD3] bg-white px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <div key={link.to} className="space-y-1">
                <NavLink
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-[#FAF8F4] text-[#11382B]'
                        : 'text-[#4A5E54] hover:bg-[#FAF8F4] hover:text-[#11382B]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
                {link.to === '/quality' && (
                  <div className="px-3 py-2">
                    <NotificationMenu onNavigate={() => setMobileOpen(false)} />
                  </div>
                )}
              </div>
            ))}
            <div className="pt-2 border-t border-[#F3EFE6] flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium text-center"
              >
                Login / Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#FAF8F4] border-t border-[#E5DFD3] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#E5DFD3]">
            <div>
              <Link to="/" className="font-display text-lg font-semibold text-[#11382B]">
                Milk Team
              </Link>
              <p className="mt-2.5 text-sm text-[#4A5E54] leading-relaxed">
                Fresh Milk. Trusted Quality. Delivered Daily. Farm-direct glass bottles chilled at
                3.2°C from pasture to doorstep before sunrise.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#11382B] font-sans tracking-wide">
                Dairy & Quality
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#4A5E54]">
                <li>
                  <Link to="/products" className="hover:text-[#11382B] transition-colors">
                    Milk Products
                  </Link>
                </li>
                <li>
                  <Link to="/quality" className="hover:text-[#11382B] transition-colors">
                    Milk Quality & Lab
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-[#11382B] transition-colors">
                    About Us & Farms
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#11382B] transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#11382B] font-sans tracking-wide">
                Platform Portals
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#4A5E54]">
                <li>
                  <Link to="/customer" className="hover:text-[#11382B] transition-colors">
                    Customer Storefront
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#11382B] transition-colors">
                    Admin Operations Shell
                  </Link>
                </li>
                <li>
                  <Link to="/delivery" className="hover:text-[#11382B] transition-colors">
                    Delivery Route Portal
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[#11382B] transition-colors">
                    Login / Get Started
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#11382B] font-sans tracking-wide">
                Morning Cold Hub
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#4A5E54]">
                <li>740 Creamery Way, Greenfield</li>
                <li className="tabular-nums">Daily Drops: 05:30 AM – 07:30 AM</li>
                <li className="tabular-nums">+1 (555) 412-8900</li>
                <li>care@milkteam.example</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#52665C]">
            <p>© 2026 Milk Team Dairy Operations. Phase 1 Frontend Foundation.</p>
            <p className="tabular-nums">Cold-Chain Standard: 2.0°C – 4.0°C · Returnable Glass</p>
          </div>
        </div>
      </footer>

      <CartDrawer />
      <ToastBanner />
    </div>
  );
}
