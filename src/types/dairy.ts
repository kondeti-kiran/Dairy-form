export type ProductCategory =
  | 'All'
  | 'Whole & A2'
  | 'Buffalo & Cream'
  | 'Low-Fat & Skim'
  | 'Plant-Based'
  | 'Cultured';

export interface MilkProduct {
  id: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  volume: string;
  fatPercent: string;
  proteinPerServing: string;
  farmOrigin: string;
  pasteurization: string;
  price: number;
  subscriptionPrice: number;
  inStock: boolean;
  stockBottles: number;
  batchCode: string;
  chilledAt: string;
  description: string;
  image?: string;
  bottleTint?: 'cream' | 'sky' | 'green' | 'amber';
  featured?: boolean;
  isCompanyProduct?: boolean;
}

export interface QualityBatch {
  batchId: string;
  productName: string;
  farmSource: string;
  collectedAt: string;
  fatPercent: number;
  snfPercent: number;
  tempCelsius: number;
  somaticCellCount: string;
  antibioticScreen: 'Negative' | 'Pending';
  verdict: 'Approved' | 'Hold';
}

export interface InventoryItem {
  id: string;
  sku: string;
  productName: string;
  category: string;
  unitVolume: string;
  coldRoomZone: string;
  currentStock: number;
  parLevel: number;
  tempCelsius: number;
  expiresInHours: number;
  status: 'Optimal' | 'Low Stock' | 'Restock Due';
}

export type OrderStatus =
  | 'Pending Approval'
  | 'Scheduled'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Paused'
  | 'Cancelled';

export type DeliveryCadence = 'Daily' | 'Alternate Days' | 'One-Time';

export interface OrderLineItem {
  name: string;
  quantity: number;
  volume: string;
  price: number;
}

export type PaymentMethod = 'Online' | 'Offline';

export type PaymentApp =
  | 'Admin QR'
  | 'PhonePe'
  | 'Google Pay'
  | 'Other UPI'
  | 'Cash on Delivery';

export type PaymentStatus =
  | 'Pending Selection'
  | 'Awaiting Verification'
  | 'Pay on Delivery'
  | 'Paid';

export interface AdminUpiConfig {
  upiId: string;
  merchantName: string;
}

export interface ManagedOrder {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  zone: string;
  gateInstructions?: string;
  date: string;
  deliveryPeriod: 'Morning' | 'Evening';
  deliverySlot: string;
  cadence: DeliveryCadence;
  items: OrderLineItem[];
  itemsSummary: string;
  totalBottles: number;
  amount: number;
  bottlesReturned: number;
  status: OrderStatus;
  submittedAt: string;
  adminNote?: string;
  paymentMethod?: PaymentMethod;
  paymentApp?: PaymentApp;
  paymentStatus?: PaymentStatus;
  paymentReference?: string;
}

export interface AdminOrder {
  id: string;
  customerName: string;
  zone: string;
  itemsSummary: string;
  totalBottles: number;
  amount: number;
  deliveryWindow: string;
  cadence: DeliveryCadence;
  status: OrderStatus;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  zone: string;
  planType: string;
  bottlesHeld: number;
  monthlySpend: number;
  status: 'Active' | 'Paused';
}

export interface CustomerOrder {
  id: string;
  date: string;
  deliverySlot: string;
  items: OrderLineItem[];
  total: number;
  bottlesReturned: number;
  status: OrderStatus;
}

export interface CustomerAddress {
  id: string;
  label: string;
  recipient: string;
  street: string;
  neighborhood: string;
  cityPostal: string;
  gateInstructions: string;
  isDefault: boolean;
}

export interface DeliveryStop {
  id: string;
  orderId: string;
  sequence: number;
  customerName: string;
  phone: string;
  address: string;
  neighborhood: string;
  gateNote: string;
  itemsSummary: string;
  bottlesToDeliver: number;
  bottlesToCollect: number;
  window: string;
  status: 'Pending' | 'En Route' | 'Delivered' | 'Issue Reported';
}

export interface DeliveryShiftHistory {
  shiftId: string;
  date: string;
  routeCode: string;
  stopsCompleted: number;
  totalStops: number;
  bottlesDelivered: number;
  emptyBottlesCollected: number;
  onTimeRate: string;
}

export interface CartItem {
  product: MilkProduct;
  quantity: number;
}
