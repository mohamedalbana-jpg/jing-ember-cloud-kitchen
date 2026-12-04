import { QrCode } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export type WorkspaceTab = 'editor' | 'sauces' | 'sheets' | 'presentation' | 'menu' | 'matrix';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onOpenQrMenu: () => void;
}

export function TopBar({ activeTab, onTabChange, onOpenQrMenu }: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 py-2.5">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3 sm:gap-5">
        {/* Brand Logo */}
        <div className="shrink-0">
          <BrandLogo variant="light" compact />
        </div>

        {/* Clean horizontally scrollable navigation bar on mobile */}
        <nav
          className="flex items-center gap-3 sm:gap-5 overflow-x-auto no-scrollbar py-0.5"
          aria-label="التنقل الرئيسي"
        >
          <button
            type="button"
            onClick={() => onTabChange('editor')}
            className={`min-h-[40px] px-1.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'editor'
                ? 'border-amber-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            محرر الوصفات (60)
          </button>
          <button
            type="button"
            onClick={() => onTabChange('sauces')}
            className={`min-h-[40px] px-1.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'sauces'
                ? 'border-amber-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            الصوصات والتتبيلات (14)
          </button>
          <button
            type="button"
            onClick={() => onTabChange('sheets')}
            className={`min-h-[40px] px-1.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'sheets'
                ? 'border-amber-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            البطاقات والملفات (Word/Excel)
          </button>
          <button
            type="button"
            onClick={() => onTabChange('presentation')}
            className={`min-h-[40px] px-1.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'presentation'
                ? 'border-amber-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            العرض التقديمي والمنيو
          </button>
          <button
            type="button"
            onClick={() => onTabChange('menu')}
            className={`min-h-[40px] px-1.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'menu'
                ? 'border-amber-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            تصميم المينيو (PDF)
          </button>
          <button
            type="button"
            onClick={() => onTabChange('matrix')}
            className={`min-h-[40px] px-1.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'matrix'
                ? 'border-amber-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            مصفوفة التكلفة
          </button>
        </nav>

        {/* Quick return to Standalone QR Menu */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenQrMenu}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 bg-[#121318] hover:bg-stone-800 text-amber-300 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <QrCode className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">منيو QR للعملاء</span>
            <span className="sm:hidden">المنيو</span>
          </button>
        </div>
      </div>
    </header>
  );
}
