import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, Search, ShoppingBag } from 'lucide-react';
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

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem, openDrawer, totalItems } = useCart();
  const { products, companyProductsCount } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('All');
  const [companyOnly, setCompanyOnly] = useState(searchParams.get('company') === '1');
  const [viewState, setViewState] = useState<ViewStateMode>('live');
  const [selectedProduct, setSelectedProduct] = useState<MilkProduct | null>(null);

  useEffect(() => {
    setCompanyOnly(searchParams.get('company') === '1');
  }, [searchParams]);

  const toggleCompanyFilter = () => {
    const next = !companyOnly;
    setCompanyOnly(next);
    if (next) {
      setSearchParams({ company: '1' });
    } else {
      setSearchParams({});
    }
    if (viewState !== 'live') setViewState('live');
  };

  const filteredProducts = useMemo(() => {
    if (viewState === 'empty') return [];
    return products.filter((product) => {
      if (companyOnly && !product.isCompanyProduct) return false;
      const matchesCategory =
        activeCategory === 'All' || product.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.farmOrigin.toLowerCase().includes(q) ||
        product.fatPercent.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, companyOnly, activeCategory, searchQuery, viewState]);

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setCompanyOnly(false);
    setSearchParams({});
    setViewState('live');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5DFD3]">
        <div>
          <p className="text-xs font-medium text-[#1F8A4C]">Daily Milk Selection</p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold text-[#11382B] tracking-tight">
            Fresh Milk & Cultured Dairy
          </h1>
          <p className="mt-2 text-sm text-[#4A5E54] max-w-2xl">
            Every bottle is chilled to 3.2°C, sealed in returnable glass, and traced to its morning
            farm batch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <StatePreviewControl value={viewState} onChange={setViewState} />
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Basket ({totalItems})</span>
          </button>
        </div>
      </div>

      {/* Search, Company Products Milk Option & Category Toolbar */}
      <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#52665C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (viewState !== 'live') setViewState('live');
              }}
              placeholder="Search milk, farm origin, fat %..."
              aria-label="Search milk products"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] placeholder:text-[#788C82] focus:outline-none focus:border-[#1F8A4C] focus:ring-2 focus:ring-[#1F8A4C]/15"
            />
          </div>

          <button
            type="button"
            aria-pressed={companyOnly}
            onClick={toggleCompanyFilter}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              companyOnly
                ? 'bg-[#1F8A4C] text-white border-[#1F8A4C]'
                : 'bg-[#FAF8F4] text-[#11382B] border-[#D8D1C4] hover:border-[#1F8A4C]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Company Products Milk ({companyProductsCount})</span>
          </button>
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Filter milk categories"
        >
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              onClick={() => {
                setActiveCategory(category);
                if (viewState !== 'live') setViewState('live');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === category
                  ? 'bg-[#11382B] text-white'
                  : 'bg-[#FAF8F4] text-[#4A5E54] border border-[#E5DFD3] hover:text-[#11382B]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid / States */}
      <div className="mt-8">
        {viewState === 'loading' ? (
          <LoadingCardGrid cards={6} />
        ) : viewState === 'error' ? (
          <ErrorState
            title="Catalog feed temporarily unavailable"
            description="Could not load today's bottled milk availability. Retry to restore the catalog."
            onRetry={() => setViewState('live')}
          />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            title="No milk products match your filter"
            description="Try searching a different milk type, farm origin, or reset your category filter."
            actionLabel="Reset Filters"
            onAction={resetFilters}
          />
        ) : (
          <>
            <p className="text-xs text-[#52665C] mb-4 tabular-nums">
              Showing {filteredProducts.length} of {products.length} milk varieties
              {companyOnly ? ' · Company Products Milk' : ''}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={setSelectedProduct}
                  onAction={addItem}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAdd={addItem}
      />
    </div>
  );
}
