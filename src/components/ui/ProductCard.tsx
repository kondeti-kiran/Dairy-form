import { Plus } from 'lucide-react';
import type { MilkProduct } from '../../types/dairy';
import { MediaFrame } from './MediaFrame';
import { StatusText } from './StatusText';

interface ProductCardProps {
  product: MilkProduct;
  onSelect?: (product: MilkProduct) => void;
  onAction?: (product: MilkProduct) => void;
  actionLabel?: string;
}

export function ProductCard({
  product,
  onSelect,
  onAction,
  actionLabel = 'Add to Basket',
}: ProductCardProps) {
  return (
    <article className="group bg-white border border-[#E5DFD3] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect?.(product)}
        className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F8A4C] cursor-pointer"
        aria-label={`Inspect ${product.name}`}
      >
        <MediaFrame
          src={product.image}
          alt={product.name}
          title={product.name}
          subtitle={`${product.volume} · ${product.fatPercent}`}
          tint={product.bottleTint}
          aspectClass="aspect-[4/3]"
        />
      </button>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#52665C]">
          <span className="truncate">
            {product.category} <span aria-hidden="true">·</span> {product.volume}
          </span>
          <StatusText status={product.inStock ? 'In Stock' : 'Next Batch'} />
        </div>

        <h3 className="mt-2 text-base font-semibold text-[#11382B] font-sans leading-snug">
          <button
            type="button"
            onClick={() => onSelect?.(product)}
            className="text-left hover:text-[#1F8A4C] transition-colors cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-1.5 text-sm text-[#4A5E54] line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-3 pt-3 border-t border-[#F3EFE6] text-xs text-[#52665C] flex items-center gap-2 tabular-nums">
          <span>{product.fatPercent}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.farmOrigin}</span>
          {product.isCompanyProduct && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#1F8A4C] shrink-0">Company Milk</span>
            </>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-base font-semibold text-[#11382B] tabular-nums">
              ${product.subscriptionPrice.toFixed(2)}
            </p>
            <p className="text-[11px] text-[#52665C] tabular-nums">
              One-time ${product.price.toFixed(2)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onAction?.(product)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              product.inStock
                ? 'bg-[#1F8A4C] text-white hover:bg-[#176D3B]'
                : 'bg-[#F3EFE6] text-[#11382B] hover:bg-[#E5DFD3]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{product.inStock ? actionLabel : 'Notify Me'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
