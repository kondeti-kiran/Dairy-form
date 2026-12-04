import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AdminUpiConfig,
  CartItem,
  DeliveryCadence,
  ManagedOrder,
  OrderLineItem,
  OrderStatus,
  PaymentApp,
  PaymentMethod,
  PaymentStatus,
} from '../types/dairy';
import type { DeliveryPeriod } from './CartContext';

const STORAGE_KEY = 'milkteam_orders_v1';
const UPI_CONFIG_STORAGE_KEY = 'milkteam_admin_upi_v1';

const DEFAULT_ADMIN_UPI: AdminUpiConfig = {
  upiId: 'milkteam.dairy@okicici',
  merchantName: 'Milk Team Creamery',
};

const INITIAL_MANAGED_ORDERS: ManagedOrder[] = [
  {
    id: 'ORD-8427',
    customerName: 'Ananya Deshmukh',
    phone: '+1 (555) 234-8910',
    address: '418 Sycamore Terrace, Apt 2B',
    zone: 'North Ridge · R-04',
    gateInstructions: 'Place inside insulated milk box on left porch step.',
    date: 'Tomorrow · Dec 4',
    deliveryPeriod: 'Evening',
    deliverySlot: '05:30 PM – 06:30 PM',
    cadence: 'One-Time',
    items: [
      { name: 'Farmstead Whole Milk', quantity: 1, volume: '1000 ml Glass', price: 3.95 },
      { name: 'Rich Farm Buffalo Milk', quantity: 1, volume: '750 ml Glass', price: 4.65 },
    ],
    itemsSummary: '1× Farmstead Whole Milk, 1× Rich Farm Buffalo Milk',
    totalBottles: 2,
    amount: 8.6,
    bottlesReturned: 0,
    status: 'Pending Approval',
    submittedAt: 'Just now',
    adminNote: 'Awaiting admin review and route confirmation.',
    paymentMethod: 'Online',
    paymentApp: 'Google Pay',
    paymentStatus: 'Awaiting Verification',
    paymentReference: 'UTR43219804',
  },
  {
    id: 'ORD-8421',
    customerName: 'Ananya Deshmukh',
    phone: '+1 (555) 234-8910',
    address: '418 Sycamore Terrace, Apt 2B',
    zone: 'North Ridge · R-04',
    gateInstructions: 'Insulated milk box on left porch step. Quiet drop.',
    date: 'Today · Dec 3',
    deliveryPeriod: 'Morning',
    deliverySlot: '05:30 AM – 06:30 AM',
    cadence: 'Daily',
    items: [
      { name: 'Organic A2 Gir Cow Milk', quantity: 2, volume: '1000 ml', price: 9.7 },
      { name: 'Cultured Churn Buttermilk', quantity: 1, volume: '500 ml', price: 3.2 },
    ],
    itemsSummary: '2× Organic A2 Cow, 1× Buttermilk',
    totalBottles: 3,
    amount: 12.9,
    bottlesReturned: 2,
    status: 'Out for Delivery',
    submittedAt: '04:10 AM',
    adminNote: 'Approved for R-04 morning dispatch.',
    paymentMethod: 'Online',
    paymentApp: 'PhonePe',
    paymentStatus: 'Paid',
    paymentReference: 'UTR43190021',
  },
  {
    id: 'ORD-8422',
    customerName: 'Daniel Mercer',
    phone: '+1 (555) 348-1129',
    address: '204 Pinecrest Avenue',
    zone: 'North Ridge · R-04',
    items: [{ name: 'Farmstead Whole Milk', quantity: 2, volume: '1000 ml', price: 7.9 }],
    itemsSummary: '2× Farmstead Whole Milk',
    totalBottles: 2,
    amount: 7.9,
    bottlesReturned: 2,
    date: 'Today · Dec 3',
    deliveryPeriod: 'Morning',
    deliverySlot: '05:30 AM – 06:30 AM',
    cadence: 'Daily',
    status: 'Delivered',
    submittedAt: '03:50 AM',
    paymentMethod: 'Offline',
    paymentApp: 'Cash on Delivery',
    paymentStatus: 'Paid',
  },
  {
    id: 'ORD-8423',
    customerName: 'Priya Subramanian',
    phone: '+1 (555) 490-7741',
    address: '92 Orchard Lane',
    zone: 'Willow Park · R-02',
    items: [
      { name: 'Rich Farm Buffalo Milk', quantity: 1, volume: '750 ml', price: 4.65 },
      { name: 'Cold-Pressed Oat & Almond', quantity: 1, volume: '946 ml', price: 4.25 },
    ],
    itemsSummary: '1× Buffalo Milk, 1× Oat & Almond',
    totalBottles: 2,
    amount: 8.9,
    bottlesReturned: 1,
    date: 'Today · Dec 3',
    deliveryPeriod: 'Morning',
    deliverySlot: '06:00 AM – 07:00 AM',
    cadence: 'Alternate Days',
    status: 'Scheduled',
    submittedAt: 'Yesterday',
    adminNote: 'Approved for Willow Park route R-02.',
    paymentMethod: 'Offline',
    paymentApp: 'Cash on Delivery',
    paymentStatus: 'Pay on Delivery',
  },
  {
    id: 'ORD-8424',
    customerName: 'Hannah Gallagher',
    phone: '+1 (555) 712-3084',
    address: '118 Elmwood Court',
    zone: 'Elmwood Court · R-01',
    items: [{ name: 'Balanced 2% Toned Milk', quantity: 3, volume: '1000 ml', price: 10.95 }],
    itemsSummary: '3× Balanced 2% Toned Milk',
    totalBottles: 3,
    amount: 10.95,
    bottlesReturned: 3,
    date: 'Today · Dec 3',
    deliveryPeriod: 'Morning',
    deliverySlot: '05:45 AM – 06:45 AM',
    cadence: 'Daily',
    status: 'Delivered',
    submittedAt: 'Yesterday',
    paymentMethod: 'Online',
    paymentApp: 'Admin QR',
    paymentStatus: 'Paid',
  },
  {
    id: 'ORD-8425',
    customerName: 'Rohan Kulkarni',
    phone: '+1 (555) 615-2204',
    address: '511 Birchwood Crescent',
    zone: 'North Ridge · R-04',
    items: [
      { name: 'Organic A2 Gir Cow Milk', quantity: 1, volume: '1000 ml', price: 4.85 },
      { name: 'Morning Light Skim Milk', quantity: 1, volume: '1000 ml', price: 3.45 },
    ],
    itemsSummary: '1× Organic A2 Cow, 1× Skim Milk',
    totalBottles: 2,
    amount: 8.3,
    bottlesReturned: 1,
    date: 'Today · Dec 3',
    deliveryPeriod: 'Morning',
    deliverySlot: '06:15 AM – 07:15 AM',
    cadence: 'One-Time',
    status: 'Scheduled',
    submittedAt: 'Yesterday',
    adminNote: 'Approved for North Ridge morning run.',
    paymentMethod: 'Offline',
    paymentApp: 'Cash on Delivery',
    paymentStatus: 'Pay on Delivery',
  },
  {
    id: 'ORD-8426',
    customerName: 'Claire Bennett',
    phone: '+1 (555) 892-4501',
    address: '305 Cedar Lane',
    zone: 'Cedar Lane · R-03',
    items: [{ name: 'Farmstead Whole Milk', quantity: 2, volume: '1000 ml', price: 7.9 }],
    itemsSummary: '2× Farmstead Whole Milk',
    totalBottles: 2,
    amount: 7.9,
    bottlesReturned: 0,
    date: 'Today · Dec 3',
    deliveryPeriod: 'Morning',
    deliverySlot: '06:00 AM – 07:00 AM',
    cadence: 'Daily',
    status: 'Paused',
    submittedAt: 'Nov 29',
  },
  {
    id: 'ORD-8390',
    customerName: 'Ananya Deshmukh',
    phone: '+1 (555) 234-8910',
    address: '418 Sycamore Terrace, Apt 2B',
    zone: 'North Ridge · R-04',
    items: [{ name: 'Organic A2 Gir Cow Milk', quantity: 2, volume: '1000 ml', price: 9.7 }],
    itemsSummary: '2× Organic A2 Gir Cow Milk',
    totalBottles: 2,
    amount: 9.7,
    bottlesReturned: 2,
    date: 'Yesterday · Dec 2',
    deliveryPeriod: 'Morning',
    deliverySlot: '05:42 AM',
    cadence: 'Daily',
    status: 'Delivered',
    submittedAt: 'Dec 1',
    paymentMethod: 'Online',
    paymentApp: 'Google Pay',
    paymentStatus: 'Paid',
  },
  {
    id: 'ORD-8312',
    customerName: 'Ananya Deshmukh',
    phone: '+1 (555) 234-8910',
    address: '418 Sycamore Terrace, Apt 2B',
    zone: 'North Ridge · R-04',
    items: [{ name: 'Rich Farm Buffalo Milk', quantity: 1, volume: '750 ml', price: 4.65 }],
    itemsSummary: '1× Rich Farm Buffalo Milk',
    totalBottles: 1,
    amount: 4.65,
    bottlesReturned: 0,
    date: 'Nov 28',
    deliveryPeriod: 'Morning',
    deliverySlot: '06:00 AM – 07:00 AM',
    cadence: 'One-Time',
    status: 'Cancelled',
    submittedAt: 'Nov 27',
    adminNote: 'Cancelled per route capacity review.',
    paymentMethod: 'Offline',
    paymentApp: 'Cash on Delivery',
    paymentStatus: 'Pay on Delivery',
  },
];

export interface NewCustomerOrderInput {
  customerName: string;
  phone: string;
  address: string;
  zone: string;
  gateInstructions?: string;
  date: string;
  deliveryPeriod: DeliveryPeriod;
  deliverySlot: string;
  cadence: DeliveryCadence;
  cartItems: CartItem[];
}

export interface UpdateOrderPaymentInput {
  paymentMethod: PaymentMethod;
  paymentApp: PaymentApp;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
}

interface OrdersContextValue {
  orders: ManagedOrder[];
  pendingApprovalCount: number;
  adminUpiConfig: AdminUpiConfig;
  updateAdminUpiConfig: (config: AdminUpiConfig) => void;
  placeCustomerOrder: (input: NewCustomerOrderInput) => ManagedOrder;
  updateOrderPayment: (orderId: string, payment: UpdateOrderPaymentInput) => void;
  markPaymentVerified: (orderId: string) => void;
  approveOrder: (orderId: string) => void;
  cancelOrder: (orderId: string, reason?: string) => void;
  advanceOrderStatus: (orderId: string) => void;
  syncOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const OrdersContext = createContext<OrdersContextValue | undefined>(undefined);

function formatOrderDateLabel(isoOrLabel: string): string {
  const parsed = new Date(`${isoOrLabel}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoOrLabel;
  return parsed.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function loadStoredOrders(): ManagedOrder[] {
  if (typeof window === 'undefined') return INITIAL_MANAGED_ORDERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_MANAGED_ORDERS;
    const parsed = JSON.parse(raw) as ManagedOrder[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MANAGED_ORDERS;
  } catch {
    return INITIAL_MANAGED_ORDERS;
  }
}

function loadStoredUpiConfig(): AdminUpiConfig {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_UPI;
  try {
    const raw = window.localStorage.getItem(UPI_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_ADMIN_UPI;
    const parsed = JSON.parse(raw) as AdminUpiConfig;
    return parsed?.upiId && parsed?.merchantName ? parsed : DEFAULT_ADMIN_UPI;
  } catch {
    return DEFAULT_ADMIN_UPI;
  }
}

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<ManagedOrder[]>(loadStoredOrders);
  const [adminUpiConfig, setAdminUpiConfig] = useState<AdminUpiConfig>(loadStoredUpiConfig);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(UPI_CONFIG_STORAGE_KEY, JSON.stringify(adminUpiConfig));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }, [adminUpiConfig]);

  const pendingApprovalCount = useMemo(
    () => orders.filter((o) => o.status === 'Pending Approval').length,
    [orders]
  );

  const updateAdminUpiConfig = (config: AdminUpiConfig) => {
    setAdminUpiConfig({
      upiId: config.upiId.trim() || DEFAULT_ADMIN_UPI.upiId,
      merchantName: config.merchantName.trim() || DEFAULT_ADMIN_UPI.merchantName,
    });
  };

  const placeCustomerOrder = (input: NewCustomerOrderInput): ManagedOrder => {
    const getUnitPrice = (price: number, subscriptionPrice: number) =>
      input.cadence === 'One-Time' ? price : subscriptionPrice;

    const lineItems: OrderLineItem[] = input.cartItems.map(({ product, quantity }) => {
      const unit = getUnitPrice(product.price, product.subscriptionPrice);
      return {
        name: product.name,
        quantity,
        volume: product.volume,
        price: Number((unit * quantity).toFixed(2)),
      };
    });
    const totalBottles = input.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const amount = Number(
      lineItems.reduce((sum, item) => sum + item.price, 0).toFixed(2)
    );
    const itemsSummary = input.cartItems
      .map((item) => `${item.quantity}× ${item.product.name}`)
      .join(', ');

    const maxNumericId = orders.reduce((max, o) => {
      const match = /^ORD-(\d+)$/.exec(o.id);
      if (!match) return max;
      const num = Number.parseInt(match[1], 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 8499);
    const nextOrderId = `ORD-${Math.max(8500, maxNumericId + 1)}`;

    const newOrder: ManagedOrder = {
      id: nextOrderId,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      address: input.address.trim(),
      zone: input.zone.trim(),
      gateInstructions: input.gateInstructions?.trim() || undefined,
      date: formatOrderDateLabel(input.date),
      deliveryPeriod: input.deliveryPeriod,
      deliverySlot: input.deliverySlot,
      cadence: input.cadence,
      items: lineItems,
      itemsSummary,
      totalBottles,
      amount,
      bottlesReturned: 0,
      status: 'Pending Approval',
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      adminNote: 'Submitted by customer · Awaiting admin approval.',
      paymentStatus: 'Pending Selection',
    };

    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderPayment = (orderId: string, payment: UpdateOrderPaymentInput) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              paymentMethod: payment.paymentMethod,
              paymentApp: payment.paymentApp,
              paymentStatus: payment.paymentStatus,
              paymentReference: payment.paymentReference?.trim() || undefined,
            }
          : order
      )
    );
  };

  const markPaymentVerified = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              paymentStatus: 'Paid',
            }
          : order
      )
    );
  };

  const approveOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: 'Scheduled' as OrderStatus,
              adminNote: 'Approved by admin · Scheduled for dispatch.',
              paymentStatus:
                order.paymentMethod === 'Online' && order.paymentStatus === 'Awaiting Verification'
                  ? 'Paid'
                  : order.paymentStatus,
            }
          : order
      )
    );
  };

  const cancelOrder = (orderId: string, reason?: string) => {
    const cleanReason = reason?.trim();
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: 'Cancelled' as OrderStatus,
              adminNote: cleanReason
                ? `Cancelled by admin: ${cleanReason}`
                : 'Cancelled by admin.',
            }
          : order
      )
    );
  };

  const advanceOrderStatus = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        if (order.status === 'Scheduled') {
          return {
            ...order,
            status: 'Out for Delivery',
            adminNote: 'Dispatched with route driver.',
          };
        }
        if (order.status === 'Out for Delivery') {
          return {
            ...order,
            status: 'Delivered',
            adminNote: 'Delivered to customer doorstep.',
            paymentStatus:
              order.paymentMethod === 'Offline' ? 'Paid' : order.paymentStatus,
          };
        }
        return order;
      })
    );
  };

  const syncOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const noteByStatus: Partial<Record<OrderStatus, string>> = {
          Scheduled: 'Assigned to route stop queue.',
          'Out for Delivery': 'Driver started delivery to customer doorstep.',
          Delivered: 'Delivered to customer doorstep.',
        };
        return {
          ...order,
          status,
          adminNote: noteByStatus[status] ?? order.adminNote,
          paymentStatus:
            status === 'Delivered' && order.paymentMethod === 'Offline'
              ? 'Paid'
              : order.paymentStatus,
        };
      })
    );
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        pendingApprovalCount,
        adminUpiConfig,
        updateAdminUpiConfig,
        placeCustomerOrder,
        updateOrderPayment,
        markPaymentVerified,
        approveOrder,
        cancelOrder,
        advanceOrderStatus,
        syncOrderStatus,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) {
    throw new Error('useOrders must be used within an OrdersProvider');
  }
  return ctx;
}
