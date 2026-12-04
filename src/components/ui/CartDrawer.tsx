import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Moon,
  Plus,
  QrCode,
  ShoppingBag,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  DELIVERY_SLOTS_BY_PERIOD,
  type DeliveryPeriod,
  useCart,
} from '../../context/CartContext';
import { useOrders } from '../../context/OrdersContext';
import { loadStoredAddresses } from '../../utils/addressesStorage';
import type {
  CustomerAddress,
  DeliveryCadence,
  ManagedOrder,
  PaymentApp,
  PaymentMethod,
} from '../../types/dairy';
import { AdminUpiQrScanner } from './AdminUpiQrScanner';
import { MediaFrame } from './MediaFrame';
import { StatusText } from './StatusText';

type DrawerStep = 'basket' | 'details' | 'confirmed';

const ZONE_OPTIONS = [
  'North Ridge · R-04',
  'Willow Park · R-02',
  'Elmwood Court · R-01',
  'Cedar Lane · R-03',
];

const CADENCE_OPTIONS: DeliveryCadence[] = ['One-Time', 'Daily', 'Alternate Days'];

function addDaysIso(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatReadableDate(iso: string): string {
  const parsed = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    totalItems,
    deliveryDate,
    setDeliveryDate,
    deliveryPeriod,
    setDeliveryPeriod,
    deliverySlot,
    setDeliverySlot,
    cadence,
    setCadence,
    showActionNote,
  } = useCart();
  const { adminUpiConfig, placeCustomerOrder, updateOrderPayment } = useOrders();

  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>(loadStoredAddresses);
  const defaultAddr = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];

  const [step, setStep] = useState<DrawerStep>('basket');
  const [customerName, setCustomerName] = useState(defaultAddr?.recipient ?? 'Ananya Deshmukh');
  const [phone, setPhone] = useState('+1 (555) 234-8910');
  const [address, setAddress] = useState(
    defaultAddr ? `${defaultAddr.street}, ${defaultAddr.cityPostal}` : ''
  );
  const [zone, setZone] = useState('North Ridge · R-04');
  const [gateInstructions, setGateInstructions] = useState(defaultAddr?.gateInstructions ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ManagedOrder | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Online');
  const [selectedUpiApp, setSelectedUpiApp] = useState<PaymentApp>('PhonePe');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentConfirmedMsg, setPaymentConfirmedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isDrawerOpen) {
      setSavedAddresses(loadStoredAddresses());
    } else {
      setStep('basket');
      setFormError(null);
      setConfirmedOrder(null);
      setPaymentMethod('Online');
      setSelectedUpiApp('PhonePe');
      setPaymentReference('');
      setPaymentConfirmedMsg(null);
    }
  }, [isDrawerOpen]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const minDate = addDaysIso(1);
  const maxDate = addDaysIso(30);
  const quickDates = [
    { label: 'Tomorrow', iso: addDaysIso(1) },
    { label: formatReadableDate(addDaysIso(2)), iso: addDaysIso(2) },
    { label: formatReadableDate(addDaysIso(3)), iso: addDaysIso(3) },
  ];

  const periodSlots = DELIVERY_SLOTS_BY_PERIOD[deliveryPeriod];

  const applySavedAddress = (addrId: string) => {
    const match = savedAddresses.find((a) => a.id === addrId);
    if (!match) return;
    setCustomerName(match.recipient);
    setAddress(`${match.street}, ${match.cityPostal}`);
    const matchingZone =
      ZONE_OPTIONS.find((z) => z.toLowerCase().includes(match.neighborhood.toLowerCase())) ??
      ZONE_OPTIONS[0];
    setZone(matchingZone);
    setGateInstructions(match.gateInstructions);
    setFormError(null);
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please enter your name, mobile number, and delivery address before confirming.');
      return;
    }

    const created = placeCustomerOrder({
      customerName,
      phone,
      address,
      zone,
      gateInstructions,
      date: deliveryDate,
      deliveryPeriod,
      deliverySlot,
      cadence,
      cartItems: items,
    });

    clearCart();
    setConfirmedOrder(created);
    setStep('confirmed');
    setFormError(null);
    showActionNote(
      `Order ${created.id} submitted (${created.deliveryPeriod} · ${created.deliverySlot}) and sent for admin approval.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0A221A]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Milk delivery basket"
      onClick={closeDrawer}
    >
      <aside
        className="w-full max-w-md bg-white h-full border-l border-[#E5DFD3] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E5DFD3] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === 'details' ? (
              <button
                type="button"
                onClick={() => {
                  setStep('basket');
                  setFormError(null);
                }}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52665C] hover:bg-[#FAF8F4] hover:text-[#11382B] cursor-pointer"
                aria-label="Back to milk basket"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <ShoppingBag className="w-5 h-5 text-[#11382B]" aria-hidden="true" />
            )}
            <h2 className="text-base font-semibold text-[#11382B] font-sans">
              {step === 'basket' && `Milk Basket (${totalItems})`}
              {step === 'details' && 'Customer & Delivery Details'}
              {step === 'confirmed' && 'Order Confirmation'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#52665C] hover:bg-[#FAF8F4] hover:text-[#11382B] cursor-pointer"
            aria-label="Close basket"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'confirmed' && confirmedOrder ? (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#11382B]">
                    {confirmedOrder.id}
                  </span>
                  <StatusText status={confirmedOrder.status} />
                </div>
                <div className="flex items-start gap-2.5 pt-1">
                  <CheckCircle2
                    className="w-4 h-4 text-[#1F8A4C] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#11382B]">
                      Order submitted for admin approval
                    </p>
                    <p className="mt-1 text-xs text-[#52665C] leading-relaxed">
                      Once the dairy operations admin approves your order, it moves to Scheduled for
                      route dispatch.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-xs border border-[#E5DFD3] rounded-xl p-4">
                <div className="flex justify-between gap-2 pb-2 border-b border-[#F3EFE6]">
                  <span className="text-[#52665C]">Customer</span>
                  <span className="font-medium text-[#11382B] text-right">
                    {confirmedOrder.customerName} · {confirmedOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-2 pb-2 border-b border-[#F3EFE6]">
                  <span className="text-[#52665C]">Address</span>
                  <span className="font-medium text-[#11382B] text-right max-w-[65%]">
                    {confirmedOrder.address}
                  </span>
                </div>
                <div className="flex justify-between gap-2 pb-2 border-b border-[#F3EFE6]">
                  <span className="text-[#52665C]">Schedule</span>
                  <span className="font-medium text-[#11382B] text-right tabular-nums">
                    {confirmedOrder.date} · {confirmedOrder.deliveryPeriod} ({confirmedOrder.deliverySlot})
                  </span>
                </div>
                <div className="flex justify-between gap-2 pb-2 border-b border-[#F3EFE6]">
                  <span className="text-[#52665C]">Items</span>
                  <span className="font-medium text-[#11382B] text-right max-w-[65%]">
                    {confirmedOrder.itemsSummary}
                  </span>
                </div>
                <div className="flex justify-between gap-2 pt-1">
                  <span className="font-semibold text-[#11382B]">Order Total</span>
                  <span className="font-mono font-semibold text-[#11382B] tabular-nums">
                    ${confirmedOrder.amount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Post-Confirmation Payment Options: Online (Admin Scanner + PhonePe / Google Pay) vs Offline */}
              <div className="space-y-3 pt-1">
                <div>
                  <h3 className="text-xs font-semibold text-[#11382B] font-sans">
                    Choose Payment Method
                  </h3>
                  <p className="text-[11px] text-[#52665C]">
                    Pay online now via Admin QR / UPI or pay offline when milk is delivered.
                  </p>
                </div>

                <div
                  className="grid grid-cols-2 gap-2"
                  role="radiogroup"
                  aria-label="Payment method"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentMethod === 'Online'}
                    onClick={() => {
                      setPaymentMethod('Online');
                      setPaymentConfirmedMsg(null);
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      paymentMethod === 'Online'
                        ? 'bg-[#11382B] text-white border-[#11382B]'
                        : 'bg-[#FAF8F4] text-[#11382B] border-[#E5DFD3] hover:border-[#1F8A4C]'
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Online Payment</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentMethod === 'Offline'}
                    onClick={() => {
                      setPaymentMethod('Offline');
                      setPaymentConfirmedMsg(null);
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      paymentMethod === 'Offline'
                        ? 'bg-[#11382B] text-white border-[#11382B]'
                        : 'bg-[#FAF8F4] text-[#11382B] border-[#E5DFD3] hover:border-[#1F8A4C]'
                    }`}
                  >
                    <Banknote className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Offline Delivery</span>
                  </button>
                </div>

                {paymentMethod === 'Online' ? (
                  <div className="space-y-3">
                    <AdminUpiQrScanner
                      upiId={adminUpiConfig.upiId}
                      merchantName={adminUpiConfig.merchantName}
                      amount={confirmedOrder.amount}
                      orderId={confirmedOrder.id}
                      selectedApp={selectedUpiApp}
                      onSelectApp={(app) => {
                        setSelectedUpiApp(app);
                        setPaymentConfirmedMsg(null);
                      }}
                    />

                    <div>
                      <label
                        htmlFor="upi-utr-ref"
                        className="block text-[11px] font-medium text-[#11382B]"
                      >
                        UPI Reference / UTR Number (Optional)
                      </label>
                      <input
                        id="upi-utr-ref"
                        type="text"
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder={`e.g. UTR4321... (${selectedUpiApp})`}
                        className="mt-1 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-mono text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        updateOrderPayment(confirmedOrder.id, {
                          paymentMethod: 'Online',
                          paymentApp: selectedUpiApp,
                          paymentStatus: 'Awaiting Verification',
                          paymentReference,
                        });
                        const note = `Online payment recorded via ${selectedUpiApp}${
                          paymentReference.trim() ? ` (Ref: ${paymentReference.trim()})` : ''
                        }.`;
                        setPaymentConfirmedMsg(note);
                        showActionNote(`${confirmedOrder.id}: ${note}`);
                      }}
                      className="w-full py-2.5 px-4 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] transition-colors cursor-pointer"
                    >
                      Submit Online Payment ({selectedUpiApp})
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#E5DFD3] bg-[#FAF8F4] p-4 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <Banknote
                        className="w-4 h-4 text-[#1F8A4C] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#11382B]">
                          Offline Payment · Cash or Doorstep Scan on Delivery
                        </p>
                        <p className="mt-1 text-[11px] text-[#52665C] leading-relaxed">
                          Pay{' '}
                          <span className="font-mono font-semibold text-[#11382B]">
                            ${confirmedOrder.amount.toFixed(2)}
                          </span>{' '}
                          directly to the Milk Team delivery person when your chilled bottles arrive.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        updateOrderPayment(confirmedOrder.id, {
                          paymentMethod: 'Offline',
                          paymentApp: 'Cash on Delivery',
                          paymentStatus: 'Pay on Delivery',
                        });
                        const note = 'Offline payment (Cash on Delivery) saved for this order.';
                        setPaymentConfirmedMsg(note);
                        showActionNote(`${confirmedOrder.id}: ${note}`);
                      }}
                      className="w-full py-2.5 px-4 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] transition-colors cursor-pointer"
                    >
                      Confirm Offline Payment
                    </button>
                  </div>
                )}

                {paymentConfirmedMsg && (
                  <div
                    className="p-3 rounded-lg bg-[#F2F7F4] border border-[#BBF7D0] text-xs text-[#176D3B] flex items-center gap-2"
                    role="status"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{paymentConfirmedMsg}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 bg-[#FAF8F4] border-t border-[#E5DFD3] space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/customer/orders');
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors cursor-pointer"
              >
                View My Orders & Status
              </button>
              <button
                type="button"
                onClick={closeDrawer}
                className="w-full py-2.5 px-4 rounded-lg border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          </>
        ) : step === 'details' ? (
          <form onSubmit={handleConfirmOrder} className="flex-1 flex flex-col min-h-0" noValidate>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#11382B] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                  <span>Quick-fill Saved Address</span>
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {savedAddresses.map((saved) => (
                    <button
                      key={saved.id}
                      type="button"
                      onClick={() => applySavedAddress(saved.id)}
                      className="px-3 py-2 rounded-lg border border-[#E5DFD3] bg-[#FAF8F4] text-left hover:border-[#1F8A4C] cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#11382B]">{saved.label}</p>
                      <p className="text-[11px] text-[#52665C] truncate">{saved.street}</p>
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <div
                  className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
                  role="alert"
                >
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="flex items-center gap-1.5 text-xs font-medium text-[#11382B]"
                >
                  <User className="w-3.5 h-3.5 text-[#52665C]" aria-hidden="true" />
                  <span>Customer Full Name *</span>
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter recipient name"
                  className="mt-1.5 w-full px-3.5 py-2 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-medium text-[#11382B]"
                >
                  Mobile Number *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="mt-1.5 w-full px-3.5 py-2 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-[#11382B]"
                >
                  Delivery Address *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Apt, Street, City & Postal Code"
                  className="mt-1.5 w-full px-3.5 py-2 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-zone"
                  className="block text-xs font-medium text-[#11382B]"
                >
                  Neighborhood & Route Zone
                </label>
                <select
                  id="checkout-zone"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                >
                  {ZONE_OPTIONS.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-gate"
                  className="block text-xs font-medium text-[#11382B]"
                >
                  Doorstep / Gate Instructions (Optional)
                </label>
                <input
                  id="checkout-gate"
                  type="text"
                  value={gateInstructions}
                  onChange={(e) => setGateInstructions(e.target.value)}
                  placeholder="Insulated milk box, gate code, quiet drop..."
                  className="mt-1.5 w-full px-3.5 py-2 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-1 text-xs text-[#52665C]">
                <p className="font-semibold text-[#11382B]">Order Review</p>
                <p className="tabular-nums">
                  {totalItems} bottles · {formatReadableDate(deliveryDate)} · {deliveryPeriod} (
                  {deliverySlot})
                </p>
                <p>Frequency: {cadence} · Submitted orders require admin approval</p>
              </div>
            </div>

            <div className="p-6 bg-[#FAF8F4] border-t border-[#E5DFD3] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#11382B]">Total Amount</span>
                <span className="text-lg font-semibold text-[#11382B] tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors cursor-pointer"
              >
                Confirm & Submit Order
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="w-8 h-8 text-[#94A39B] mx-auto" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-[#11382B]">Your milk basket is empty</p>
                  <p className="mt-1 text-xs text-[#52665C]">
                    Add chilled glass bottles from the storefront to select your delivery date,
                    shift, time window, and doorstep details.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {items.map(({ product, quantity }) => {
                      const unitPrice =
                        cadence === 'One-Time' ? product.price : product.subscriptionPrice;
                      return (
                        <div
                          key={product.id}
                          className="flex gap-4 pb-4 border-b border-[#F3EFE6] last:border-b-0"
                        >
                          <div className="w-20 h-20 rounded-lg overflow-hidden border border-[#E5DFD3] shrink-0">
                            <MediaFrame
                              src={product.image}
                              alt={product.name}
                              tint={product.bottleTint}
                              aspectClass="w-full h-full"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#11382B] font-sans truncate">
                                {product.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => removeItem(product.id)}
                                className="text-[#788C82] hover:text-[#B91C1C] p-1 cursor-pointer"
                                aria-label={`Remove ${product.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-xs text-[#52665C] mt-0.5 tabular-nums">
                              {product.volume} · ${unitPrice.toFixed(2)} each
                            </p>
                            <div className="mt-3 flex items-center justify-between">
                              <div className="inline-flex items-center border border-[#E5DFD3] rounded-lg bg-[#FAF8F4]">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(product.id, -1)}
                                  className="w-8 h-8 flex items-center justify-center text-[#11382B] hover:bg-[#EFEAE0] rounded-l-lg cursor-pointer"
                                  aria-label={`Decrease quantity of ${product.name}`}
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-8 text-center text-xs font-medium text-[#11382B] tabular-nums">
                                  {quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(product.id, 1)}
                                  className="w-8 h-8 flex items-center justify-center text-[#11382B] hover:bg-[#EFEAE0] rounded-r-lg cursor-pointer"
                                  aria-label={`Increase quantity of ${product.name}`}
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <span className="text-sm font-semibold text-[#11382B] tabular-nums">
                                ${(unitPrice * quantity).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Delivery Date, Morning/Evening Shift, Timing & Cadence */}
                  <div className="pt-4 border-t border-[#E5DFD3] space-y-4">
                    <div>
                      <label
                        htmlFor="basket-delivery-date"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#11382B]"
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                        <span>Choose Delivery Date</span>
                      </label>

                      <div className="mt-2 grid grid-cols-3 gap-1.5">
                        {quickDates.map((d) => (
                          <button
                            key={d.iso}
                            type="button"
                            onClick={() => setDeliveryDate(d.iso)}
                            className={`px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap truncate ${
                              deliveryDate === d.iso
                                ? 'bg-[#11382B] text-white border-[#11382B]'
                                : 'bg-[#FAF8F4] text-[#4A5E54] border-[#E5DFD3] hover:text-[#11382B]'
                            }`}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>

                      <input
                        id="basket-delivery-date"
                        type="date"
                        min={minDate}
                        max={maxDate}
                        value={deliveryDate}
                        onChange={(e) => {
                          if (e.target.value) setDeliveryDate(e.target.value);
                        }}
                        className="mt-2 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-mono text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                      />
                    </div>

                    <div>
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#11382B]">
                        <Sun className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                        <span>Morning or Evening Delivery</span>
                      </span>

                      <div
                        className="mt-2 grid grid-cols-2 gap-2"
                        role="radiogroup"
                        aria-label="Delivery period"
                      >
                        {(['Morning', 'Evening'] as DeliveryPeriod[]).map((period) => {
                          const active = deliveryPeriod === period;
                          return (
                            <button
                              key={period}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setDeliveryPeriod(period)}
                              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[#11382B] text-white border-[#11382B]'
                                  : 'bg-[#FAF8F4] text-[#11382B] border-[#E5DFD3] hover:border-[#1F8A4C]'
                              }`}
                            >
                              {period === 'Morning' ? (
                                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>{period}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#11382B]">
                        <Clock className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                        <span>Choose {deliveryPeriod} Timing</span>
                      </span>

                      <div
                        className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2"
                        role="radiogroup"
                        aria-label="Delivery timing slots"
                      >
                        {periodSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            role="radio"
                            aria-checked={deliverySlot === slot}
                            onClick={() => setDeliverySlot(slot)}
                            className={`px-2.5 py-2 rounded-lg text-[11px] font-medium border text-center transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                              deliverySlot === slot
                                ? 'bg-[#1F8A4C] text-white border-[#1F8A4C]'
                                : 'bg-[#FAF8F4] text-[#11382B] border-[#E5DFD3] hover:border-[#1F8A4C]'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-[#11382B]">
                        Delivery Frequency
                      </span>
                      <div className="mt-2 grid grid-cols-3 gap-1.5">
                        {CADENCE_OPTIONS.map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setCadence(option)}
                            className={`px-2 py-2 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                              cadence === option
                                ? 'bg-[#11382B] text-white border-[#11382B]'
                                : 'bg-[#FAF8F4] text-[#4A5E54] border-[#E5DFD3] hover:text-[#11382B]'
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="p-6 bg-[#FAF8F4] border-t border-[#E5DFD3] space-y-4">
              <div className="space-y-1.5 text-xs text-[#52665C]">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    {deliveryPeriod}: {formatReadableDate(deliveryDate)} ({deliverySlot})
                  </span>
                  <span className="font-medium text-[#176D3B] shrink-0">Complimentary</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Returnable Glass Bottle Exchange</span>
                  <span className="tabular-nums">$0.00 deposit</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5DFD3] flex items-center justify-between">
                <span className="text-sm font-medium text-[#11382B]">Estimated Total</span>
                <span className="text-lg font-semibold text-[#11382B] tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                disabled={items.length === 0}
                onClick={() => setStep('details')}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Continue to Delivery Details
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
