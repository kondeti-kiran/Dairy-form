import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MILK_PRODUCTS } from '../data/mockDairyData';
import type { MilkProduct, ProductCategory } from '../types/dairy';

const STORAGE_KEY = 'milkteam_products_v1';

export interface NewMilkProductInput {
  name: string;
  sku: string;
  category: Exclude<ProductCategory, 'All'>;
  volume: string;
  fatPercent: string;
  farmOrigin: string;
  price: number;
  subscriptionPrice: number;
  isCompanyProduct: boolean;
  description?: string;
}

interface ProductsContextValue {
  products: MilkProduct[];
  companyProductsCount: number;
  updateProductPrice: (productId: string, price: number, subscriptionPrice: number) => void;
  toggleProductStock: (productId: string) => void;
  toggleCompanyProduct: (productId: string) => void;
  addProduct: (input: NewMilkProductInput) => MilkProduct;
}

const ProductsContext = createContext<ProductsContextValue | undefined>(undefined);

function loadStoredProducts(): MilkProduct[] {
  if (typeof window === 'undefined') return MILK_PRODUCTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return MILK_PRODUCTS;
    const parsed = JSON.parse(raw) as MilkProduct[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : MILK_PRODUCTS;
  } catch {
    return MILK_PRODUCTS;
  }
}

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<MilkProduct[]>(loadStoredProducts);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }, [products]);

  const companyProductsCount = useMemo(
    () => products.filter((p) => Boolean(p.isCompanyProduct)).length,
    [products]
  );

  const updateProductPrice = (productId: string, price: number, subscriptionPrice: number) => {
    const safePrice = Math.max(0.5, Number(price.toFixed(2)));
    const safeSub = Math.max(0.5, Number(subscriptionPrice.toFixed(2)));
    setProducts((prev) =>
      prev.map((product) =>
        product.id === productId
          ? {
              ...product,
              price: safePrice,
              subscriptionPrice: safeSub,
            }
          : product
      )
    );
  };

  const toggleProductStock = (productId: string) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === productId
          ? {
              ...product,
              inStock: !product.inStock,
              stockBottles: !product.inStock ? Math.max(80, product.stockBottles) : 0,
            }
          : product
      )
    );
  };

  const toggleCompanyProduct = (productId: string) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === productId
          ? { ...product, isCompanyProduct: !product.isCompanyProduct }
          : product
      )
    );
  };

  const addProduct = (input: NewMilkProductInput): MilkProduct => {
    const newProduct: MilkProduct = {
      id: `prod-${Date.now().toString(36)}`,
      sku: input.sku.trim().toUpperCase(),
      name: input.name.trim(),
      category: input.category,
      volume: input.volume.trim() || '1000 ml Glass',
      fatPercent: input.fatPercent.trim() || '3.8% Fat',
      proteinPerServing: '8.4g Protein / 250ml',
      farmOrigin: input.farmOrigin.trim() || 'Milk Team Creamery',
      pasteurization: 'Gentle HTST 72°C',
      price: Number(input.price.toFixed(2)),
      subscriptionPrice: Number(input.subscriptionPrice.toFixed(2)),
      inStock: true,
      stockBottles: 150,
      batchCode: `B-${Math.floor(1000 + Math.random() * 8999)}`,
      chilledAt: '04:00 AM · 3.2°C',
      description:
        input.description?.trim() ||
        'Fresh chilled milk bottled in returnable glass and verified for purity.',
      bottleTint: input.isCompanyProduct ? 'green' : 'cream',
      isCompanyProduct: input.isCompanyProduct,
    };

    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  return (
    <ProductsContext.Provider
      value={{
        products,
        companyProductsCount,
        updateProductPrice,
        toggleProductStock,
        toggleCompanyProduct,
        addProduct,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return ctx;
}
