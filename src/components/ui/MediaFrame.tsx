import { useEffect, useState } from 'react';
import { Milk } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  title?: string;
  subtitle?: string;
  tint?: 'cream' | 'sky' | 'green' | 'amber';
  className?: string;
  aspectClass?: string;
}

const TINT_STYLES: Record<NonNullable<MediaFrameProps['tint']>, { bg: string; cap: string; band: string; text: string }> = {
  cream: {
    bg: 'bg-[#FAF8F4]',
    cap: '#11382B',
    band: '#E5DFD3',
    text: 'text-[#11382B]',
  },
  sky: {
    bg: 'bg-[#F1F7FB]',
    cap: '#0284C7',
    band: '#BAE6FD',
    text: 'text-[#0C4A6E]',
  },
  green: {
    bg: 'bg-[#F2F7F4]',
    cap: '#1F8A4C',
    band: '#BBF7D0',
    text: 'text-[#11382B]',
  },
  amber: {
    bg: 'bg-[#FBF8F1]',
    cap: '#92400E',
    band: '#FDE68A',
    text: 'text-[#78350F]',
  },
};

export function MediaFrame({
  src,
  alt,
  title,
  subtitle,
  tint = 'cream',
  className = '',
  aspectClass = 'aspect-[4/3]',
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const style = TINT_STYLES[tint];

  if (!src || hasError) {
    return (
      <div
        className={`relative w-full overflow-hidden flex flex-col items-center justify-center p-6 ${style.bg} ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 120 148"
          className="w-24 h-28 drop-shadow-sm"
          aria-hidden="true"
        >
          <rect x="43" y="8" width="34" height="12" rx="3" fill={style.cap} />
          <path
            d="M46 20 L74 20 L78 40 C86 48 90 58 90 72 L90 128 C90 135 84 140 77 140 L43 140 C36 140 30 135 30 128 L30 72 C30 58 34 48 42 40 Z"
            fill="#FFFFFF"
            stroke="#D6CFC2"
            strokeWidth="2.5"
          />
          <rect x="33" y="66" width="54" height="44" fill={style.band} opacity="0.55" />
          <path
            d="M46 44 C52 46 68 46 74 44"
            stroke="#E5DFD3"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="60" cy="88" r="10" fill={style.cap} opacity="0.14" />
        </svg>
        {title && (
          <div className="mt-3 text-center">
            <p className={`text-xs font-medium tracking-wide ${style.text}`}>{title}</p>
            {subtitle && (
              <p className="text-[11px] text-[#5B6E64] mt-0.5 tabular-nums">{subtitle}</p>
            )}
          </div>
        )}
        {!title && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-[#5B6E64]">
            <Milk className="w-4 h-4" />
            <span>Milk Team Dairy</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden bg-[#FAF8F4] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
