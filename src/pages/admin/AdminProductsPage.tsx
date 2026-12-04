import React, { useMemo, useState } from 'react';
import { Building2, Check, Pencil, Plus, Search, X } from 'lucide-react';
import { useProducts } from '../../context/ProductsContext';
import type { MilkProduct, ProductCategory } from '../../types/dairy';
import { StatusText } from '../../components/ui/StatusText';
import { EmptyState } from '../../components/ui/DataStateView';

const PRODUCT_CATEGORIES: Exclude<ProductCategory, 'All'>[] = [
  'Whole & A2',
  'Buffalo & Cream',
  'Low-Fat & Skim',
  'Plant-Based',
  'Cultured',
];

export function AdminProductsPage() {
  const {
    products,
    companyProductsCount,
    updateProductPrice,
    toggleProductStock,
    toggleCompanyProduct,
    addProduct,
  } = useProducts();

  const [search, setSearch] = useState('');
  const [companyOnly, setCompanyOnly] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPlanPrice, setEditPlanPrice] = useState('');
  const [editSinglePrice, setEditSinglePrice] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<ProductCategory, 'All'>>('Whole & A2');
  const [newVolume, setNewVolume] = useState('1000 ml Glass');
  const [newFat, setNewFat] = useState('4.0% Fat');
  const [newOrigin, setNewOrigin] = useState('Milk Team Creamery');
  const [newPlanPrice, setNewPlanPrice] = useState('4.20');
  const [newSinglePrice, setNewSinglePrice] = useState('4.75');
  const [newIsCompany, setNewIsCompany] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (companyOnly && !p.isCompanyProduct) return false;
      return (
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.farmOrigin.toLowerCase().includes(q)
      );
    });
  }, [products, search, companyOnly]);

  const startPriceEdit = (product: MilkProduct) => {
    setEditingId(product.id);
    setEditPlanPrice(product.subscriptionPrice.toFixed(2));
    setEditSinglePrice(product.price.toFixed(2));
  };

  const savePriceEdit = (product: MilkProduct) => {
    const parsedPlan = Number.parseFloat(editPlanPrice);
    const parsedSingle = Number.parseFloat(editSinglePrice);
    if (Number.isNaN(parsedPlan) || Number.isNaN(parsedSingle) || parsedPlan <= 0 || parsedSingle <= 0) {
      setBanner('Please enter valid prices greater than $0.00.');
      return;
    }
    updateProductPrice(product.id, parsedSingle, parsedPlan);
    setEditingId(null);
    setBanner(
      `Updated milk price for ${product.name}: $${parsedPlan.toFixed(2)} plan / $${parsedSingle.toFixed(2)} one-time.`
    );
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPlan = Number.parseFloat(newPlanPrice);
    const parsedSingle = Number.parseFloat(newSinglePrice);
    if (
      !newName.trim() ||
      !newSku.trim() ||
      Number.isNaN(parsedPlan) ||
      Number.isNaN(parsedSingle) ||
      parsedPlan <= 0 ||
      parsedSingle <= 0
    ) {
      setBanner('Please enter product name, SKU, and prices greater than $0.00.');
      return;
    }
    const created = addProduct({
      name: newName,
      sku: newSku,
      category: newCategory,
      volume: newVolume,
      fatPercent: newFat,
      farmOrigin: newOrigin,
      price: parsedSingle,
      subscriptionPrice: parsedPlan,
      isCompanyProduct: newIsCompany,
    });
    setNewName('');
    setNewSku('');
    setShowAddForm(false);
    setBanner(`Added ${created.name} (${created.sku}) to the live milk catalog.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
        <div>
          <h1 className="text-2xl font-semibold text-[#11382B]">Milk Products & Pricing</h1>
          <p className="mt-1 text-sm text-[#52665C]">
            Update daily milk prices, toggle company milk SKUs, and manage catalog availability in
            real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showAddForm ? 'Close Add SKU' : 'Add Milk SKU'}</span>
        </button>
      </div>

      {banner && (
        <div
          className="p-3.5 rounded-xl bg-[#F2F7F4] border border-[#BBF7D0] text-xs text-[#176D3B] flex items-center justify-between gap-3"
          role="status"
        >
          <span>{banner}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-[#176D3B] hover:opacity-75 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleCreateProduct}
          className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-[#11382B] font-sans">Add New Milk Product</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="new-milk-name" className="block text-xs font-medium text-[#11382B]">
                Product Name *
              </label>
              <input
                id="new-milk-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Company Reserve Whole Milk"
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs text-[#11382B]"
              />
            </div>
            <div>
              <label htmlFor="new-milk-sku" className="block text-xs font-medium text-[#11382B]">
                SKU *
              </label>
              <input
                id="new-milk-sku"
                type="text"
                required
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                placeholder="MT-CMP-1000"
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-mono text-[#11382B]"
              />
            </div>
            <div>
              <label htmlFor="new-milk-cat" className="block text-xs font-medium text-[#11382B]">
                Category
              </label>
              <select
                id="new-milk-cat"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Exclude<ProductCategory, 'All'>)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs text-[#11382B]"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="new-milk-origin" className="block text-xs font-medium text-[#11382B]">
                Origin / Creamery
              </label>
              <input
                id="new-milk-origin"
                type="text"
                value={newOrigin}
                onChange={(e) => setNewOrigin(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs text-[#11382B]"
              />
            </div>
            <div>
              <label htmlFor="new-milk-vol" className="block text-xs font-medium text-[#11382B]">
                Volume
              </label>
              <input
                id="new-milk-vol"
                type="text"
                value={newVolume}
                onChange={(e) => setNewVolume(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs text-[#11382B]"
              />
            </div>
            <div>
              <label htmlFor="new-milk-fat" className="block text-xs font-medium text-[#11382B]">
                Fat %
              </label>
              <input
                id="new-milk-fat"
                type="text"
                value={newFat}
                onChange={(e) => setNewFat(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs text-[#11382B]"
              />
            </div>
            <div>
              <label htmlFor="new-milk-plan" className="block text-xs font-medium text-[#11382B]">
                Plan Price ($) *
              </label>
              <input
                id="new-milk-plan"
                type="number"
                step="0.05"
                min="0.50"
                required
                value={newPlanPrice}
                onChange={(e) => setNewPlanPrice(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-mono text-[#11382B]"
              />
            </div>
            <div>
              <label htmlFor="new-milk-single" className="block text-xs font-medium text-[#11382B]">
                One-Time Price ($) *
              </label>
              <input
                id="new-milk-single"
                type="number"
                step="0.05"
                min="0.50"
                required
                value={newSinglePrice}
                onChange={(e) => setNewSinglePrice(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-xs font-mono text-[#11382B]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#11382B] cursor-pointer">
              <input
                type="checkbox"
                checked={newIsCompany}
                onChange={(e) => setNewIsCompany(e.target.checked)}
                className="w-4 h-4 accent-[#1F8A4C] rounded"
              />
              <span>Mark as Company Products Milk</span>
            </label>

            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] cursor-pointer"
            >
              Add to Catalog
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="w-4 h-4 text-[#52665C] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product or SKU..."
            aria-label="Search admin products"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
          />
        </div>

        <button
          type="button"
          aria-pressed={companyOnly}
          onClick={() => setCompanyOnly((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto ${
            companyOnly
              ? 'bg-[#11382B] text-white border-[#11382B]'
              : 'bg-white text-[#11382B] border-[#D8D1C4] hover:bg-[#FAF8F4]'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="tabular-nums">Company Products Milk ({companyProductsCount})</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No products match your search"
          description="Clear the search field or company filter to inspect all dairy SKUs."
          actionLabel="Show All Products"
          onAction={() => {
            setSearch('');
            setCompanyOnly(false);
          }}
        />
      ) : (
        <div className="bg-white border border-[#E5DFD3] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-[#E5DFD3] bg-[#FAF8F4] text-xs font-medium text-[#52665C]">
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Line</th>
                <th className="py-3 px-4">Fat / Volume</th>
                <th className="py-3 px-4 text-right">Milk Pricing (Plan / One-Time)</th>
                <th className="py-3 px-4">Availability</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE6] text-sm">
              {filtered.map((product) => {
                const isEditing = editingId === product.id;
                return (
                  <tr key={product.id} className="hover:bg-[#FAF8F4]/70 align-middle">
                    <td className="py-3 px-4 font-mono text-xs text-[#52665C]">{product.sku}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#11382B]">{product.name}</p>
                      <p className="text-xs text-[#52665C]">
                        {product.category} · {product.farmOrigin}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => {
                          toggleCompanyProduct(product.id);
                          setBanner(
                            `${product.name} ${
                              product.isCompanyProduct
                                ? 'removed from Company Products Milk'
                                : 'marked as Company Products Milk'
                            }.`
                          );
                        }}
                        className={`text-xs font-medium hover:underline cursor-pointer whitespace-nowrap ${
                          product.isCompanyProduct ? 'text-[#1F8A4C]' : 'text-[#52665C]'
                        }`}
                      >
                        {product.isCompanyProduct ? 'Company Milk' : 'Partner Farm'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#11382B] tabular-nums">
                      {product.fatPercent} · {product.volume}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isEditing ? (
                        <div className="inline-flex items-center justify-end gap-2">
                          <label className="sr-only" htmlFor={`plan-price-${product.id}`}>
                            Plan Price
                          </label>
                          <input
                            id={`plan-price-${product.id}`}
                            type="number"
                            step="0.05"
                            min="0.50"
                            value={editPlanPrice}
                            onChange={(e) => setEditPlanPrice(e.target.value)}
                            className="w-20 px-2 py-1 rounded border border-[#1F8A4C] bg-white text-xs font-mono text-right text-[#11382B]"
                            title="Daily Plan Price ($)"
                          />
                          <span className="text-xs text-[#52665C]">/</span>
                          <label className="sr-only" htmlFor={`single-price-${product.id}`}>
                            One-Time Price
                          </label>
                          <input
                            id={`single-price-${product.id}`}
                            type="number"
                            step="0.05"
                            min="0.50"
                            value={editSinglePrice}
                            onChange={(e) => setEditSinglePrice(e.target.value)}
                            className="w-20 px-2 py-1 rounded border border-[#D8D1C4] bg-white text-xs font-mono text-right text-[#11382B]"
                            title="One-Time Price ($)"
                          />
                        </div>
                      ) : (
                        <div className="font-mono text-xs tabular-nums">
                          <span className="font-semibold text-[#11382B]">
                            ${product.subscriptionPrice.toFixed(2)}
                          </span>{' '}
                          <span className="text-[#52665C]">/ ${product.price.toFixed(2)}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={product.inStock ? 'In Stock' : 'Hold'} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => savePriceEdit(product)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer whitespace-nowrap"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Save</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-2.5 py-1.5 rounded-md border border-[#D8D1C4] bg-white text-xs text-[#52665C] hover:text-[#11382B] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startPriceEdit(product)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
                          >
                            <Pencil className="w-3 h-3" aria-hidden="true" />
                            <span>Edit Price</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleProductStock(product.id)}
                          className="px-2.5 py-1.5 rounded-md border border-[#D8D1C4] bg-white text-xs font-medium text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
                        >
                          {product.inStock ? 'Pause SKU' : 'Enable SKU'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
