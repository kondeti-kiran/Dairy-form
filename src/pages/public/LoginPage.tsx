import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, ShoppingBag, Truck } from 'lucide-react';
import { saveAuthSession, type AuthRole } from '../../utils/authSession';

type PortalRole = AuthRole;

const ROLE_CONFIG: Record<
  PortalRole,
  { label: string; route: string; summary: string; placeholderEmail: string }
> = {
  customer: {
    label: 'Customer',
    route: '/customer',
    summary: 'Browse fresh milk, manage morning deliveries, and return glass bottles.',
    placeholderEmail: 'ananya.d@example.com',
  },
  admin: {
    label: 'Admin',
    route: '/admin',
    summary: 'Oversee cold-vault inventory, daily lab quality, orders, and dispatch routes.',
    placeholderEmail: 'ops.lead@milkteam.example',
  },
  delivery: {
    label: 'Delivery Driver',
    route: '/delivery',
    summary: 'View morning route stops, gate notes, and mark bottle deliveries complete.',
    placeholderEmail: 'driver.r04@milkteam.example',
  },
};

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const navState = (location.state as { signedOut?: boolean; signedOutRole?: AuthRole } | null) ?? null;

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<PortalRole>(navState?.signedOutRole ?? 'customer');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [signedOutNotice, setSignedOutNotice] = useState(Boolean(navState?.signedOut));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim() || (mode === 'register' && !fullName.trim())) {
      setError('Please enter the required fields to preview the selected portal.');
      return;
    }
    setError(null);
    setSignedOutNotice(false);
    saveAuthSession({
      role,
      email: email.trim(),
      name: fullName.trim() || (role === 'admin' ? 'K. Sharma' : email.trim().split('@')[0]),
      signedInAt: new Date().toISOString(),
    });
    if (typeof window !== 'undefined') {
      try {
        if (role === 'customer') {
          window.sessionStorage.removeItem('milkteam_customer_instructions_dismissed');
        } else if (role === 'delivery') {
          window.sessionStorage.removeItem('milkteam_delivery_instructions_dismissed');
        }
      } catch {
        // Ignore storage errors
      }
    }
    navigate(ROLE_CONFIG[role].route, {
      state: role === 'customer' || role === 'delivery' ? { justLoggedIn: true } : undefined,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Auth Placeholder Card */}
        <div className="lg:col-span-6 bg-white border border-[#E5DFD3] rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#F3EFE6]">
            <div>
              <p className="text-xs font-medium text-[#1F8A4C]">Phase 1 Access Shell</p>
              <h1 className="mt-1 text-2xl font-semibold text-[#11382B]">
                {mode === 'login' ? 'Sign in to Milk Team' : 'Create a Milk Team account'}
              </h1>
            </div>

            <div className="inline-flex p-1 bg-[#FAF8F4] rounded-lg border border-[#E5DFD3]">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  mode === 'login' ? 'bg-white text-[#11382B] shadow-xs' : 'text-[#52665C]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  mode === 'register' ? 'bg-white text-[#11382B] shadow-xs' : 'text-[#52665C]'
                }`}
              >
                Get Started
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {signedOutNotice && (
              <div
                className="p-3 rounded-lg bg-[#F2F7F4] border border-[#C7E0D0] text-xs text-[#11382B] flex items-center gap-2"
                role="status"
              >
                <CheckCircle2 className="w-4 h-4 text-[#1F8A4C] shrink-0" aria-hidden="true" />
                <span>You have signed out of the Admin portal. Sign in again anytime.</span>
              </div>
            )}

            <div>
              <span className="block text-xs font-medium text-[#11382B] mb-2">
                Select Portal Role
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['customer', 'admin', 'delivery'] as PortalRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      role === r
                        ? 'bg-[#11382B] text-white border-[#11382B]'
                        : 'bg-[#FAF8F4] text-[#4A5E54] border-[#E5DFD3] hover:text-[#11382B]'
                    }`}
                  >
                    {ROLE_CONFIG[r].label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-[#52665C]">{ROLE_CONFIG[role].summary}</p>
            </div>

            {error && (
              <div
                className="p-3 rounded-lg bg-[#FEF7F5] border border-[#F3D2CA] text-xs text-[#B91C1C]"
                role="alert"
              >
                {error}
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-[#11382B]">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ananya Deshmukh"
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#11382B]">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ROLE_CONFIG[role].placeholderEmail}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-[#11382B]">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter placeholder password"
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors cursor-pointer"
            >
              {mode === 'login'
                ? `Continue to ${ROLE_CONFIG[role].label} Portal`
                : `Create Account & Enter ${ROLE_CONFIG[role].label} Portal`}
            </button>

            <p className="text-[11px] text-[#52665C] text-center">
              Authentication and user accounts are scheduled for a later phase. This form previews
              the role routing flow.
            </p>
          </form>
        </div>

        {/* Right Quick Shell Launcher */}
        <div className="lg:col-span-6 space-y-4">
          <div className="pb-2">
            <h2 className="text-xl font-semibold text-[#11382B]">Direct Portal Shell Preview</h2>
            <p className="mt-1 text-sm text-[#4A5E54]">
              Jump directly into any of the three Phase 1 portal shells without signing in.
            </p>
          </div>

          <Link
            to="/customer"
            className="block bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5 hover:border-[#1F8A4C] transition-colors group"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E5DFD3] flex items-center justify-center text-[#1F8A4C] shrink-0">
                  <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#11382B] font-sans">
                    Customer Portal Shell
                  </h3>
                  <p className="mt-1 text-xs text-[#4A5E54]">
                    Storefront, milk search, category filters, basket drawer, order history, saved
                    addresses, and household profile.
                  </p>
                </div>
              </div>
              <ArrowRight
                className="w-4 h-4 text-[#52665C] group-hover:text-[#1F8A4C] shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>
          </Link>

          <Link
            to="/admin"
            className="block bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5 hover:border-[#1F8A4C] transition-colors group"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E5DFD3] flex items-center justify-center text-[#11382B] shrink-0">
                  <Shield className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#11382B] font-sans">
                    Admin Operations Shell
                  </h3>
                  <p className="mt-1 text-xs text-[#4A5E54]">
                    Dashboard KPIs, collapsible sidebar, cold-vault inventory, products, orders,
                    customers, delivery dispatch, reports, and settings.
                  </p>
                </div>
              </div>
              <ArrowRight
                className="w-4 h-4 text-[#52665C] group-hover:text-[#11382B] shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>
          </Link>

          <Link
            to="/delivery"
            className="block bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5 hover:border-[#1F8A4C] transition-colors group"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E5DFD3] flex items-center justify-center text-[#0284C7] shrink-0">
                  <Truck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#11382B] font-sans">
                    Delivery Route Portal Shell
                  </h3>
                  <p className="mt-1 text-xs text-[#4A5E54]">
                    Morning route dashboard, assigned stops, interactive status toggles, gate
                    instructions, and completed shift history.
                  </p>
                </div>
              </div>
              <ArrowRight
                className="w-4 h-4 text-[#52665C] group-hover:text-[#0284C7] shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
