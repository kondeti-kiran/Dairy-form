import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Droplets,
  ShieldCheck,
  Thermometer,
  Truck,
} from 'lucide-react';
import { HERO_MEDIA } from '../../data/mockDairyData';
import type { MilkProduct } from '../../types/dairy';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../context/ProductsContext';
import { ProductCard } from '../../components/ui/ProductCard';
import { ProductDetailModal } from '../../components/ui/ProductDetailModal';
import { MediaFrame } from '../../components/ui/MediaFrame';

export function HomePage() {
  const { addItem, openDrawer, totalItems } = useCart();
  const { products } = useProducts();
  const [selectedProduct, setSelectedProduct] = useState<MilkProduct | null>(null);

  const featuredProducts = products.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-[#FAF8F4] border-b border-[#E5DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#1F8A4C] tracking-wide">
                Morning Cold-Chain Dairy · Greenfield & Surrounding Valleys
              </p>
              <h1 className="mt-3 text-4xl sm:text-5xl font-semibold text-[#11382B] tracking-tight leading-[1.12] text-balance">
                Fresh Milk. Trusted Quality. Delivered Daily.
              </h1>
              <p className="mt-4 text-base text-[#4A5E54] leading-relaxed max-w-xl">
                Chilled to 3.2°C within minutes of morning milking, lab-verified across six purity
                benchmarks, and placed in insulated doorstep crates before 6:30 AM.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors whitespace-nowrap"
                >
                  <span>Explore Milk Products</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/products?company=1"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border border-[#D8D1C4] text-[#11382B] text-sm font-medium hover:border-[#1F8A4C] transition-colors whitespace-nowrap"
                >
                  <Building2 className="w-4 h-4 text-[#1F8A4C]" aria-hidden="true" />
                  <span>Company Products Milk</span>
                </Link>
                <Link
                  to="/customer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border border-[#D8D1C4] text-[#11382B] text-sm font-medium hover:bg-[#F3EFE6] transition-colors whitespace-nowrap"
                >
                  <span>Customer Storefront</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#E5DFD3] shadow-sm">
                <MediaFrame
                  src={HERO_MEDIA.morningTable}
                  alt="Chilled glass bottles of fresh white milk on a cream linen table overlooking green pastures"
                  aspectClass="h-full w-full aspect-[16/10] lg:aspect-auto"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Proof KPI Strip */}
          <div className="mt-10 pt-8 border-t border-[#E5DFD3] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-2xl font-semibold text-[#11382B] font-mono tabular-nums">3.2°C</p>
              <p className="mt-1 text-xs text-[#52665C]">Continuous cold-vault & truck chill</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-[#11382B] font-mono tabular-nums">&lt; 6 hrs</p>
              <p className="mt-1 text-xs text-[#52665C]">From pasture parlor to doorstep box</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-[#11382B] font-mono tabular-nums">6-Point</p>
              <p className="mt-1 text-xs text-[#52665C]">Pre-dispatch antibiotic & fat assay</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-[#11382B] font-mono tabular-nums">100%</p>
              <p className="mt-1 text-xs text-[#52665C]">Sanitized returnable glass bottles</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Milk Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#F3EFE6]">
          <div>
            <p className="text-xs font-medium text-[#1F8A4C]">Daily Harvest Catalog</p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold text-[#11382B] tracking-tight">
              Morning Bottled Selections
            </h2>
          </div>
          <div className="flex items-center gap-4">
            {totalItems > 0 && (
              <button
                type="button"
                onClick={openDrawer}
                className="text-sm font-medium text-[#1F8A4C] hover:text-[#176D3B] cursor-pointer whitespace-nowrap"
              >
                View Basket ({totalItems})
              </button>
            )}
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#11382B] hover:text-[#1F8A4C] transition-colors whitespace-nowrap"
            >
              <span>All {products.length} Products</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={setSelectedProduct}
              onAction={addItem}
            />
          ))}
        </div>
      </section>

      {/* Benefits & Quality Proof */}
      <section className="bg-[#FAF8F4] border-y border-[#E5DFD3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#1F8A4C]">Verified Dairy Standards</p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#11382B] tracking-tight">
                  Every batch tested before a single crate is loaded.
                </h2>
                <p className="mt-3 text-sm text-[#4A5E54] leading-relaxed">
                  Our in-house dairy lab screens fat percentage, solids-not-fat, somatic cell counts,
                  and antibiotic absence every morning at 3:00 AM. Only approved batches enter our
                  chilled dispatch vaults.
                </p>
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white border border-[#E5DFD3] flex items-center justify-center text-[#0284C7] shrink-0">
                    <Thermometer className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#11382B] font-sans">
                      01. Unbroken 3.2°C Cold Chain
                    </h3>
                    <p className="mt-0.5 text-xs text-[#52665C] leading-relaxed">
                      Insulated stainless tankers and refrigerated route vans prevent bacterial
                      growth without ultra-high temperature scorching.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white border border-[#E5DFD3] flex items-center justify-center text-[#1F8A4C] shrink-0">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#11382B] font-sans">
                      02. Traceable Batch Certificates
                    </h3>
                    <p className="mt-0.5 text-xs text-[#52665C] leading-relaxed">
                      Every glass bottle carries a harvest batch ID linking directly to farm
                      origin and morning lab readings.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white border border-[#E5DFD3] flex items-center justify-center text-[#11382B] shrink-0">
                    <Droplets className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#11382B] font-sans">
                      03. Zero-Waste Glass Exchange
                    </h3>
                    <p className="mt-0.5 text-xs text-[#52665C] leading-relaxed">
                      Rinse and leave yesterday&apos;s empty bottles in your porch box; our route
                      team collects and steam-sterilizes them daily.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  to="/quality"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#11382B] hover:text-[#1F8A4C] transition-colors"
                >
                  <span>Inspect Daily Lab Logs</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#E5DFD3] bg-white">
                <MediaFrame
                  src={HERO_MEDIA.qualityLab}
                  alt="Milk Team quality assurance specialist testing fresh morning milk batches"
                  aspectClass="h-full w-full aspect-[16/10] lg:aspect-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portal Architecture Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#11382B] text-white rounded-2xl p-8 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#86EFAC]">Connected Dairy Operations</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">
              Three purpose-built portals for households, plant managers, and route drivers.
            </h2>
            <p className="mt-3 text-sm text-[#D1E3DA] leading-relaxed max-w-xl">
              Explore the Milk Team frontend foundation across Customer Storefront ordering,
              Admin cold-vault management, and morning Delivery route execution.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/customer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors whitespace-nowrap"
              >
                <span>Customer Portal</span>
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 text-white border border-white/20 text-sm font-medium hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                <span>Admin Shell</span>
              </Link>
              <Link
                to="/delivery"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 text-white border border-white/20 text-sm font-medium hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                <Truck className="w-4 h-4" aria-hidden="true" />
                <span>Delivery Portal</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/8 border border-white/15 rounded-xl p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-sm text-white">
              <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" aria-hidden="true" />
              <span>Real-time catalog search & category filtering</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-white">
              <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" aria-hidden="true" />
              <span>Cold-vault inventory & batch assay ledgers</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-white">
              <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" aria-hidden="true" />
              <span>Interactive morning route stop progression</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-white">
              <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" aria-hidden="true" />
              <span>Responsive desktop, tablet, and mobile views</span>
            </div>
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAdd={addItem}
      />
    </div>
  );
}
