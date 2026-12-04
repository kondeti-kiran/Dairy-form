import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Boxes,
  Building2,
  Check,
  Pencil,
  ShoppingCart,
  Thermometer,
  Truck,
} from 'lucide-react';
import { ADMIN_INVENTORY, QUALITY_BATCHES } from '../../data/mockDairyData';
import { useOrders } from '../../context/OrdersContext';
import { useProducts } from '../../context/ProductsContext';
import type { MilkProduct } from '../../types/dairy';
import { StatusText } from '../../components/ui/StatusText';
import {
  EmptyState,
  ErrorState,
  LoadingSkeletonRows,
  StatePreviewControl,
  type ViewStateMode,
} from '../../components/ui/DataStateView';

export function AdminDashboardPage() {
  const { orders, pendingApprovalCount } = useOrders();
  const { products, companyProductsCount, updateProductPrice } = useProducts();
  const [viewState, setViewState] = useState<ViewStateMode>('live');
  const [companyOnlyPricing, setCompanyOnlyPricing] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editPlanPrice, setEditPlanPrice] = useState('');
  const [editSinglePrice, setEditSinglePrice] = useState('');
  const [priceSavedNote, setPriceSavedNote] = useState<string | null>(null);

  const lowStockCount = ADMIN_INVENTORY.filter((i) => i.status !== 'Optimal').length;
  const activeOrders = orders.filter(
    (o) => o.status !== 'Paused' && o.status !== 'Cancelled'
  ).length;

  const displayedPricingProducts = companyOnlyPricing
    ? products.filter((p) => p.isCompanyProduct)
    : products;

  const startEditPrice = (product: MilkProduct) => {
    setEditingProductId(product.id);
    setEditPlanPrice(product.subscriptionPrice.toFixed(2));
    setEditSinglePrice(product.price.toFixed(2));
    setPriceSavedNote(null);
  };

  const handleSavePrice = (product: MilkProduct) => {
    const plan = Number.parseFloat(editPlanPrice);
    const single = Number.parseFloat(editSinglePrice);
    if (Number.isNaN(plan) || Number.isNaN(single) || plan <= 0 || single <= 0) {
      return;
    }
    updateProductPrice(product.id, single, plan);
    setEditingProductId(null);
    setPriceSavedNote(
      `Updated ${product.name}: $${plan.toFixed(2)} plan / $${single.toFixed(2)} one-time.`
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5DFD3]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#11382B] tracking-tight">
            Dairy Operations Overview
          </h1>
          <p className="mt-1 text-sm text-[#52665C]">
            Daily shift summary across cold-vault inventory, order approvals, milk pricing, and
            neighborhood routes.
          </p>
        </div>
        <StatePreviewControl value={viewState} onChange={setViewState} />
      </div>

      {viewState === 'loading' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((k) => (
              <div
                key={k}
                className="h-28 bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl animate-pulse"
              />
            ))}
          </div>
          <LoadingSkeletonRows rows={4} />
        </div>
      ) : viewState === 'error' ? (
        <ErrorState
          title="Operations feed unavailable"
          description="Could not synchronize plant dashboard metrics. Retry to restore sample telemetry."
          onRetry={() => setViewState('live')}
        />
      ) : viewState === 'empty' ? (
        <EmptyState
          title="No morning shift activity recorded"
          description="Dashboard metrics will populate once farm tankers check in and route crates are scanned."
          actionLabel="Restore Sample Shift"
          onAction={() => setViewState('live')}
        />
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-[#52665C]">
                <span>Bottled Stock</span>
                <Boxes className="w-4 h-4 text-[#1F8A4C]" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
                895 bottles
              </p>
              <p className="mt-1 text-xs text-[#52665C] tabular-nums">
                {lowStockCount} varieties below par level
              </p>
            </div>

            <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-[#52665C]">
                <span>Active Orders</span>
                <ShoppingCart className="w-4 h-4 text-[#11382B]" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
                {activeOrders} active
              </p>
              <p className="mt-1 text-xs text-[#52665C] tabular-nums">
                {pendingApprovalCount > 0 ? (
                  <Link
                    to="/admin/orders"
                    className="font-medium text-[#B45309] hover:underline"
                  >
                    {pendingApprovalCount} awaiting admin approval
                  </Link>
                ) : (
                  'All submitted orders reviewed'
                )}
              </p>
            </div>

            <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-[#52665C]">
                <span>Vault Temperature</span>
                <Thermometer className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
                3.2°C
              </p>
              <p className="mt-1 text-xs text-[#176D3B]">Within 2.0°C – 4.0°C target</p>
            </div>

            <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-[#52665C]">
                <span>Active Routes</span>
                <Truck className="w-4 h-4 text-[#1F8A4C]" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-[#11382B] font-mono tabular-nums">
                4 / 4
              </p>
              <p className="mt-1 text-xs text-[#52665C]">Morning & Evening windows</p>
            </div>
          </div>

          {/* Two-Column Operations Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 bg-white border border-[#E5DFD3] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5DFD3] flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#11382B] font-sans">
                  Recent Orders & Approvals
                </h2>
                <Link
                  to="/admin/orders"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1F8A4C] hover:text-[#176D3B]"
                >
                  <span>Review All</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[520px]">
                  <thead>
                    <tr className="border-b border-[#F3EFE6] text-xs text-[#52665C] bg-[#FAF8F4]">
                      <th className="py-2.5 px-4 font-medium">Order</th>
                      <th className="py-2.5 px-4 font-medium">Customer</th>
                      <th className="py-2.5 px-4 font-medium text-right">Bottles</th>
                      <th className="py-2.5 px-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFE6] text-sm">
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order.id} className="hover:bg-[#FAF8F4]/60">
                        <td className="py-3 px-4 font-mono text-xs font-medium text-[#11382B]">
                          {order.id}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#11382B]">{order.customerName}</p>
                          <p className="text-xs text-[#52665C]">
                            {order.zone} · {order.deliveryPeriod}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                          {order.totalBottles}
                        </td>
                        <td className="py-3 px-4">
                          <StatusText status={order.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="lg:col-span-5 bg-white border border-[#E5DFD3] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5DFD3] flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#11382B] font-sans">
                  Cold-Vault & Quality Alerts
                </h2>
                <Link
                  to="/admin/inventory"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1F8A4C] hover:text-[#176D3B]"
                >
                  <span>Inventory</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="divide-y divide-[#F3EFE6]">
                {ADMIN_INVENTORY.filter((i) => i.status !== 'Optimal').map((item) => (
                  <div key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-[#11382B]">{item.productName}</p>
                      <p className="text-xs text-[#52665C] tabular-nums">
                        {item.coldRoomZone} · {item.currentStock} / {item.parLevel} par
                      </p>
                    </div>
                    <StatusText status={item.status} />
                  </div>
                ))}
                {QUALITY_BATCHES.filter((b) => b.verdict === 'Hold').map((batch) => (
                  <div
                    key={batch.batchId}
                    className="px-5 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#11382B]">
                        Lab Hold: <span className="font-mono text-xs">{batch.batchId}</span>
                      </p>
                      <p className="text-xs text-[#52665C]">{batch.productName}</p>
                    </div>
                    <StatusText status={batch.verdict} />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Live Milk Pricing Table */}
          <section className="bg-white border border-[#E5DFD3] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#11382B] font-sans">
                  Live Milk Pricing Ledger
                </h2>
                <p className="text-xs text-[#52665C] mt-0.5">
                  Current daily plan and one-time bottle pricing synced across storefront and
                  checkout.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  aria-pressed={companyOnlyPricing}
                  onClick={() => setCompanyOnlyPricing((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
                    companyOnlyPricing
                      ? 'bg-[#11382B] text-white border-[#11382B]'
                      : 'bg-[#FAF8F4] text-[#11382B] border-[#D8D1C4] hover:border-[#1F8A4C]'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="tabular-nums">
                    Company Products Milk ({companyProductsCount})
                  </span>
                </button>

                <Link
                  to="/admin/products"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1F8A4C] hover:text-[#176D3B] whitespace-nowrap"
                >
                  <span>Manage Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {priceSavedNote && (
              <div
                className="px-5 py-2.5 bg-[#F2F7F4] border-b border-[#BBF7D0] text-xs text-[#176D3B]"
                role="status"
              >
                {priceSavedNote}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-[#E5DFD3] bg-[#FAF8F4] text-xs text-[#52665C]">
                    <th className="py-2.5 px-4 font-medium">Milk Product</th>
                    <th className="py-2.5 px-4 font-medium">Volume & Fat</th>
                    <th className="py-2.5 px-4 font-medium">Line</th>
                    <th className="py-2.5 px-4 font-medium text-right">Daily Plan Price</th>
                    <th className="py-2.5 px-4 font-medium text-right">One-Time Price</th>
                    <th className="py-2.5 px-4 font-medium">Status</th>
                    <th className="py-2.5 px-4 font-medium text-right">Quick Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EFE6] text-sm">
                  {displayedPricingProducts.map((product) => {
                    const isEditing = editingProductId === product.id;
                    return (
                      <tr key={product.id} className="hover:bg-[#FAF8F4]/60">
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#11382B]">{product.name}</p>
                          <p className="text-xs text-[#52665C] font-mono">{product.sku}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#52665C] tabular-nums">
                          {product.volume} · {product.fatPercent}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <span
                            className={
                              product.isCompanyProduct
                                ? 'font-medium text-[#1F8A4C]'
                                : 'text-[#52665C]'
                            }
                          >
                            {product.isCompanyProduct ? 'Company Milk' : 'Partner Farm'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#11382B] tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.05"
                              min="0.50"
                              value={editPlanPrice}
                              onChange={(e) => setEditPlanPrice(e.target.value)}
                              aria-label={`Daily plan price for ${product.name}`}
                              className="w-20 px-2 py-1 rounded border border-[#1F8A4C] bg-white text-right text-xs font-mono text-[#11382B]"
                            />
                          ) : (
                            `$${product.subscriptionPrice.toFixed(2)}`
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-[#52665C] tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.05"
                              min="0.50"
                              value={editSinglePrice}
                              onChange={(e) => setEditSinglePrice(e.target.value)}
                              aria-label={`One-time price for ${product.name}`}
                              className="w-20 px-2 py-1 rounded border border-[#D8D1C4] bg-white text-right text-xs font-mono text-[#11382B]"
                            />
                          ) : (
                            `$${product.price.toFixed(2)}`
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <StatusText status={product.inStock ? 'In Stock' : 'Hold'} />
                        </td>
                        <td className="py-3 px-4 text-right">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleSavePrice(product)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer"
                              >
                                <Check className="w-3 h-3" aria-hidden="true" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingProductId(null)}
                                className="px-2 py-1 rounded-md border border-[#D8D1C4] text-xs text-[#52665C] hover:text-[#11382B] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEditPrice(product)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                              <span>Edit Price</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
