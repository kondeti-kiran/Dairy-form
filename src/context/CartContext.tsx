import React, { createContext, useContext, useMemo, useState } from 'react';
import type { CartItem, DeliveryCadence, MilkProduct } from '../types/dairy';
import { MILK_PRODUCTS } from '../data/mockDairyData';
import { useProducts } from './ProductsContext';

export type DeliveryPeriod = 'Morning' | 'Evening';

export const DELIVERY_SLOTS_BY_PERIOD: Record<DeliveryPeriod, readonly string[]> = {
  Morning: ['05:30 AM – 06:30 AM', '06:30 AM – 07:30 AM', '07:30 AM – 08:30 AM'],
  Evening: ['04:30 PM – 05:30 PM', '05:30 PM – 06:30 PM', '06:30 PM – 07:30 PM'],
};

function getLocalDateIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: MilkProduct, quantity?: number) => void;
  updateQuantity: (productId: string, delta: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  deliveryDate: string;
  setDeliveryDate: (date: string) => void;
  deliveryPeriod: DeliveryPeriod;
  setDeliveryPeriod: (period: DeliveryPeriod) => void;
  deliverySlot: string;
  setDeliverySlot: (slot: string) => void;
  cadence: DeliveryCadence;
  setCadence: (cadence: DeliveryCadence) => void;
  lastActionNote: string | null;
  showActionNote: (message: string) => void;
  dismissActionNote: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { products } = useProducts();
  const [rawItems, setItems] = useState<CartItem[]>([
    { product: MILK_PRODUCTS[1], quantity: 2 },
    { product: MILK_PRODUCTS[6], quantity: 1 },
  ]);

  const items = useMemo(
    () =>
      rawItems.map((entry) => ({
        ...entry,
        product: products.find((p) => p.id === entry.product.id) ?? entry.product,
      })),
    [rawItems, products]
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState<string>(() => getLocalDateIso(1));
  const [deliveryPeriod, setDeliveryPeriodState] = useState<DeliveryPeriod>('Morning');
  const [deliverySlot, setDeliverySlot] = useState<string>(DELIVERY_SLOTS_BY_PERIOD.Morning[0]);
  const [cadence, setCadence] = useState<DeliveryCadence>('One-Time');
  const [lastActionNote, setLastActionNote] = useState<string | null>(null);

  const showActionNote = (msg: string) => {
    setLastActionNote(msg);
  };

  const setDeliveryPeriod = (period: DeliveryPeriod) => {
    setDeliveryPeriodState(period);
    if (!DELIVERY_SLOTS_BY_PERIOD[period].includes(deliverySlot)) {
      setDeliverySlot(DELIVERY_SLOTS_BY_PERIOD[period][0]);
    }
  };

  const addItem = (product: MilkProduct, quantity = 1) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    if (!product.inStock) {
      showActionNote(`${product.name} is scheduled for tomorrow's 5:00 AM batch.`);
      return;
    }
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + safeQty } : i
        );
      }
      return [...prev, { product, quantity: safeQty }];
    });
    showActionNote(
      `Added ${safeQty} × ${product.name} to basket. Open basket to complete delivery details.`
    );
  };

  const updateQuantity = (productId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => {
    const unitPrice = cadence === 'One-Time' ? item.product.price : item.product.subscriptionPrice;
    return sum + unitPrice * item.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
        deliveryDate,
        setDeliveryDate,
        deliveryPeriod,
        setDeliveryPeriod,
        deliverySlot,
        setDeliverySlot,
        cadence,
        setCadence,
        lastActionNote,
        showActionNote,
        dismissActionNote: () => setLastActionNote(null),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
