import { useMemo, useState } from 'react';
import { Building2, CalendarClock, Search, ShoppingBag } from 'lucide-react';
import type { MilkProduct, ProductCategory } from '../../types/dairy';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../context/ProductsContext';
import { ProductCard } from '../../components/ui/ProductCard';
import { ProductDetailModal } from '../../components/ui/ProductDetailModal';
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
  StatePreviewControl,
  type ViewStateMode,
} from '../../components/ui/DataStateView';

const CATEGORIES: ProductCategory[] = [
  'All',
  'Whole & A2',
  'Buffalo & Cream',
  'Low-Fat & Skim',
  'Plant-Based',
  'Cultured',
];

export function CustomerStorefrontPage() {
  const { addItem, openDrawer, totalItems } = useCart();
  const { products, companyProductsCount } = useProducts();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ProductCategory>('All');
  const [companyOnly, setCompanyOnly] = useState(false);
  const [viewState, setViewState] = useState<ViewStateMode>('live');
  const [selectedProduct, setSelectedProduct] = useState<MilkProduct | null>(null);

  const filtered = useMemo(() => {
    if (viewState === 'empty') return [];
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (companyOnly && !p.isCompanyProduct) return false;
      const matchesCat = category === 'All' || p.category === category;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.farmOrigin.toLowerCase().includes(q) ||
        p.fatPercent.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, companyOnly, category, search, viewState]);

  return (
    <div className="space-y-8">
      {/* Storefront Banner */}
      <section className="bg-white border border-[#E5DFD3] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1F8A4C]">
            <CalendarClock className="w-4 h-4" aria-hidden="true" />
            <span>Next Drop: Tomorrow · Morning or Evening · North Ridge</span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#11382B] tracking-tight">
            Daily Dairy Storefront
          </h1>
          <p className="mt-1.5 text-sm text-[#4A5E54] max-w-2xl">
            Add fresh milk or company dairy bottles before cutoff, then select date, shift, and
            delivery details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <StatePreviewControl value={viewState} onChange={setViewState} />
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Open Basket ({totalItems})</span>
          </button>
        </div>
      </section>

      {/* Search, Company Products Milk Option & Categories */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-[#52665C] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (viewState !== 'live') setViewState('live');
              }}
              placeholder="Search milk varieties or farms..."
              aria-label="Search customer storefront"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
            />
          </div>

          <button
            type="button"
            aria-pressed={companyOnly}
            onClick={() => {
              setCompanyOnly((prev) => !prev);
              if (viewState !== 'live') setViewState('live');
            }}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              companyOnly
                ? 'bg-[#1F8A4C] text-white border-[#1F8A4C]'
                : 'bg-white text-[#11382B] border-[#D8D1C4] hover:border-[#1F8A4C]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Company Products Milk ({companyProductsCount})</span>
          </button>
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Customer storefront categories"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => {
                setCategory(cat);
                if (viewState !== 'live') setViewState('live');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#11382B] text-white'
                  : 'bg-white text-[#4A5E54] border border-[#E5DFD3] hover:text-[#11382B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {viewState === 'loading' ? (
        <LoadingCardGrid cards={6} />
      ) : viewState === 'error' ? (
        <ErrorState
          title="Storefront unavailable"
          description="Unable to load morning milk availability. Retry to restore the catalog."
          onRetry={() => setViewState('live')}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No milk products found"
          description="Try a different search keyword or reset your category filter."
          actionLabel="Show All Products"
          onAction={() => {
            setSearch('');
            setCategory('All');
            setCompanyOnly(false);
            setViewState('live');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={setSelectedProduct}
              onAction={addItem}
            />
          ))}
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAdd={addItem}
      />
    </div>
  );
}
