import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ShieldCheck, Truck, Milk } from 'lucide-react';
import { useDeliveryTracking } from '../../context/DeliveryTrackingContext';
import { useOrders } from '../../context/OrdersContext';

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  to: string;
  category: 'delivery' | 'quality' | 'order';
}

export function NotificationMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { drivers } = useDeliveryTracking();
  const { orders, pendingApprovalCount } = useOrders();
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const routeR04 = drivers.find((d) => d.routeCode === 'R-04');
  const latestOrder = orders[0];

  const notifications: NotificationItem[] = [
    ...(pendingApprovalCount > 0
      ? [
          {
            id: `notif-pending-${pendingApprovalCount}-${latestOrder?.id ?? 'none'}`,
            title: `${pendingApprovalCount} ${
              pendingApprovalCount === 1 ? 'order' : 'orders'
            } awaiting admin approval`,
            detail: latestOrder
              ? `${latestOrder.id} (${latestOrder.customerName} · ${latestOrder.deliveryPeriod}) ready for Approve or Cancel.`
              : 'Review submitted orders in the Admin Orders queue.',
            time: latestOrder?.submittedAt ?? 'Now',
            to: '/admin/orders',
            category: 'order' as const,
          },
        ]
      : []),
    {
      id: 'notif-delivery-r04',
      title:
        routeR04 && routeR04.etaMinutes <= 5
          ? `Driver ${routeR04.driverName} is ${routeR04.etaMinutes} min away`
          : `Route R-04 active in ${routeR04?.neighborhood ?? 'North Ridge'}`,
      detail: `Last ping ${routeR04?.lastUpdated ?? 'Just now'} · ${
        routeR04?.destinationLabel ?? '418 Sycamore Terrace'
      }`,
      time: routeR04?.lastUpdated ?? 'Live',
      to: '/customer/orders',
      category: 'delivery',
    },
    {
      id: 'notif-quality-b0412a',
      title: 'Morning Batch B-0412A Lab Approved',
      detail: 'Farmstead Whole Milk passed 6-point assay (3.84% fat · 3.2°C).',
      time: '03:45 AM',
      to: '/quality',
      category: 'quality',
    },
    {
      id: 'notif-cutoff',
      title: 'Morning & Evening Delivery Windows Open',
      detail: 'Schedule your glass bottle basket and submit for confirmation.',
      time: 'Today',
      to: '/products',
      category: 'order',
    },
  ];

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const markRead = (id: string) => {
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const markAllRead = () => {
    setReadIds(notifications.map((n) => n.id));
  };

  const renderIcon = (category: NotificationItem['category']) => {
    if (category === 'delivery') {
      return <Truck className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />;
    }
    if (category === 'quality') {
      return <ShieldCheck className="w-4 h-4 text-[#1F8A4C] shrink-0 mt-0.5" aria-hidden="true" />;
    }
    return <Milk className="w-4 h-4 text-[#11382B] shrink-0 mt-0.5" aria-hidden="true" />;
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 cursor-pointer ${
          open ? 'text-[#11382B] border-b-2 border-[#1F8A4C]' : 'text-[#4A5E54] hover:text-[#11382B]'
        }`}
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        <span>Notifications</span>
        {unreadCount > 0 && (
          <span className="text-xs font-mono font-semibold text-[#1F8A4C] tabular-nums">
            ({unreadCount})
          </span>
        )}
      </button>

      {open && (
        <div
          className="md:absolute md:left-0 mt-3 w-full md:w-88 bg-white border border-[#E5DFD3] rounded-xl shadow-xl overflow-hidden z-50"
          role="menu"
          aria-label="Milk Team notifications"
        >
          <div className="px-4 py-3 bg-[#FAF8F4] border-b border-[#E5DFD3] flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#11382B]">
              Notifications ({unreadCount} unread)
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1F8A4C] hover:text-[#176D3B] cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="divide-y divide-[#F3EFE6] max-h-80 overflow-y-auto">
            {notifications.map((item) => {
              const isRead = readIds.includes(item.id);
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  role="menuitem"
                  onClick={() => {
                    markRead(item.id);
                    setOpen(false);
                    onNavigate?.();
                  }}
                  className={`block px-4 py-3 transition-colors hover:bg-[#FAF8F4] ${
                    isRead ? 'opacity-70' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {renderIcon(item.category)}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#11382B] truncate">
                          {item.title}
                        </p>
                        <span className="text-[11px] text-[#52665C] font-mono tabular-nums shrink-0">
                          {item.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#4A5E54] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
