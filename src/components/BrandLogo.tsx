interface BrandLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
}

export function BrandLogo({ variant = 'light', compact = false }: BrandLogoProps) {
  const titleColor = variant === 'dark' ? 'text-[#e5c16c]' : 'text-slate-900';
  const subColor = variant === 'dark' ? 'text-[#d4af37]' : 'text-amber-800';

  return (
    <div className="inline-flex items-center gap-3 shrink-0 select-none">
      {/* Brushed Gold J&E Monogram with Crimson Ember Flame */}
      <svg
        viewBox="0 0 64 64"
        className={compact ? 'w-9 h-9 shrink-0' : 'w-12 h-12 shrink-0'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="goldLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5dfa0" />
            <stop offset="50%" stopColor="#cfa046" />
            <stop offset="100%" stopColor="#8e6520" />
          </linearGradient>
          <linearGradient id="crimsonEmberGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="55%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill={variant === 'dark' ? '#141518' : '#18181b'}
          stroke="url(#goldLeafGrad)"
          strokeWidth="1.5"
        />
        {/* Stylised J & E curves */}
        <path
          d="M27 14 C27 32, 26 48, 17 50 C12 51, 10 46, 14 41 C18 36, 26 32, 32 28"
          fill="none"
          stroke="url(#goldLeafGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M36 16 C44 13, 50 18, 42 24 C36 28, 49 30, 44 38 C39 45, 31 44, 34 36"
          fill="none"
          stroke="url(#goldLeafGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Crimson Ember Flame */}
        <path
          d="M32 21 C36 27, 37 33, 32 38 C27 35, 27 28, 32 21 Z"
          fill="url(#crimsonEmberGrad)"
        />
        <path
          d="M32 25 C34 29, 34 33, 32 36 C30 34, 30 29, 32 25 Z"
          fill="#fca5a5"
          opacity="0.45"
        />
      </svg>

      <div className="leading-tight">
        <div
          className={`font-display-luxury font-bold tracking-wider whitespace-nowrap ${
            compact ? 'text-base' : 'text-lg'
          } ${titleColor}`}
          dir="ltr"
        >
          JING &amp; EMBER
        </div>
        <div className={`text-xs font-bold whitespace-nowrap ${subColor}`}>
          جينغ وإمبر
        </div>
      </div>
    </div>
  );
}
