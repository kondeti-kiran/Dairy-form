import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Milk,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { ToastBanner } from '../ui/ToastBanner';
import { useOrders } from '../../context/OrdersContext';
import { clearAuthSession, deriveInitials, getAuthSession } from '../../utils/authSession';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/products', label: 'Products', icon: Milk },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/delivery', label: 'Delivery', icon: Truck },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { pendingApprovalCount } = useOrders();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const session = getAuthSession();
  const adminSession = session?.role === 'admin' ? session : null;
  const adminDisplayName = adminSession?.name || 'K. Sharma';
  const adminDisplaySubtitle = adminSession?.email || 'Plant Manager';
  const adminInitials = deriveInitials(adminSession?.name || adminSession?.email || 'K. Sharma');

  const handleSignOut = () => {
    clearAuthSession();
    setMobileOpen(false);
    navigate('/login', { state: { signedOut: true, signedOutRole: 'admin' } });
  };

  const activeNav =
    ADMIN_NAV.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) ?? ADMIN_NAV[0];

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex flex-col h-full bg-[#FAF8F4] border-r border-[#E5DFD3]">
      <div className="h-16 px-4 border-b border-[#E5DFD3] flex items-center justify-between gap-2">
        <Link
          to="/"
          className="font-display text-lg font-semibold text-[#11382B] whitespace-nowrap overflow-hidden"
        >
          {collapsed && !isMobile ? 'MT' : 'Milk Team'}
        </Link>

        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="w-8 h-8 rounded-lg border border-[#E5DFD3] bg-white flex items-center justify-center text-[#52665C] hover:text-[#11382B] cursor-pointer shrink-0"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="w-9 h-9 rounded-lg border border-[#E5DFD3] bg-white flex items-center justify-center text-[#11382B] cursor-pointer"
            aria-label="Close admin navigation"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Admin navigation">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const label =
            item.to === '/admin/orders' && pendingApprovalCount > 0
              ? `${item.label} (${pendingApprovalCount})`
              : item.label;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => isMobile && setMobileOpen(false)}
              title={collapsed && !isMobile ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#11382B] text-white'
                    : 'text-[#4A5E54] hover:bg-[#EFEAE0] hover:text-[#11382B]'
                } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
              }
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              {(!collapsed || isMobile) && <span className="tabular-nums">{label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E5DFD3] space-y-1 text-xs">
        {(!collapsed || isMobile) && (
          <p className="px-3 py-1 text-[11px] font-medium text-[#52665C]">Switch Portal</p>
        )}
        <Link
          to="/customer"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#4A5E54] hover:bg-[#EFEAE0] hover:text-[#11382B] whitespace-nowrap ${
            collapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
          title="Customer Storefront"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>Customer Store</span>}
        </Link>
        <Link
          to="/delivery"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#4A5E54] hover:bg-[#EFEAE0] hover:text-[#11382B] whitespace-nowrap ${
            collapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
          title="Delivery Portal"
        >
          <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>Delivery Portal</span>}
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#B91C1C] hover:bg-[#FEF7F5] font-medium whitespace-nowrap cursor-pointer ${
            collapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
          title="Sign Out"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FFFFFF] text-[#102A20]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#0A221A]/40"
          onClick={() => setMobileOpen(false)}
        >
          <aside className="w-64 h-full" onClick={(e) => e.stopPropagation()}>
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E5DFD3] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-10 h-10 rounded-lg border border-[#E5DFD3] flex items-center justify-center text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer shrink-0"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#52665C] hidden sm:inline whitespace-nowrap">Admin Shell</span>
              <span className="text-[#94A39B] hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#11382B] truncate">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link
              to="/"
              className="hidden sm:inline-flex text-xs font-medium text-[#52665C] hover:text-[#11382B] whitespace-nowrap"
            >
              Public Site
            </Link>

            <Link
              to="/admin/settings"
              className="flex items-center gap-2.5 pl-3 border-l border-[#E5DFD3] hover:opacity-85 transition-opacity"
              aria-label="Admin profile and settings"
            >
              <div className="w-8 h-8 rounded-full bg-[#11382B] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {adminInitials}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-semibold text-[#11382B] whitespace-nowrap">
                  {adminDisplayName}
                </p>
                <p className="text-[11px] text-[#52665C] whitespace-nowrap max-w-[140px] truncate">
                  {adminDisplaySubtitle}
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5DFD3] bg-[#FAF8F4] text-xs font-medium text-[#11382B] hover:border-[#B91C1C] hover:bg-[#FEF7F5] hover:text-[#B91C1C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <ToastBanner />
    </div>
  );
}
