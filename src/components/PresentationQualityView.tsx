import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpLeft,
  Award,
  Briefcase,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Droplets,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  LayoutGrid,
  Maximize2,
  Megaphone,
  Minimize2,
  Printer,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CATEGORY_STANDARDS,
  DRAGON_BG_IMAGE,
  MenuEngineeringClass,
  ProjectInfo,
  Recipe,
  calculateRecipeCosting,
  formatNum,
} from '../types/recipe';
import {
  DEFAULT_SAUCES,
  SauceRecipe,
  calculateSauceCosting,
} from '../data/defaultSauces';
import {
  CLOUD_KITCHEN_ZONES,
  JOB_DESCRIPTIONS,
  MENU_SECTIONS_EXPLANATION,
} from '../data/kitchenOperations';
import { BrandLogo } from './BrandLogo';

interface PresentationQualityViewProps {
  recipes: Recipe[];
  sauces?: SauceRecipe[];
  projectInfo: ProjectInfo;
  standalone?: boolean;
  onSelectRecipeForEdit: (id: string) => void;
  onOpenQrMenu: () => void;
  onOpenAdmin?: () => void;
}

const MARKETING_IDEAS = [
  {
    title: '١. باقات "التنين والسوشي للشباب" (Combo Upsell Bundles)',
    detail:
      'باقة تجمع رول التنين الذهبي أو الواغيو كونغ باو مع أرز يانغتشو وباناكوتا بوبا السكر البني بسعر باقة جذاب يرفع متوسط الفاتورة 28% مع هامش ربح يتجاوز 65%.',
  },
  {
    title: '٢. منيو QR التفاعلي ثنائي اللغة (صيني/عربي) والطلب السحابي المباشر',
    detail:
      'تجربة طلب سريعة بالصور الواقعية والأسماء الصينية والعربية، مع تفاصيل القوام والمكونات وسلة طلب فورية توصل خلال 30 دقيقة.',
  },
  {
    title: '٣. تغليف ذكي يحمل رمز QR تفاعلي داخل كل أوردر',
    detail:
      'طباعة كود QR ذهبي على علبة الطعام الحرارية يمنح العميل تعليمات التسخين المثالية أو كوبون خصم 15% على الطلب الثاني خلال 7 أيام.',
  },
  {
    title: '٤. عرض "غداء الشركات السحابي" (Executive Bento Box)',
    detail:
      'صناديق بينتو متكاملة للشركات في التجمع والشيخ زايد تجمع بين طبق رئيسي + أرز + سلطة خيار سيشواني بتوصيل مجاني قبل 2 ظهراً.',
  },
  {
    title: '٥. محتوى "صوت النار والووك والسوشي تورتش" على تيك توك وريلز',
    detail:
      'لقطات قصيرة مدتها 12 ثانية لتحمير رول بركان الكابوريا باللهب وطهي الواغيو على نار 380°م لجذب فئة الشباب والطلاب.',
  },
  {
    title: '٦. نادي الولاء "أعضاء الإمبر الذهبيين" (Ember VIP)',
    detail:
      'نظام نقاط تلقائي يمنح العميل قطعة شياو لونغ باو أو موكي مانجو مجاناً عند الطلب الرابع لرفع معدل تكرار الشراء.',
  },
];

const CLASS_META: Record<
  MenuEngineeringClass,
  { labelAr: string; descAr: string; badgeColor: string }
> = {
  star: {
    labelAr: 'نجم (Star)',
    descAr: 'شعبية عالية + ربحية عالية',
    badgeColor: 'text-amber-800 bg-amber-50 border-amber-200',
  },
  plowhorse: {
    labelAr: 'حصان عمل (Plowhorse)',
    descAr: 'شعبية عالية + ربحية متوسطة',
    badgeColor: 'text-blue-800 bg-blue-50 border-blue-200',
  },
  puzzle: {
    labelAr: 'لغز (Puzzle)',
    descAr: 'ربحية عالية + يحتاج تسويقاً',
    badgeColor: 'text-teal-800 bg-teal-50 border-teal-200',
  },
  dog: {
    labelAr: 'ضعيف الأداء (Dog)',
    descAr: 'شعبية وربحية أقل — يُراجع',
    badgeColor: 'text-slate-700 bg-slate-100 border-slate-200',
  },
};

const SLIDES = [
  { id: 'cover', num: '01', title: 'الغلاف والأسامي' },
  { id: 'tech', num: '02', title: 'أقسام المطعم والمحطات' },
  { id: 'team', num: '03', title: 'الفريق والوصف الوظيفي' },
  { id: 'sauces', num: '04', title: 'الصوصات والتتبيلات (14)' },
  { id: 'calc', num: '05', title: 'العمليات الحسابية' },
  { id: 'matrix', num: '06', title: 'هندسة المنيو (Star)' },
  { id: 'marketing', num: '07', title: 'أفكار التسويق والشباب' },
] as const;

const COVER_AGENDA_ITEMS = [
  {
    slideIdx: 1,
    num: '02',
    label: 'شرح أقسام المطعم ومحطات المطبخ السحابي',
    summary: 'الأقسام الستة لقائمة الطعام (60 صنفاً) وتقسيم المحطات الخمس التشغيلية وجودة الووك والسوشي.',
    icon: ShieldCheck,
  },
  {
    slideIdx: 2,
    num: '03',
    label: 'هيكل الفريق والوصف الوظيفي لكل بوزيشن',
    summary: 'التوزيع الوظيفي الكامل لأعضاء الفريق الخمسة، المهام القياسية ومؤشرات الأداء (KPIs).',
    icon: Briefcase,
  },
  {
    slideIdx: 3,
    num: '04',
    label: 'الوصفات القياسية وتكاليف الصوصات الـ 14',
    summary: 'بطاقات تحضير وتكلفة كافة الصوصات والتتبيلات وزيت الفلفل المستخدمة في الأطباق.',
    icon: Droplets,
  },
  {
    slideIdx: 4,
    num: '05',
    label: 'العمليات الحسابية وتسعير الوصفات',
    summary: 'نموذج احتساب الخامات + 5% هالك توابل + التشغيل + هامش الربح لـ 60 طبقاً.',
    icon: Calculator,
  },
  {
    slideIdx: 5,
    num: '06',
    label: 'مصفوفة هندسة المنيو (Star)',
    summary: 'تحليل الربحية والشعبية وتصنيف الأطباق إلى Star و Plowhorse و Puzzle و Dog.',
    icon: TrendingUp,
  },
  {
    slideIdx: 6,
    num: '07',
    label: 'أفكار التسويق واستهداف الشباب',
    summary: 'باقات السوشي، منيو QR التفاعلي، غداء الشركات ومحتوى الريلز السريع.',
    icon: Megaphone,
  },
] as const;

export function PresentationQualityView({
  recipes,
  sauces = DEFAULT_SAUCES,
  projectInfo,
  standalone = false,
  onSelectRecipeForEdit,
  onOpenQrMenu,
  onOpenAdmin,
}: PresentationQualityViewProps) {
  const [viewMode, setViewMode] = useState<'slides' | 'full'>('slides');
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<'forward' | 'backward'>('forward');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [classFilter, setClassFilter] = useState<'all' | MenuEngineeringClass>('all');
  const [calcDishId, setCalcDishId] = useState<string>(recipes[0]?.id ?? '');
  const deckRef = useRef<HTMLDivElement | null>(null);

  const goToSlide = useCallback((nextIdx: number) => {
    setCurrentSlideIdx((prev) => {
      const clamped = Math.max(0, Math.min(SLIDES.length - 1, nextIdx));
      if (clamped !== prev) {
        setSlideDir(clamped > prev ? 'forward' : 'backward');
      }
      return clamped;
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (viewMode !== 'slides') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      // In RTL: Left arrow moves to next slide, Right arrow goes back
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(currentSlideIdx + 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(currentSlideIdx - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, currentSlideIdx, goToSlide]);

  const supervisors = useMemo(
    () =>
      projectInfo.supervisors && projectInfo.supervisors.length > 0
        ? projectInfo.supervisors
        : ['دكتور أحمد أنور', 'دكتور مساعد ياسين'],
    [projectInfo.supervisors]
  );

  const analyzed = useMemo(() => {
    return recipes.map((recipe) => ({
      recipe,
      costing: calculateRecipeCosting(recipe),
    }));
  }, [recipes]);

  const countsByClass = useMemo(() => {
    return {
      star: analyzed.filter((x) => x.recipe.menuEngineeringClass === 'star'),
      plowhorse: analyzed.filter((x) => x.recipe.menuEngineeringClass === 'plowhorse'),
      puzzle: analyzed.filter((x) => x.recipe.menuEngineeringClass === 'puzzle'),
      dog: analyzed.filter((x) => x.recipe.menuEngineeringClass === 'dog'),
    };
  }, [analyzed]);

  const topProfitDishes = useMemo(() => {
    return [...analyzed]
      .sort((a, b) => b.costing.netProfitPerPlate - a.costing.netProfitPerPlate)
      .slice(0, 6);
  }, [analyzed]);

  const visibleRows =
    classFilter === 'all'
      ? analyzed
      : analyzed.filter((x) => x.recipe.menuEngineeringClass === classFilter);

  const calcDish = useMemo(
    () => recipes.find((r) => r.id === calcDishId) ?? recipes[0],
    [recipes, calcDishId]
  );
  const calcCosting = useMemo(() => calculateRecipeCosting(calcDish), [calcDish]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && deckRef.current) {
      deckRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const activeSlideId = SLIDES[currentSlideIdx]?.id ?? 'cover';
  const showSection = (id: (typeof SLIDES)[number]['id']) =>
    viewMode === 'full' || activeSlideId === id;

  const progressPct = Math.round(((currentSlideIdx + 1) / SLIDES.length) * 100);
  const animClass =
    viewMode === 'full'
      ? 'animate-je-fade-up'
      : slideDir === 'forward'
        ? 'animate-je-slide-forward'
        : 'animate-je-slide-backward';

  return (
    <div
      ref={deckRef}
      className={
        standalone
          ? 'min-h-screen bg-[#07080b] text-stone-100 flex flex-col'
          : 'space-y-6 bg-slate-50'
      }
      dir="rtl"
    >
      {/* Standalone Keynote Header Bar (Shown when Presentation is the primary entry showcase) */}
      {standalone && (
        <header className="no-print sticky top-0 z-40 bg-[#08090d]/95 backdrop-blur-md border-b border-[#C9A24D]/25 px-3 sm:px-6 py-2.5">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-3 shrink-0">
              <BrandLogo variant="dark" compact />
              <div className="hidden lg:flex items-center gap-2 border-r border-white/10 pr-3 text-xs text-stone-400">
                <span className="font-mono-num text-[#C9A24D] font-bold">
                  {SLIDES[currentSlideIdx]?.num} / 0{SLIDES.length}
                </span>
                <span>·</span>
                <span className="text-stone-200 font-semibold">
                  {SLIDES[currentSlideIdx]?.title}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode((m) => (m === 'slides' ? 'full' : 'slides'))}
                className="hidden md:inline-flex items-center gap-1.5 min-h-[40px] px-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-stone-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <span>{viewMode === 'slides' ? 'عرض التقرير الكامل' : 'وضع الشرائح'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-stone-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#C9A24D]" />
                <span>PDF</span>
              </button>

              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 bg-[#15171e] hover:bg-[#1e212b] border border-white/15 hover:border-[#C9A24D]/40 text-stone-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#C9A24D] shrink-0" />
                  <span className="hidden sm:inline">ملفات الوصفات والتكاليف</span>
                  <span className="sm:hidden">الملفات</span>
                </button>
              )}

              {/* Prominent Standalone Button Separating the Interactive Menu */}
              <button
                type="button"
                onClick={onOpenQrMenu}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 sm:px-4 bg-gradient-to-l from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 text-xs sm:text-sm font-bold rounded-xl shadow-[0_6px_20px_rgba(245,158,11,0.28)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" />
                <span>دخول المنيو التفاعلي</span>
              </button>
            </div>
          </div>

          {/* Slim Slide Progress Bar */}
          {viewMode === 'slides' && (
            <div className="max-w-[1440px] mx-auto mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-amber-400 via-[#C9A24D] to-[#991B1B] transition-all duration-300 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </header>
      )}

      <div
        className={
          standalone
            ? 'flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 space-y-5'
            : 'space-y-6'
        }
      >
        {/* Presentation Slide Switcher Toolbar */}
        <div
          className={`no-print rounded-xl p-3 sm:p-4 space-y-3 border ${
            standalone
              ? 'bg-[#101218]/95 border-white/10 text-stone-100'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div
                className={`flex items-center gap-1 p-1 rounded-lg ${
                  standalone ? 'bg-black/45 border border-white/10' : 'bg-slate-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setViewMode('slides')}
                  className={`min-h-[36px] px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    viewMode === 'slides'
                      ? standalone
                        ? 'bg-[#C9A24D] text-stone-950'
                        : 'bg-slate-900 text-white'
                      : standalone
                        ? 'text-stone-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  وضع العرض التفاعلي (7 شرائح)
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('full')}
                  className={`min-h-[36px] px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    viewMode === 'full'
                      ? standalone
                        ? 'bg-[#C9A24D] text-stone-950'
                        : 'bg-slate-900 text-white'
                      : standalone
                        ? 'text-stone-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  عرض التقرير الكامل للطباعة
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleFullscreen}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                  standalone
                    ? 'bg-white/[0.06] hover:bg-white/[0.12] text-stone-200 border border-white/10'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>إنهاء ملء الشاشة</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>ملء الشاشة</span>
                  </>
                )}
              </button>

              {!standalone && (
                <>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>حفظ العرض PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenQrMenu}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                    <span>دخول المنيو التفاعلي</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Slide Switcher Strip */}
          {viewMode === 'slides' && (
            <div
              className={`flex items-center justify-between gap-2 pt-2 border-t ${
                standalone ? 'border-white/10' : 'border-slate-100'
              }`}
            >
              <button
                type="button"
                disabled={currentSlideIdx === 0}
                onClick={() => goToSlide(currentSlideIdx - 1)}
                className={`inline-flex items-center gap-1 min-h-[38px] px-3 disabled:opacity-35 text-xs font-bold rounded-lg cursor-pointer shrink-0 transition-colors ${
                  standalone
                    ? 'bg-white/[0.07] hover:bg-white/[0.14] text-stone-100'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
                <span className="hidden sm:inline">السابق</span>
              </button>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    className={`min-h-[34px] px-2.5 text-[11px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 ${
                      currentSlideIdx === idx
                        ? 'bg-amber-500 text-stone-950 shadow-xs'
                        : standalone
                          ? 'bg-white/[0.05] text-stone-300 hover:bg-white/[0.12] hover:text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {s.num}. {s.title}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={currentSlideIdx === SLIDES.length - 1}
                onClick={() => goToSlide(currentSlideIdx + 1)}
                className={`inline-flex items-center gap-1 min-h-[38px] px-3 disabled:opacity-35 text-xs font-bold rounded-lg cursor-pointer shrink-0 transition-colors ${
                  standalone
                    ? 'bg-white/[0.07] hover:bg-white/[0.14] text-stone-100'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                <span className="hidden sm:inline">التالي</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div
          key={`${viewMode}-${currentSlideIdx}`}
          className={`space-y-6 ${animClass} text-slate-900`}
        >
          {/* Slide 1: Gorilla-Marketing Executive Pitch Cover + Student Roster + Separated Menu CTA */}
          {showSection('cover') && (
            <section className="relative overflow-hidden bg-[#090a0e] text-stone-100 border border-[#C9A24D]/45 rounded-2xl p-5 sm:p-8 lg:p-10 shadow-2xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20 bg-cover bg-center"
                style={{ backgroundImage: `url('${DRAGON_BG_IMAGE}')` }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#991B1B]/30 via-[#090a0e]/88 to-[#090a0e]"
              />

              <div className="relative z-10 space-y-7">
                {/* Top Keynote Header Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div className="flex items-center gap-3.5">
                    <BrandLogo variant="dark" compact />
                    <div className="border-r border-white/15 pr-3.5 hidden sm:block">
                      <div className="font-zh text-sm text-[#C9A24D] font-bold">
                        {projectInfo.restaurantNameZh}
                      </div>
                      <div className="text-[11px] text-stone-400">
                        خطة عمل المطبخ الصيني والسوشي السحابي الذكي
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="px-3 py-1.5 rounded-lg bg-[#991B1B]/90 text-white border border-red-400/30">
                      PRESENTATION DECK · 01 / 07
                    </span>
                    <span className="px-3 py-1.5 rounded-lg bg-white/5 text-[#C9A24D] border border-[#C9A24D]/35">
                      {recipes.length} صنفاً قياسياً · {sauces.length} صوصاً وتتبيلة
                    </span>
                  </div>
                </div>

                {/* Hero Headline + Separated Menu CTA + Compact Metric Strip */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#C9A24D]">
                      <Layers className="w-4 h-4 shrink-0" />
                      <span>العرض التنفيذي للجودة وهندسة المنيو والتسويق السحابي</span>
                    </div>
                    <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.2]">
                      منظومة <span className="text-[#C9A24D]">JING &amp; EMBER</span>: المطبخ الصيني
                      والسوشي السحابي على لهب الووك والهندسة المالية
                    </h1>
                    <p className="text-xs sm:text-sm text-stone-300 max-w-3xl leading-relaxed">
                      مشروع تشغيلي ومالي متكامل يستهدف الشباب عبر{' '}
                      <strong className="text-white">{recipes.length} وصفة قياسية وتكلفة</strong> و{' '}
                      <strong className="text-[#C9A24D]">{sauces.length} صوصاً وتتبيلة</strong>{' '}
                      موزعة على 6 أقسام، مع شرح المحطات التشغيلية والوصف الوظيفي وهندسة المنيو
                      (Star)، ومنيو رقمي مستقل بالصور الواقعية.
                    </p>

                    {/* Primary Presentation Actions (Menu Separated Behind Clear CTA) */}
                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={onOpenQrMenu}
                        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 bg-gradient-to-l from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 text-xs sm:text-sm font-bold rounded-xl shadow-[0_10px_28px_rgba(245,158,11,0.3)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                      >
                        <UtensilsCrossed className="w-4 h-4 shrink-0" />
                        <span>دخول المنيو التفاعلي ({recipes.length} صنفاً)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setViewMode('slides');
                          goToSlide(1);
                        }}
                        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 bg-white/[0.07] hover:bg-white/[0.14] border border-[#C9A24D]/45 text-white text-xs sm:text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#C9A24D] shrink-0" />
                        <span>ابدأ تصفح شرائح العرض</span>
                        <ChevronLeft className="w-4 h-4 text-[#C9A24D]" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-4 grid grid-cols-2 gap-2.5 text-center">
                    <div className="p-3.5 rounded-xl bg-white/[0.04] border border-[#C9A24D]/35">
                      <div className="text-2xl font-bold font-mono-num text-[#C9A24D]">
                        {recipes.length}
                      </div>
                      <div className="text-[11px] text-stone-300 mt-0.5">وصفة قياسية وتكلفة</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/[0.04] border border-red-500/35">
                      <div className="text-2xl font-bold font-mono-num text-red-400">6</div>
                      <div className="text-[11px] text-stone-300 mt-0.5">أقسام متكاملة</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/[0.04] border border-emerald-500/35">
                      <div className="text-2xl font-bold font-mono-num text-emerald-400">
                        {countsByClass.star.length}
                      </div>
                      <div className="text-[11px] text-stone-300 mt-0.5">أطباق نجمية (Star)</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/15">
                      <div className="text-2xl font-bold font-mono-num text-white">5%</div>
                      <div className="text-[11px] text-stone-300 mt-0.5">معيار هالك التوابل</div>
                    </div>
                  </div>
                </div>

                {/* Academic Supervision & Student Roster Showcase */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 pt-3 border-t border-white/10">
                  <div className="lg:col-span-4 p-4 sm:p-5 rounded-xl bg-gradient-to-br from-[#991B1B]/35 to-[#991B1B]/15 border border-[#991B1B]/60 flex flex-col justify-center gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C9A24D]">
                      <GraduationCap className="w-4 h-4 shrink-0" />
                      <span>تحت إشراف</span>
                    </div>
                    <div className="space-y-1">
                      {supervisors.map((sup) => (
                        <div key={sup} className="text-sm sm:text-base font-bold text-white">
                          • {sup}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-8 p-4 sm:p-5 rounded-xl bg-white/[0.04] border border-[#C9A24D]/30 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#C9A24D]">
                        إعداد الطالبات ({projectInfo.teamMembers.length} أعضاء) — اضغط للوصف الوظيفي
                      </span>
                      <span className="text-stone-300">
                        ممثل المجموعة:{' '}
                        <strong className="text-white">{projectInfo.representativeName}</strong>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {projectInfo.teamMembers.map((member, idx) => {
                        const job = JOB_DESCRIPTIONS[idx];
                        return (
                          <button
                            key={`${member}-${idx}`}
                            type="button"
                            onClick={() => {
                              setViewMode('slides');
                              goToSlide(2);
                            }}
                            className="text-right px-3 py-2.5 rounded-xl bg-black/50 hover:bg-black/75 border border-white/10 hover:border-[#C9A24D]/60 transition-all cursor-pointer flex items-start gap-2.5"
                          >
                            <span className="w-6 h-6 rounded-lg bg-[#C9A24D]/20 text-[#C9A24D] font-mono-num text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold text-white truncate">
                                {member}
                              </div>
                              {job && (
                                <div className="text-[10px] text-stone-400 truncate mt-0.5">
                                  {job.titleAr}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Interactive Presentation Contents / Agenda Grid */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs sm:text-sm font-bold text-[#C9A24D] tracking-wide">
                      محتويات العرض التقديمي (اضغط على أي شريحة للانتقال الفوري)
                    </h2>
                    <span className="text-[11px] text-stone-400 font-mono-num hidden sm:inline">
                      يمكن التنقل بأسهم لوحة المفاتيح ◀ ▶
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {COVER_AGENDA_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.num}
                          type="button"
                          onClick={() => {
                            setViewMode('slides');
                            goToSlide(item.slideIdx);
                          }}
                          className="group text-right p-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-[#C9A24D]/60 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between gap-2.5"
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-[#991B1B]/85 text-white">
                                {item.num}
                              </span>
                              <Icon className="w-4 h-4 text-[#C9A24D]" />
                            </div>
                            <ArrowUpLeft className="w-4 h-4 text-stone-500 group-hover:text-[#C9A24D] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white group-hover:text-[#C9A24D] transition-colors">
                              {item.label}
                            </div>
                            <p className="text-[11px] text-stone-400 mt-1 leading-relaxed">
                              {item.summary}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

      {/* Slide 2: Restaurant Sections & Cloud Kitchen Operational Zones */}
      {showSection('tech') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <LayoutGrid className="w-5 h-5 text-teal-700" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                شرح أقسام المطعم الستة والمحطات التشغيلية للمطبخ السحابي (Cloud Kitchen Architecture)
              </h2>
              <p className="text-xs text-slate-500">
                هيكل تشغيل المطبخ وتدفق الإنتاج من الاستلام حتى التغليف الحراري والديسباتش
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              أولاً: شرح الأقسام الستة لقائمة الطعام ونطاق تكلفة الغذاء المعيارية (F.C %)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
              {MENU_SECTIONS_EXPLANATION.map((sec) => (
                <div
                  key={sec.num}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded bg-slate-900 text-amber-300">
                      {sec.num} · {sec.dishCountLabel}
                    </span>
                    <span className="font-mono-num text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
                      {sec.targetFcRange}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-900">{sec.titleAr}</div>
                  <p className="text-slate-600 leading-relaxed">{sec.descriptionAr}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              ثانياً: المحطات التشغيلية الخمس داخل المطبخ السحابي الذكي
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
              {CLOUD_KITCHEN_ZONES.map((zone) => (
                <div
                  key={zone.code}
                  className="p-4 bg-amber-50/40 border border-amber-200/80 rounded-xl space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[11px] font-bold text-red-900 bg-red-100 px-2 py-0.5 rounded">
                      {zone.code}
                    </span>
                    <span className="text-[11px] font-medium text-amber-900">{zone.tempAndSpecs}</span>
                  </div>
                  <div className="font-bold text-sm text-slate-900">{zone.zoneAr}</div>
                  <p className="text-slate-700 leading-relaxed">{zone.roleAr}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Slide 3: Team Structure & Complete Position Job Descriptions */}
      {showSection('team') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <Briefcase className="w-5 h-5 text-teal-700" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                هيكل فريق العمل والوصف الوظيفي التفصيلي لكل بوزيشن (Job Descriptions)
              </h2>
              <p className="text-xs text-slate-500">
                المسؤوليات التشغيلية والرقابية ومؤشرات الأداء (KPIs) لكل عضو في المنظومة
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="p-3.5 bg-red-50/70 border border-red-200 rounded-xl flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-red-800 shrink-0" />
              <span className="text-slate-700">تحت إشراف: </span>
              <strong className="text-red-900">{supervisors.join(' · ')}</strong>
            </div>
            <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl flex items-center justify-between gap-2">
              <div>
                <span className="text-slate-600">ممثل المجموعة: </span>
                <strong className="text-amber-950">{projectInfo.representativeName}</strong>
              </div>
              <span className="font-mono-num text-xs text-slate-600">
                {projectInfo.teamMembers.length} بوزيشن قيادي
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {JOB_DESCRIPTIONS.map((job, idx) => {
              const memberName = projectInfo.teamMembers[idx] || job.assignedMemberDefault;
              return (
                <div
                  key={job.positionCode}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-slate-900 text-amber-300 font-mono-num font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-bold text-sm text-slate-900">{job.titleAr}</div>
                        <div className="text-[11px] text-slate-500" dir="ltr">
                          {job.titleEn}
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 font-bold">
                      {memberName}
                    </span>
                  </div>

                  <div className="text-[11px] font-semibold text-teal-800">
                    المحطة: {job.station}
                  </div>
                  <p className="text-slate-700 leading-relaxed">{job.summaryAr}</p>

                  <ul className="space-y-1 text-slate-600 list-disc list-inside">
                    {job.responsibilities.map((resp, rIdx) => (
                      <li key={rIdx}>{resp}</li>
                    ))}
                  </ul>

                  <div className="pt-1.5 border-t border-slate-200 text-[11px] font-semibold text-emerald-800">
                    مؤشرات الأداء (KPIs): {job.kpis}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Slide 4: Master Sauces & Marinades Costing Matrix (14 Standardized Sauces) */}
      {showSection('sauces') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <Droplets className="w-5 h-5 text-amber-700" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                الوصفات القياسية وتكاليف الصوصات والتتبيلات الأساسية ({sauces.length} صوصاً وتتبيلة)
              </h2>
              <p className="text-xs text-slate-500">
                حساب تكلفة الدفعة المعيارية (1000 مللي) + هالك 5% وتكلفة كل حصة مستخدمة في الأطباق
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#9ab8b5] text-slate-950 font-bold">
                  <th className="py-2.5 px-2.5 text-center">#</th>
                  <th className="py-2.5 px-2.5 text-right">الصوص / التتبيلة</th>
                  <th className="py-2.5 px-2.5 text-center">التصنيف</th>
                  <th className="py-2.5 px-2.5 text-center">حجم الحصة</th>
                  <th className="py-2.5 px-2.5 text-center">تكلفة الدفعة (1 لتر)</th>
                  <th className="py-2.5 px-2.5 text-center">تكلفة الحصة</th>
                  <th className="py-2.5 px-2.5 text-right">الأطباق المستخدم بها</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sauces.map((sauce, idx) => {
                  const sc = calculateSauceCosting(sauce);
                  return (
                    <tr key={sauce.id} className="hover:bg-slate-50">
                      <td className="py-2 px-2.5 text-center font-mono-num">{idx + 1}</td>
                      <td className="py-2 px-2.5">
                        <div className="font-zh text-[11px] font-bold text-amber-800">
                          {sauce.nameZh}
                        </div>
                        <div className="font-bold text-slate-900">{sauce.nameAr}</div>
                      </td>
                      <td className="py-2 px-2.5 text-center whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                          {sauce.sauceType}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-center font-mono-num">
                        {sauce.portionMl} مللي
                      </td>
                      <td className="py-2 px-2.5 text-center font-mono-num font-bold text-teal-800">
                        {formatNum(sc.totalBatchCost, 2)} ج.م
                      </td>
                      <td className="py-2 px-2.5 text-center font-mono-num font-bold text-emerald-700">
                        {formatNum(sc.costPerServing, 2)} ج.م
                      </td>
                      <td className="py-2 px-2.5 text-slate-600">
                        {sauce.usedInDishes.join(' · ')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Slide 5: Interactive Step-by-Step Arithmetic Costing Slide */}
      {showSection('calc') && calcDish && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-teal-700" />
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  شريحة العمليات الحسابية خطوة بخطوة (Costing Formula Breakdown)
                </h2>
                <p className="text-xs text-slate-500">
                  اختر أي صنف من الـ {recipes.length} لعرض خطوات الحساب المالي الكاملة بالجنيه المصري.
                </p>
              </div>
            </div>

            <select
              value={calcDish.id}
              onChange={(e) => setCalcDishId(e.target.value)}
              className="min-h-[42px] px-3 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg font-semibold text-slate-900"
            >
              {recipes.map((r, i) => (
                <option key={r.id} value={r.id}>
                  {i + 1}. {r.nameAr} ({r.nameZh})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#9ab8b5] text-slate-900 font-bold">
                    <th className="py-2 px-2 text-center">#</th>
                    <th className="py-2 px-2 text-right">المكون</th>
                    <th className="py-2 px-2 text-center">الكمية</th>
                    <th className="py-2 px-2 text-center">تكلفة الوحدة</th>
                    <th className="py-2 px-2 text-center">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {calcDish.ingredients.map((ing, idx) => (
                    <tr key={ing.id}>
                      <td className="py-2 px-2 text-center font-mono-num">{idx + 1}</td>
                      <td className="py-2 px-2 font-medium">{ing.name}</td>
                      <td className="py-2 px-2 text-center font-mono-num">
                        {formatNum(ing.quantity, 2)} {ing.unit}
                      </td>
                      <td className="py-2 px-2 text-center font-mono-num">
                        {formatNum(ing.unitCost, 3)}
                      </td>
                      <td className="py-2 px-2 text-center font-mono-num font-bold">
                        {formatNum(ing.quantity * ing.unitCost, 3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                <span>1) مجموع تكلفة المكونات ({calcDish.servings} أطباق):</span>
                <strong className="font-mono-num">
                  {formatNum(calcCosting.ingredientsSubtotal, 3)} ج.م
                </strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                <span>2) إجمالي الدفعة بعد إضافة +{calcDish.spiceBufferPercent}% هالك وتوابل:</span>
                <strong className="font-mono-num">
                  {formatNum(calcCosting.totalBatchCost, 4)} ج.م
                </strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                <span>3) تكلفة خامات الطبق الواحد ÷ {calcDish.servings} أطباق:</span>
                <strong className="font-mono-num">
                  {formatNum(calcCosting.costPerPlate, 3)} ج.م
                </strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                <span>4) تكلفة التشغيل والتغليف الحراري للطبق:</span>
                <strong className="font-mono-num">
                  +{formatNum(calcCosting.operatingCostPerPlate, 1)} ج.م ={' '}
                  {formatNum(calcCosting.totalUnitCostWithOps, 2)} ج.م
                </strong>
              </div>
              <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-lg flex justify-between text-teal-950 font-bold">
                <span>
                  5) سعر البيع (Food Cost {formatNum(calcCosting.effectiveFoodCostPercent, 1)}%):
                </span>
                <span className="font-mono-num text-base">
                  {formatNum(calcCosting.sellingPrice, 2)} ج.م
                </span>
              </div>
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg flex justify-between text-emerald-950 font-bold">
                <span>6) صافي الربح للطبق الواحد بعد التشغيل:</span>
                <span className="font-mono-num text-base">
                  +{formatNum(calcCosting.netProfitPerPlate, 2)} ج.م (
                  {formatNum(calcCosting.netMarginPercent, 1)}%)
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Slide 6: Menu Engineering Matrix */}
      {showSection('matrix') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-teal-700" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  تحليل هندسة المنيو (Menu Engineering) — الـ {recipes.length} صنفاً
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                تصنيف الأطباق وفق مصفوفة الربحية والشعبية وتحديد نقاط القوة والضعف لكل طبق.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(['star', 'plowhorse', 'puzzle', 'dog'] as const).map((cls) => {
              const meta = CLASS_META[cls];
              const items = countsByClass[cls];
              const active = classFilter === cls;
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setClassFilter(active ? 'all' : cls)}
                  className={`text-right p-4 rounded-xl border transition-colors cursor-pointer ${
                    active ? 'ring-2 ring-teal-700 bg-slate-50' : 'bg-slate-50/70 hover:bg-slate-100'
                  } border-slate-200`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{meta.labelAr}</span>
                    <span className="text-lg font-bold font-mono-num text-teal-800">
                      {items.length}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{meta.descAr}</div>
                </button>
              );
            })}
          </div>

          <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
              <Award className="w-4 h-4 text-amber-700" />
              <span>الأصناف المتوقع لها تحقيق أعلى ربحية نقدية للمطعم (صافي الربح للطبق بعد التشغيل)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {topProfitDishes.map(({ recipe, costing }) => (
                <div
                  key={recipe.id}
                  onClick={() => onSelectRecipeForEdit(recipe.id)}
                  className="bg-white border border-amber-200/80 rounded-lg p-3 cursor-pointer hover:border-amber-500 transition-colors"
                >
                  <div className="font-zh text-[11px] font-bold text-amber-800 truncate">
                    {recipe.nameZh}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">{recipe.nameAr}</span>
                    <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs font-mono-num">
                    <span className="text-slate-500">
                      سعر البيع: {formatNum(costing.sellingPrice, 0)} ج.م
                    </span>
                    <span className="font-bold text-emerald-700">
                      صافي الربح: +{formatNum(costing.netProfitPerPlate, 1)} ج.م
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <th className="py-3 px-3 text-right">الصنف</th>
                  <th className="py-3 px-3 text-right">التصنيف</th>
                  <th className="py-3 px-3 text-center">التكلفة + التشغيل</th>
                  <th className="py-3 px-3 text-center">سعر البيع</th>
                  <th className="py-3 px-3 text-center">صافي الربح</th>
                  <th className="py-3 px-3 text-right min-w-[180px]">نقاط القوة</th>
                  <th className="py-3 px-3 text-right min-w-[180px]">نقاط الضعف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRows.map(({ recipe, costing }) => {
                  const meta = CLASS_META[recipe.menuEngineeringClass];
                  return (
                    <tr
                      key={recipe.id}
                      onClick={() => onSelectRecipeForEdit(recipe.id)}
                      className="hover:bg-slate-50 cursor-pointer"
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-zh text-[11px] text-amber-800">{recipe.nameZh}</div>
                        <div className="font-bold text-slate-900">{recipe.nameAr}</div>
                        <div className="text-[11px] text-slate-500">
                          {CATEGORY_STANDARDS[recipe.category].nameAr}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${meta.badgeColor}`}>
                          {meta.labelAr}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono-num">
                        {formatNum(costing.totalUnitCostWithOps, 1)} ج.م
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono-num font-bold text-slate-900">
                        {formatNum(costing.sellingPrice, 0)} ج.م
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono-num font-bold text-emerald-700">
                        +{formatNum(costing.netProfitPerPlate, 1)} ج.م ({formatNum(costing.netMarginPercent, 0)}%)
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{recipe.strengths}</td>
                      <td className="py-2.5 px-3 text-slate-600">{recipe.weaknesses}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Slide 7: Cloud Kitchen Innovative Marketing Ideas */}
      {showSection('marketing') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-teal-700" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                أفكار تسويقية مبتكرة لزيادة مبيعات المطعم الصيني السحابي واستهداف الشباب (JING &amp; EMBER)
              </h2>
            </div>

            <button
              type="button"
              onClick={onOpenQrMenu}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>دخول المنيو التفاعلي الآن</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MARKETING_IDEAS.map((idea) => (
              <div
                key={idea.title}
                className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
              >
                <h3 className="text-sm font-bold text-slate-900">{idea.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{idea.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}
        </div>
      </div>

      {/* Floating Bottom Pitch-Deck Control Dock (Slides Mode) */}
      {standalone && viewMode === 'slides' && (
        <div className="no-print fixed bottom-4 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto bg-[#0d0f15]/95 backdrop-blur-md border border-[#C9A24D]/40 rounded-2xl px-3 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.65)] flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={currentSlideIdx === 0}
              onClick={() => goToSlide(currentSlideIdx - 1)}
              className="inline-flex items-center gap-1 min-h-[38px] px-3 bg-white/[0.08] hover:bg-white/[0.16] disabled:opacity-30 text-stone-100 text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
              <span>السابق</span>
            </button>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  title={`${s.num}. ${s.title}`}
                  className={`min-h-[32px] px-2.5 text-[11px] font-mono-num font-bold rounded-lg transition-all cursor-pointer shrink-0 ${
                    currentSlideIdx === idx
                      ? 'bg-amber-500 text-stone-950 scale-105'
                      : 'bg-white/[0.06] text-stone-300 hover:bg-white/[0.14]'
                  }`}
                >
                  {s.num}
                </button>
              ))}
            </div>

            {currentSlideIdx < SLIDES.length - 1 ? (
              <button
                type="button"
                onClick={() => goToSlide(currentSlideIdx + 1)}
                className="inline-flex items-center gap-1 min-h-[38px] px-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <span>التالي</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenQrMenu}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span>دخول المنيو</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
