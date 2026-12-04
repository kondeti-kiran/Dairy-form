import { useEffect } from 'react';
import { X, Plus, Droplets, Thermometer, ShieldCheck } from 'lucide-react';
import type { MilkProduct } from '../../types/dairy';
import { MediaFrame } from './MediaFrame';
import { StatusText } from './StatusText';

interface ProductDetailModalProps {
  product: MilkProduct | null;
  onClose: () => void;
  onAdd: (product: MilkProduct) => void;
}

export function ProductDetailModal({ product, onClose, onAdd }: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A221A]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-[#E5DFD3] rounded-2xl overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-lg bg-white/95 border border-[#E5DFD3] flex items-center justify-center text-[#11382B] hover:bg-[#FAF8F4] cursor-pointer"
          aria-label="Close product details"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-[#FAF8F4]">
          <MediaFrame
            src={product.image}
            alt={product.name}
            title={product.name}
            subtitle={product.volume}
            tint={product.bottleTint}
            aspectClass="h-full min-h-[240px]"
          />
        </div>

        <div className="p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#52665C]">
              <span>
                {product.category} <span aria-hidden="true">·</span> {product.sku}
                {product.isCompanyProduct && (
                  <>
                    {' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="font-medium text-[#1F8A4C]">Company Milk</span>
                  </>
                )}
              </span>
              <StatusText status={product.inStock ? 'In Stock' : 'Next Batch'} />
            </div>

            <h2
              id="product-modal-title"
              className="mt-2 text-xl font-semibold text-[#11382B] leading-snug"
            >
              {product.name}
            </h2>

            <p className="mt-2.5 text-sm text-[#4A5E54] leading-relaxed">{product.description}</p>

            <dl className="mt-5 pt-4 border-t border-[#F3EFE6] space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C] flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                  Composition
                </dt>
                <dd className="font-medium text-[#11382B] tabular-nums">
                  {product.fatPercent} · {product.proteinPerServing}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C] flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                  Cold Chain
                </dt>
                <dd className="font-medium text-[#11382B] tabular-nums">{product.chilledAt}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1F8A4C]" aria-hidden="true" />
                  Pasteurization
                </dt>
                <dd className="font-medium text-[#11382B]">{product.pasteurization}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#52665C]">Batch & Source</dt>
                <dd className="font-medium text-[#11382B] text-right">
                  <span className="font-mono">{product.batchCode}</span> · {product.farmOrigin}
                </dd>
              </div>
            </dl>
          </div>

          <div className="pt-4 border-t border-[#E5DFD3] flex items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold text-[#11382B] tabular-nums">
                ${product.subscriptionPrice.toFixed(2)}
                <span className="text-xs font-normal text-[#52665C]"> / daily plan</span>
              </p>
              <p className="text-xs text-[#52665C] tabular-nums">
                Single drop ${product.price.toFixed(2)} · {product.volume}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onAdd(product);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{product.inStock ? 'Add to Basket' : 'Schedule Next Batch'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
