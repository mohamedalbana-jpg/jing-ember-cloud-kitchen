import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Globe,
  Info,
  Minus,
  Plus,
  Presentation,
  QrCode,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_LIST,
  CATEGORY_STANDARDS,
  DRAGON_BG_IMAGE,
  MenuCategoryId,
  ProjectInfo,
  Recipe,
  SECTION_IMAGES,
  calculateRecipeCosting,
  formatNum,
} from '../types/recipe';
import { BrandLogo } from './BrandLogo';
import { DishImage } from './DishImage';

export interface CartItem {
  recipe: Recipe;
  quantity: number;
}

interface QrMenuStorefrontProps {
  recipes: Recipe[];
  projectInfo: ProjectInfo;
  cart: CartItem[];
  onAddToCart: (recipe: Recipe) => void;
  onUpdateCartQty: (recipeId: string, delta: number) => void;
  onRemoveFromCart: (recipeId: string) => void;
  onClearCart: () => void;
  onSwitchToAdmin: () => void;
  onOpenPresentation: () => void;
}

type FilterTab = 'all' | 'sushi' | 'youth' | MenuCategoryId;

export function QrMenuStorefront({
  recipes,
  projectInfo,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onRemoveFromCart,
  onClearCart,
  onSwitchToAdmin,
  onOpenPresentation,
}: QrMenuStorefrontProps) {
  const [selectedFilter, setSelectedFilter] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [detailDish, setDetailDish] = useState<Recipe | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const catalogAnchorRef = useRef<HTMLElement | null>(null);

  const isEn = lang === 'en';

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToCatalog = () => {
    catalogAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectFilter = (tab: FilterTab) => {
    setSelectedFilter(tab);
    if (tab !== 'all') {
      scrollToCatalog();
    }
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + calculateRecipeCosting(item.recipe).sellingPrice * item.quantity,
    0
  );
  const deliveryFee = cartSubtotal >= 500 || cartSubtotal === 0 ? 0 : 35;
  const cartTotal = cartSubtotal + deliveryFee;

  const signatureDishes = useMemo(
    () =>
      recipes
        .filter((r) => r.isSignature || r.menuEngineeringClass === 'star')
        .slice(0, 6),
    [recipes]
  );

  const sushiCount = useMemo(() => recipes.filter((r) => r.isSushi).length, [recipes]);
  const youthCount = useMemo(() => recipes.filter((r) => r.isYouthTrend).length, [recipes]);

  const visibleSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATEGORY_LIST.filter(
      (cat) =>
        selectedFilter === 'all' ||
        selectedFilter === 'sushi' ||
        selectedFilter === 'youth' ||
        cat.id === selectedFilter
    )
      .map((cat) => ({
        category: cat,
        items: recipes.filter((r) => {
          if (r.category !== cat.id) return false;
          if (selectedFilter === 'sushi' && !r.isSushi) return false;
          if (selectedFilter === 'youth' && !r.isYouthTrend) return false;
          if (!q) return true;
          return (
            r.nameZh.toLowerCase().includes(q) ||
            r.nameAr.toLowerCase().includes(q) ||
            r.nameEn.toLowerCase().includes(q) ||
            r.descriptionAr.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [recipes, selectedFilter, searchQuery]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const orderId = `JE-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedOrderNumber(orderId);
    onClearCart();
  };

  return (
    <div
      className="relative min-h-screen bg-[#0b0c10] text-stone-100 flex flex-col overflow-x-hidden"
      dir={isEn ? 'ltr' : 'rtl'}
    >
      {/* Subtle Atmospheric Imperial Dragon Watermark Across Storefront */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.14] bg-cover bg-center"
        style={{ backgroundImage: `url('${DRAGON_BG_IMAGE}')` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#0b0c10]/70 via-[#0b0c10]/85 to-[#0b0c10]"
      />

      {/* Compact Mobile-First Sticky Storefront Header */}
      <header className="sticky top-0 z-30 bg-[#0b0c10]/95 backdrop-blur-md border-b border-amber-500/25 px-3 sm:px-6 py-2">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <BrandLogo variant="dark" compact />

          {/* Desktop Working Hours Banner */}
          <div className="hidden xl:flex items-center gap-2 text-[11px] text-stone-400">
            <span>{isEn ? 'Daily 12:00 – 01:00' : 'يومياً 12:00 – 01:00'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-300/90">
              {isEn ? 'Smart Chinese Cloud Kitchen & Sushi Bar' : 'مطعم صيني سحابي ذكي وبار سوشي'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{isEn ? '30 Min Thermal Delivery' : 'توصيل خلال 30 دقيقة'}</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-2.5 sm:px-3 bg-[#17191f] hover:bg-[#22252e] border border-stone-800 text-amber-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              title="تبديل اللغة EN / العربية"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'عربي' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-2.5 sm:px-3 bg-[#17191f] hover:bg-[#22252e] border border-amber-500/25 text-amber-200 text-xs font-medium rounded-xl transition-colors cursor-pointer"
              title={isEn ? 'QR Menu Code' : 'عرض رمز QR للمنيو'}
              aria-label="عرض رمز QR للمنيو"
            >
              <QrCode className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">QR</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setConfirmedOrderNumber(null);
                setIsCartOpen(true);
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 sm:px-3.5 bg-[#17191f] hover:bg-[#22252e] border border-amber-500/40 text-amber-300 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{isEn ? 'Cart' : 'السلة'}</span>
              <span className="font-mono-num text-white bg-red-700 px-1.5 py-0.5 rounded-md text-[11px]">
                {totalCartItems}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenPresentation}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold text-amber-200 hover:text-stone-950 hover:bg-amber-400 bg-[#17191f] border border-amber-500/35 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <Presentation className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {isEn ? 'Presentation' : 'العرض التقديمي'}
              </span>
              <span className="sm:hidden">{isEn ? 'Deck' : 'العرض'}</span>
            </button>

            <button
              type="button"
              onClick={onSwitchToAdmin}
              className="min-h-[44px] px-2.5 sm:px-3 text-[11px] sm:text-xs font-medium text-stone-300 hover:text-amber-300 bg-[#14161b] border border-stone-800 hover:border-amber-500/35 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <span className="hidden md:inline">
                {isEn ? 'Recipes & Costing' : 'ملفات الوصفات'}
              </span>
              <span className="md:hidden">{isEn ? 'Admin' : 'الملفات'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Imperial Dragon Hero Showcase */}
      <section className="relative z-10 border-b border-amber-500/20 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url('${DRAGON_BG_IMAGE}')` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] via-[#0b0c10]/75 to-[#0b0c10]/60"
        />

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-400">
              <span className="font-zh text-sm text-amber-300">京焰現代中餐與壽司吧</span>
              <span aria-hidden="true">·</span>
              <span>
                {isEn
                  ? 'Cairo Smart Cloud Kitchen · 60 Standardized Dishes'
                  : 'المطبخ الصيني السحابي الذكي وبار السوشي · 60 صنفاً'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight [text-wrap:balance]">
              {isEn ? (
                <>
                  Flaming Chinese Wok &amp; Artisanal Sushi{' '}
                  <span className="text-amber-400">Delivered Hot &amp; Crispy</span>
                </>
              ) : (
                <>
                  مطبخ صيني سحابي على لهب الووك{' '}
                  <span className="text-amber-400">وسوشي طازج يصلك ساخناً ومقرمشاً</span>
                </>
              )}
            </h1>

            <p className="text-xs sm:text-base text-stone-300 max-w-2xl leading-relaxed">
              {isEn
                ? 'Experience 72-hour glazed Peking duck, 18-fold Xiao Long Bao, Wagyu Kung Pao, and Youth-favorite Golden Dragon & Volcano Sushi Rolls engineered with standardized recipes.'
                : 'تجربة عصرية للشباب تجمع بين بط بكين الملمّع لمدة 72 ساعة، شياو لونغ باو بـ 18 طيّة، رولات السوشي المقرمشة، وباناكوتا بوبا السكر البني بتغليف حراري ذكي.'}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{isEn ? `Explore ${recipes.length} Dishes` : `استكشف المنيو (${recipes.length} صنفاً)`}</span>
              </button>
              <button
                type="button"
                onClick={onOpenPresentation}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 bg-[#16181f]/90 hover:bg-[#1f222c] border border-amber-500/40 text-amber-200 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <Presentation className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Back to Presentation' : 'العودة للعرض التقديمي'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-amber-500/35 shadow-[0_20px_50px_rgba(0,0,0,0.75)]">
              <DishImage
                src="/assets/aistudio/image_7e25aeb2.png"
                alt="أطباق توقيع جينغ وإمبر وسوشي التنين الذهبي"
                className="w-full h-52 sm:h-72"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 bg-gradient-to-t from-black/95 via-black/65 to-transparent">
                <div className="font-zh text-xs sm:text-sm text-amber-400 font-bold">
                  黃金神龍天婦羅壽司卷 · 北京脆皮烤鴨 · 和牛宮保
                </div>
                <div className="text-xs sm:text-sm font-bold text-white">
                  بط بكين الإمبراطوري وواغيو كونغ باو ورول التنين الذهبي
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Luxury Pillars Strip */}
      <section className="relative z-10 border-b border-stone-800/80 bg-[#0e1015]/90">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 text-xs">
          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#14171f]/80 border border-stone-800/80">
            <span className="font-mono-num text-amber-400 font-bold text-sm">01</span>
            <div>
              <div className="font-bold text-white">
                {isEn ? 'Wok Hei 380°C' : 'نكهة الووك الأصلية (380°م)'}
              </div>
              <div className="text-stone-400 text-[11px] mt-0.5">
                {isEn ? 'High-flame induction wok sear' : 'لهب تحريضي فوري يحفظ العصارة'}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#14171f]/80 border border-stone-800/80">
            <span className="font-mono-num text-amber-400 font-bold text-sm">02</span>
            <div>
              <div className="font-bold text-white">
                {isEn ? '18-Fold Dim Sum' : 'ديم سوم بـ 18 طيّة'}
              </div>
              <div className="text-stone-400 text-[11px] mt-0.5">
                {isEn ? 'Hand-pleated Xiao Long Bao' : 'شياو لونغ باو محضرة باليد'}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#14171f]/80 border border-stone-800/80">
            <span className="font-mono-num text-amber-400 font-bold text-sm">03</span>
            <div>
              <div className="font-bold text-white">
                {isEn ? 'Fresh Sushi Craft' : 'ركن السوشي والـ Poke'}
              </div>
              <div className="text-stone-400 text-[11px] mt-0.5">
                {isEn ? 'Dragon, Volcano & Crispy Rice' : 'سوشي تيمبورا وسالمون طازج للشباب'}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#14171f]/80 border border-stone-800/80">
            <span className="font-mono-num text-amber-400 font-bold text-sm">04</span>
            <div>
              <div className="font-bold text-white">
                {isEn ? 'Thermal Crisp Pack' : 'تغليف حراري مقرمش'}
              </div>
              <div className="text-stone-400 text-[11px] mt-0.5">
                {isEn ? 'Separated sauces · 30 min delivery' : 'فصل الصوصات لضمان القرمشة'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Signature Dishes Spotlight */}
      {selectedFilter === 'all' && !searchQuery.trim() && signatureDishes.length > 0 && (
        <section className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-8 pb-2 space-y-4">
          <div className="flex items-baseline justify-between border-b border-amber-500/25 pb-2.5">
            <div>
              <div className="font-zh text-sm sm:text-base text-amber-400 font-bold">
                主廚星級推薦招牌菜
              </div>
              <h2 className="text-lg sm:text-2xl font-bold text-white flex items-center gap-2 mt-0.5">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400 shrink-0" />
                <span>{isEn ? 'Signature Star Dishes' : 'أطباق التوقيع (الأعلى طلباً)'}</span>
              </h2>
            </div>
            <span className="text-xs text-amber-300 font-mono-num">
              ★ {signatureDishes.length} {isEn ? 'Stars' : 'اختيارات'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {signatureDishes.map((dish) => {
              const costing = calculateRecipeCosting(dish);
              return (
                <article
                  key={`sig-${dish.id}`}
                  className="bg-[#14161d]/95 border border-amber-500/35 hover:border-amber-400 rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 shadow-lg"
                >
                  <div className="relative">
                    <DishImage
                      src={dish.imageUrl}
                      alt={dish.nameAr}
                      className="w-full h-44 sm:h-48"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-amber-400 font-semibold">
                      <span>★ {dish.isSushi ? 'سوشي توقيع' : 'طبق توقيع نجم'}</span>
                      <span className="font-mono-num text-stone-400">
                        {dish.prepTimeMinutes + dish.cookTimeMinutes} {isEn ? 'min' : 'دقيقة'}
                      </span>
                    </div>

                    <div className="font-zh text-sm font-bold text-amber-300 mt-1.5 leading-snug">
                      {dish.nameZh}
                    </div>
                    <h3 className="text-base font-bold text-white leading-snug mt-0.5">
                      {isEn ? dish.nameEn : dish.nameAr}
                    </h3>
                    {!isEn && (
                      <p className="text-[11px] text-stone-400 mt-0.5" dir="ltr">
                        {dish.nameEn}
                      </p>
                    )}

                    <p className="text-xs text-stone-300 mt-2 leading-relaxed line-clamp-2 flex-1">
                      {dish.descriptionAr}
                    </p>

                    <div className="mt-3.5 pt-3 border-t border-stone-800/90 flex items-center justify-between gap-2">
                      <div className="text-base font-bold font-mono-num text-amber-300">
                        {formatNum(costing.sellingPrice, 0)} {dish.currency}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDetailDish(dish)}
                          className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-medium text-stone-200 hover:text-white bg-[#1e212b] hover:bg-[#2a2e3b] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Info className="w-3.5 h-3.5 shrink-0" />
                          <span>{isEn ? 'Details' : 'التفاصيل'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onAddToCart(dish)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                          <span>{isEn ? 'Add' : 'أضف للسلة'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter & Search Bar (Non-sticky on mobile to preserve viewport height; sticky on md+) */}
      <section
        id="qr-menu-catalog"
        ref={catalogAnchorRef}
        className="relative md:sticky md:top-[61px] z-20 bg-[#101218]/95 backdrop-blur-md border-y border-stone-800 px-3 sm:px-8 py-3 mt-6 scroll-mt-[61px]"
      >
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
            <button
              type="button"
              onClick={() => handleSelectFilter('all')}
              className={`min-h-[42px] px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFilter === 'all'
                  ? 'bg-amber-500 text-stone-950 shadow-sm scale-[1.02]'
                  : 'bg-[#1a1d26] text-stone-300 hover:text-white hover:bg-[#242834]'
              }`}
            >
              {isEn ? `All (${recipes.length})` : `الكل (${recipes.length})`}
            </button>

            <button
              type="button"
              onClick={() => handleSelectFilter('sushi')}
              className={`min-h-[42px] px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFilter === 'sushi'
                  ? 'bg-red-700 text-white shadow-sm scale-[1.02]'
                  : 'bg-[#1a1d26] text-amber-200 hover:bg-[#242834]'
              }`}
            >
              🍣 {isEn ? `Sushi Bar (${sushiCount})` : `ركن السوشي (${sushiCount})`}
            </button>

            <button
              type="button"
              onClick={() => handleSelectFilter('youth')}
              className={`min-h-[42px] px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFilter === 'youth'
                  ? 'bg-amber-500 text-stone-950 shadow-sm scale-[1.02]'
                  : 'bg-[#1a1d26] text-amber-200 hover:bg-[#242834]'
              }`}
            >
              🔥 {isEn ? `Youth Hits (${youthCount})` : `تريند الشباب (${youthCount})`}
            </button>

            {CATEGORY_LIST.map((cat) => {
              const count = recipes.filter((r) => r.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectFilter(cat.id)}
                  className={`min-h-[42px] px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedFilter === cat.id
                      ? 'bg-amber-500 text-stone-950 shadow-sm scale-[1.02]'
                      : 'bg-[#1a1d26] text-stone-300 hover:text-white hover:bg-[#242834]'
                  }`}
                >
                  {isEn ? cat.nameEn : cat.nameAr} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? 'Search Chinese, Arabic or dish...' : 'ابحث بالصيني أو العربي عن أي طبق...'}
              className="w-full min-h-[42px] pr-9 pl-3 py-2 text-xs sm:text-sm bg-[#1a1d26] border border-stone-700 rounded-xl text-white placeholder:text-stone-400 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </section>

      {/* Unified Signature-Style Bilingual Dish Cards Across All 6 Sections */}
      <main
        key={`${selectedFilter}-${searchQuery.trim()}`}
        className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-12 animate-je-fade-up"
      >
        {visibleSections.length === 0 ? (
          <div className="py-16 text-center border border-stone-800 rounded-2xl bg-[#13151a]/90">
            <p className="text-sm text-stone-400">
              {isEn ? 'No dishes match your search.' : 'لا توجد أصناف مطابقة لبحثك الحالي.'}
            </p>
          </div>
        ) : (
          visibleSections.map(({ category, items }) => (
            <section key={category.id} className="space-y-5 sm:space-y-6">
              {/* Section Header: Section Image + Chinese TOP + Arabic Directly Underneath */}
              <div className="flex items-end justify-between border-b border-amber-500/25 pb-3 gap-4">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <DishImage
                    src={SECTION_IMAGES[category.id]}
                    alt={category.nameAr}
                    className="w-16 h-12 sm:w-24 sm:h-16 rounded-xl border border-amber-500/35 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-zh text-base sm:text-lg font-bold text-amber-400 tracking-wide truncate">
                      {category.nameZh}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5 truncate">
                      {isEn ? category.nameEn : category.nameAr}
                    </h2>
                    <p className="text-xs text-stone-400 mt-0.5 truncate" dir="ltr">
                      {isEn ? category.nameAr : category.nameEn}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono-num text-amber-300/90 shrink-0">
                  {items.length} {isEn ? 'items' : 'صنفاً'}
                </span>
              </div>

              {/* Unified Signature Dish Card Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {items.map((dish, cardIdx) => {
                  const costing = calculateRecipeCosting(dish);
                  return (
                    <article
                      key={dish.id}
                      style={{ animationDelay: `${Math.min(cardIdx * 45, 270)}ms` }}
                      className="animate-je-card group bg-[#14161c]/95 border border-stone-800 hover:border-amber-500/50 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-[0_14px_34px_-12px_rgba(245,158,11,0.28)]"
                    >
                      <div className="relative overflow-hidden">
                        <DishImage
                          src={dish.imageUrl}
                          alt={dish.nameAr}
                          className="w-full h-48 sm:h-52 transition-transform duration-500 group-hover:scale-105"
                        />
                        {(dish.menuEngineeringClass === 'star' || dish.isSushi) && (
                          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-xs border border-amber-500/40 text-[11px] font-bold text-amber-300">
                            {dish.isSushi ? '🍣 سوشي' : '★ نجم التوقيع'}
                          </div>
                        )}
                      </div>

                      <div className="p-4 sm:p-5 flex-1 flex flex-col">
                        <div className="text-[11px] text-amber-400 font-medium flex flex-wrap items-center gap-1.5">
                          <span>{isEn ? category.nameEn : category.nameAr}</span>
                          {dish.isYouthTrend && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-300">تريند الشباب</span>
                            </>
                          )}
                          {dish.isSpicy && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-red-400 inline-flex items-center gap-0.5">
                                <Flame className="w-3 h-3" />
                                حار
                              </span>
                            </>
                          )}
                        </div>

                        {/* Chinese Name at Top + Arabic Directly Underneath */}
                        <div className="font-zh text-sm sm:text-base font-bold text-amber-300 mt-1.5 leading-snug">
                          {dish.nameZh}
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-white leading-snug mt-0.5">
                          {isEn ? dish.nameEn : dish.nameAr}
                        </h3>
                        <p className="text-[11px] text-stone-400 mt-0.5" dir="ltr">
                          {isEn ? dish.nameAr : dish.nameEn}
                        </p>

                        <p className="text-xs text-stone-300 mt-2.5 leading-relaxed line-clamp-2 flex-1">
                          {dish.descriptionAr}
                        </p>

                        <div className="mt-2.5 text-[11px] text-stone-400 flex items-center gap-2 truncate">
                          <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>{dish.prepTimeMinutes + dish.cookTimeMinutes} دقيقة</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{dish.texture}</span>
                        </div>

                        <div className="mt-3.5 pt-3 border-t border-stone-800/90 flex items-center justify-between gap-2.5">
                          <div className="text-base sm:text-lg font-bold font-mono-num text-amber-300">
                            {formatNum(costing.sellingPrice, 0)} {dish.currency}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setDetailDish(dish)}
                              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-medium text-stone-200 hover:text-white bg-[#1e212a] hover:bg-[#2a2e39] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Info className="w-3.5 h-3.5 shrink-0" />
                              <span>{isEn ? 'Details' : 'التفاصيل'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onAddToCart(dish)}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                              <span>{isEn ? 'Add' : 'أضف للسلة'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      {/* Luxury Storefront Footer */}
      <footer className="relative z-10 border-t border-stone-800 bg-[#090a0d] pt-8 pb-10 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <div className="flex items-center gap-3">
            <BrandLogo variant="dark" compact />
          </div>
          <div className="text-center sm:text-left space-y-1">
            <div className="font-zh text-amber-400/90">{projectInfo.restaurantNameZh}</div>
            <div>{projectInfo.kitchenType}</div>
            <div>جميع الأسعار شاملة الضريبة بالجنيه المصري (ج.م)</div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom-Sheet / Desktop Centered Dish Details Modal */}
      {detailDish && (
        <div
          className="animate-je-backdrop fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-je-modal-up w-full sm:max-w-xl bg-[#14161b] border-t sm:border border-amber-500/35 rounded-t-3xl sm:rounded-2xl overflow-hidden text-stone-100 shadow-2xl max-h-[90dvh] flex flex-col">
            <div className="relative">
              <DishImage
                src={detailDish.imageUrl}
                alt={detailDish.nameAr}
                className="w-full h-48 sm:h-56"
              />
              <button
                type="button"
                onClick={() => setDetailDish(null)}
                className="absolute top-3 left-3 w-11 h-11 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center cursor-pointer"
                title="إغلاق"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div>
                <div className="text-xs text-amber-400 font-medium">
                  {CATEGORY_STANDARDS[detailDish.category].nameAr}
                  {detailDish.isSignature ? ' · طبق توقيع JING & EMBER' : ''}
                  {detailDish.isSushi ? ' · سوشي طازج' : ''}
                </div>
                <div className="font-zh text-base font-bold text-amber-300 mt-1">
                  {detailDish.nameZh}
                </div>
                <h3 className="text-xl font-bold text-white mt-0.5">{detailDish.nameAr}</h3>
                <p className="text-xs text-stone-400" dir="ltr">
                  {detailDish.nameEn}
                </p>
              </div>

              <p className="text-sm text-stone-300 leading-relaxed">{detailDish.descriptionAr}</p>

              <div className="flex flex-wrap items-center gap-3 text-xs text-stone-300 py-3 border-y border-stone-800">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>التحضير والطهي: {detailDish.prepTimeMinutes + detailDish.cookTimeMinutes} دقيقة</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  وزن الحصة: {formatNum(detailDish.portionWeightGrams, 0)} جم
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <ChefHat className="w-3.5 h-3.5 text-amber-400" />
                  <span>وصفة قياسية معتمدة</span>
                </span>
              </div>

              <div className="space-y-1.5 text-xs bg-[#191c24] p-3 rounded-xl border border-stone-800">
                <div>
                  <strong className="text-amber-300">القوام والمذاق: </strong>
                  <span className="text-stone-300">{detailDish.texture}</span>
                </div>
                <div>
                  <strong className="text-amber-300">طريقة التقديم الحراري: </strong>
                  <span className="text-stone-300">{detailDish.platingAppearance}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-amber-300 mb-2">أبرز المكونات الطازجة:</h4>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-300">
                  {detailDish.ingredients.map((ing) => (
                    <span key={ing.id}>• {ing.name}</span>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-4">
                <div className="text-xl font-bold font-mono-num text-amber-300">
                  {formatNum(calculateRecipeCosting(detailDish).sellingPrice, 0)} {detailDish.currency}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(detailDish);
                    setDetailDish(null);
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm font-bold rounded-xl transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>أضف للسلة</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over / Mobile Full-Height Shopping Cart Drawer */}
      {isCartOpen && (
        <div className="animate-je-backdrop fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-end">
          <div className="animate-je-drawer-in w-full sm:max-w-md bg-[#121419] border-r border-stone-800 text-stone-100 h-full flex flex-col shadow-2xl">
            <div className="p-4 sm:p-5 border-b border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-400" />
                <h2 className="text-base font-bold">سلة الطلبات ({totalCartItems})</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="w-11 h-11 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 flex items-center justify-center cursor-pointer"
                aria-label="إغلاق السلة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {confirmedOrderNumber ? (
                <div className="p-6 bg-emerald-950/40 border border-emerald-700/40 rounded-2xl text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <h3 className="text-lg font-bold text-white">تم تأكيد طلبك بنجاح!</h3>
                  <p className="text-xs text-stone-300">
                    رقم الطلب:{' '}
                    <span className="font-mono-num font-bold text-amber-300">
                      {confirmedOrderNumber}
                    </span>
                  </p>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    بدأ طهاة جينغ وإمبر في تجهيز طلبك على نار الووك وتغليفه حرارياً للتوصيل السريع.
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-16 text-center text-sm text-stone-400 space-y-3">
                  <ShoppingBag className="w-10 h-10 mx-auto text-stone-600" />
                  <p>سلتك فارغة حالياً. استكشف الـ 60 صنفاً وأضف أطباقك المفضلة!</p>
                </div>
              ) : (
                <>
                  {cart.map(({ recipe, quantity }) => {
                    const price = calculateRecipeCosting(recipe).sellingPrice;
                    return (
                      <div
                        key={recipe.id}
                        className="p-3 bg-[#191c23] border border-stone-800 rounded-xl flex items-center gap-3"
                      >
                        <DishImage
                          src={recipe.imageUrl}
                          alt={recipe.nameAr}
                          className="w-16 h-16 rounded-lg shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-zh text-[11px] text-amber-400 truncate">
                            {recipe.nameZh}
                          </div>
                          <div className="text-xs font-bold text-white truncate">
                            {recipe.nameAr}
                          </div>
                          <div className="text-xs font-mono-num text-amber-300 mt-0.5">
                            {formatNum(price * quantity, 0)} {recipe.currency}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => onUpdateCartQty(recipe.id, -1)}
                              className="w-9 h-9 rounded-lg bg-stone-800 hover:bg-stone-700 flex items-center justify-center cursor-pointer"
                              aria-label="تقليل الكمية"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-mono-num w-6 text-center font-bold">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateCartQty(recipe.id, 1)}
                              className="w-9 h-9 rounded-lg bg-stone-800 hover:bg-stone-700 flex items-center justify-center cursor-pointer"
                              aria-label="زيادة الكمية"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveFromCart(recipe.id)}
                          className="w-10 h-10 flex items-center justify-center text-stone-500 hover:text-red-400 cursor-pointer"
                          aria-label="حذف الصنف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}

                  <div className="pt-4 border-t border-stone-800 space-y-3">
                    <h3 className="text-xs font-bold text-amber-300">بيانات التوصيل السحابي:</h3>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="الاسم الكامل"
                      className="w-full min-h-[44px] px-3 py-2 text-xs sm:text-sm bg-[#191c23] border border-stone-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="رقم الهاتف"
                      className="w-full min-h-[44px] px-3 py-2 text-xs sm:text-sm bg-[#191c23] border border-stone-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="العنوان بالتفصيل"
                      className="w-full min-h-[44px] px-3 py-2 text-xs sm:text-sm bg-[#191c23] border border-stone-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && !confirmedOrderNumber && (
              <div className="p-4 sm:p-5 border-t border-stone-800 bg-[#17191f] space-y-3">
                <div className="flex justify-between text-xs text-stone-400">
                  <span>المجموع الفرعي</span>
                  <span className="font-mono-num">{formatNum(cartSubtotal, 0)} ج.م</span>
                </div>
                <div className="flex justify-between text-xs text-stone-400">
                  <span>التوصيل الحراري (مجاني فوق 500 ج.م)</span>
                  <span className="font-mono-num">
                    {deliveryFee === 0 ? 'مجاني' : `${deliveryFee} ج.م`}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-amber-300 pt-2 border-t border-stone-800">
                  <span>الإجمالي</span>
                  <span className="font-mono-num">{formatNum(cartTotal, 0)} ج.م</span>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full min-h-[48px] py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-xl transition-colors cursor-pointer"
                >
                  تأكيد الطلب (الدفع عند الاستلام)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Standalone QR Code Modal */}
      {isQrModalOpen && (
        <div
          className="animate-je-backdrop fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-je-modal-up w-full max-w-sm bg-[#14161b] border border-amber-500/35 rounded-2xl p-6 text-center space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-amber-300">منيو QR الإلكتروني المستقل</span>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(false)}
                className="w-10 h-10 flex items-center justify-center text-stone-400 hover:text-white cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-white p-5 rounded-xl inline-block mx-auto">
              <svg viewBox="0 0 100 100" className="w-40 h-40 text-stone-950" aria-label="QR Code">
                <rect x="6" y="6" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="4" />
                <rect x="13" y="13" width="10" height="10" fill="currentColor" />
                <rect x="70" y="6" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="4" />
                <rect x="77" y="13" width="10" height="10" fill="currentColor" />
                <rect x="6" y="70" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="4" />
                <rect x="13" y="77" width="10" height="10" fill="currentColor" />
                <path
                  d="M38 10h6v6h-6zM50 10h6v12h-6zM62 16h6v6h-6zM38 24h12v6H38zM10 38h12v6H10zM28 38h10v10H28zM44 36h12v12H44zM64 38h10v6H64zM82 38h12v10H82zM10 52h6v12h-6zM24 54h14v6H24zM48 54h16v6H48zM70 50h10v12H70zM86 54h8v8h-8zM38 68h10v10H38zM56 66h12v6H56zM74 68h12v12H74zM40 84h16v8H40zM64 84h10v8H64zM82 84h12v8H82z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              يمسح العميل الرمز لفتح منيو <strong className="text-amber-300">JING &amp; EMBER</strong>{' '}
              المستقل (60 صنفاً بالصينية والعربية + ركن السوشي + السلة الفورية).
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full min-h-[44px] py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl cursor-pointer"
            >
              طباعة بطاقة QR
            </button>
          </div>
        </div>
      )}

      {/* Smooth Floating Scroll-to-Categories Quick Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToCatalog}
          className="no-print fixed bottom-22 right-4 sm:right-6 z-30 inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#181a21]/95 hover:bg-amber-500 text-amber-300 hover:text-stone-950 border border-amber-500/40 shadow-lg backdrop-blur-md text-xs font-bold transition-all duration-200 animate-je-fade-up cursor-pointer"
          title="العودة إلى أقسام المنيو"
        >
          <ArrowUp className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{isEn ? 'Categories' : 'أقسام المنيو'}</span>
        </button>
      )}
    </div>
  );
}
