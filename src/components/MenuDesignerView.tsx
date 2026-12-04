import { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Plus,
  Printer,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CATEGORY_LIST,
  DRAGON_BG_IMAGE,
  ProjectInfo,
  Recipe,
  calculateRecipeCosting,
  formatNum,
} from '../types/recipe';

interface MenuDesignerViewProps {
  recipes: Recipe[];
  projectInfo: ProjectInfo;
  onUpdateProjectInfo: (next: ProjectInfo) => void;
  onSelectRecipeForEdit: (id: string) => void;
}

export function MenuDesignerView({
  recipes,
  projectInfo,
  onUpdateProjectInfo,
  onSelectRecipeForEdit,
}: MenuDesignerViewProps) {
  const [newMemberName, setNewMemberName] = useState('');
  const [showDescriptions, setShowDescriptions] = useState(true);
  const [showChineseNames, setShowChineseNames] = useState(true);
  const [showEnglishNames, setShowEnglishNames] = useState(true);

  const addTeamMember = () => {
    const trimmed = newMemberName.trim();
    if (!trimmed) return;
    onUpdateProjectInfo({
      ...projectInfo,
      teamMembers: [...projectInfo.teamMembers, trimmed],
    });
    setNewMemberName('');
  };

  const removeTeamMember = (idx: number) => {
    onUpdateProjectInfo({
      ...projectInfo,
      teamMembers: projectInfo.teamMembers.filter((_, i) => i !== idx),
    });
  };

  const themeClasses = {
    ivory: {
      canvas: 'bg-[#fcfaf5] text-stone-900 border-stone-300',
      accentText: 'text-amber-900',
      zhText: 'text-red-800',
      sectionBorder: 'border-amber-900/20',
      priceText: 'text-amber-950',
      mutedText: 'text-stone-600',
    },
    bistro: {
      canvas: 'bg-[#0d0e13] text-stone-100 border-amber-500/35',
      accentText: 'text-amber-300',
      zhText: 'text-amber-400',
      sectionBorder: 'border-amber-500/25',
      priceText: 'text-amber-300',
      mutedText: 'text-stone-400',
    },
    sage: {
      canvas: 'bg-white text-slate-900 border-teal-200',
      accentText: 'text-teal-800',
      zhText: 'text-amber-700',
      sectionBorder: 'border-teal-700/20',
      priceText: 'text-teal-900',
      mutedText: 'text-slate-500',
    },
  }[projectInfo.menuTheme];

  const allQuotasMet = CATEGORY_LIST.every(
    (cat) => recipes.filter((r) => r.category === cat.id).length >= cat.requiredCount
  );

  return (
    <div className="space-y-6">
      {/* Project & Team Setup + Quota Checklist (Hidden in Print) */}
      <div className="no-print grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Team & Cuisine Settings */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h1 className="text-base font-bold text-slate-900">
                إعدادات المينيو وفريق العمل ونوع المطبخ
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                خصص بيانات المطعم، نوع المطبخ المستخدم، وأسماء فريق العمل قبل طباعة المينيو بصيغة PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>حفظ المينيو PDF / طباعة</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                اسم المطعم (بالصينية 中文)
              </label>
              <input
                type="text"
                value={projectInfo.restaurantNameZh}
                onChange={(e) =>
                  onUpdateProjectInfo({ ...projectInfo, restaurantNameZh: e.target.value })
                }
                className="font-zh w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                اسم المطعم (بالعربية)
              </label>
              <input
                type="text"
                value={projectInfo.restaurantNameAr}
                onChange={(e) =>
                  onUpdateProjectInfo({ ...projectInfo, restaurantNameAr: e.target.value })
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                اسم المطعم (بالإنجليزية)
              </label>
              <input
                type="text"
                dir="ltr"
                value={projectInfo.restaurantNameEn}
                onChange={(e) =>
                  onUpdateProjectInfo({ ...projectInfo, restaurantNameEn: e.target.value })
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                ممثل المجموعة (Team Representative)
              </label>
              <input
                type="text"
                value={projectInfo.representativeName}
                onChange={(e) =>
                  onUpdateProjectInfo({ ...projectInfo, representativeName: e.target.value })
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                نوع المطبخ المستخدم
              </label>
              <input
                type="text"
                value={projectInfo.kitchenType}
                onChange={(e) =>
                  onUpdateProjectInfo({ ...projectInfo, kitchenType: e.target.value })
                }
                placeholder="مثال: المطبخ الصيني الحديث وبار السوشي (مطبخ سحابي ذكي)"
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                تحت إشراف (افصل بين الأسماء بفاصلة أو ·)
              </label>
              <input
                type="text"
                value={(projectInfo.supervisors || ['دكتور أحمد أنور', 'دكتور مساعد ياسين']).join(' · ')}
                onChange={(e) =>
                  onUpdateProjectInfo({
                    ...projectInfo,
                    supervisors: e.target.value
                      .split(/[،,·]+/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>
          </div>

          {/* Team Members List */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-medium text-slate-600">أسماء أعضاء فريق العمل</label>
            <div className="flex flex-wrap gap-2">
              {projectInfo.teamMembers.map((member, idx) => (
                <div
                  key={`${member}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-800"
                >
                  <span>{member}</span>
                  <button
                    type="button"
                    onClick={() => removeTeamMember(idx)}
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    title="إزالة العضو"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTeamMember();
                  }
                }}
                placeholder="أضف اسم عضو جديد..."
                className="flex-1 max-w-xs min-h-[42px] px-3 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
              <button
                type="button"
                onClick={addTeamMember}
                className="inline-flex items-center gap-1 min-h-[42px] px-3.5 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة</span>
              </button>
            </div>
          </div>

          {/* Theme & Display Options */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-600">نمط التصميم:</span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    ['bistro', 'التنين الذهبي الداكن'],
                    ['ivory', 'كلاسيكي عاجي'],
                    ['sage', 'فندقي أبيض'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onUpdateProjectInfo({ ...projectInfo, menuTheme: key })}
                    className={`min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      projectInfo.menuTheme === key
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
              <label className="inline-flex items-center gap-1.5 cursor-pointer min-h-[36px]">
                <input
                  type="checkbox"
                  checked={showChineseNames}
                  onChange={(e) => setShowChineseNames(e.target.checked)}
                  className="accent-teal-700 w-4 h-4"
                />
                <span>الأسماء بالصينية</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer min-h-[36px]">
                <input
                  type="checkbox"
                  checked={showDescriptions}
                  onChange={(e) => setShowDescriptions(e.target.checked)}
                  className="accent-teal-700 w-4 h-4"
                />
                <span>وصف الأطباق</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer min-h-[36px]">
                <input
                  type="checkbox"
                  checked={showEnglishNames}
                  onChange={(e) => setShowEnglishNames(e.target.checked)}
                  className="accent-teal-700 w-4 h-4"
                />
                <span>الإنجليزية</span>
              </label>
            </div>
          </div>
        </section>

        {/* Required 6 Sections Quota Tracker */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">التحقق من شروط أقسام المينيو (6 أقسام)</h2>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                allQuotasMet ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {allQuotasMet ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>مكتمل ({recipes.length} صنفاً)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4" />
                  <span>يوجد أقسام ناقصة</span>
                </>
              )}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {CATEGORY_LIST.map((cat) => {
              const count = recipes.filter((r) => r.category === cat.id).length;
              const met = count >= cat.requiredCount;
              return (
                <div key={cat.id} className="py-2.5 flex items-center justify-between text-xs gap-2">
                  <div className="min-w-0">
                    <div className="font-zh text-[11px] text-amber-800">{cat.nameZh}</div>
                    <span className="font-semibold text-slate-900">{cat.nameAr}</span>
                    <span className="text-slate-400 mx-1.5">·</span>
                    <span className="text-slate-500" dir="ltr">
                      {cat.nameEn}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-num shrink-0">
                    <span className="text-slate-500 hidden sm:inline">
                      المطلوب ≥ {cat.requiredCount}
                    </span>
                    <span className={`font-bold ${met ? 'text-emerald-700' : 'text-amber-700'}`}>
                      ({count} / {cat.requiredCount})
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Printable Designed Menu Document */}
      <article
        className={`relative overflow-hidden print-only-container rounded-2xl border p-5 sm:p-8 md:p-12 shadow-xs transition-colors ${themeClasses.canvas}`}
      >
        {projectInfo.menuTheme === 'bistro' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15 bg-cover bg-center"
            style={{ backgroundImage: `url('${DRAGON_BG_IMAGE}')` }}
          />
        )}

        <div className="relative z-10">
          {/* Menu Cover / Masthead */}
          <header className={`text-center pb-7 mb-8 border-b ${themeClasses.sectionBorder}`}>
            <div className="flex justify-center mb-2.5">
              <UtensilsCrossed className={`w-7 h-7 stroke-[1.5] ${themeClasses.accentText}`} />
            </div>
            {showChineseNames && (
              <div className={`font-zh text-lg sm:text-xl font-bold mb-1 ${themeClasses.zhText}`}>
                {projectInfo.restaurantNameZh}
              </div>
            )}
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              {projectInfo.restaurantNameAr}
            </h2>
            <p className={`text-xs sm:text-sm uppercase tracking-[0.2em] mt-1.5 ${themeClasses.mutedText}`} dir="ltr">
              {projectInfo.restaurantNameEn}
            </p>
            <p className={`text-xs mt-2.5 ${themeClasses.mutedText}`}>{projectInfo.kitchenType}</p>
          </header>

          {/* 6 Menu Sections in Editorial 2-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-10">
            {CATEGORY_LIST.map((cat) => {
              const items = recipes.filter((r) => r.category === cat.id);
              return (
                <section key={cat.id} className="break-inside-avoid">
                  <div
                    className={`flex items-end justify-between pb-2.5 mb-4 border-b-2 ${themeClasses.sectionBorder}`}
                  >
                    <div>
                      {showChineseNames && (
                        <div className={`font-zh text-sm font-bold ${themeClasses.zhText}`}>
                          {cat.nameZh}
                        </div>
                      )}
                      <h3 className={`text-xl font-bold ${themeClasses.accentText}`}>
                        {cat.nameAr}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-medium tracking-wider uppercase ${themeClasses.mutedText}`}
                      dir="ltr"
                    >
                      {cat.nameEn}
                    </span>
                  </div>

                  {items.length === 0 ? (
                    <p className={`text-xs italic ${themeClasses.mutedText}`}>
                      لا توجد أصناف مضافة في هذا القسم بعد.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {items.map((dish) => {
                        const costing = calculateRecipeCosting(dish);
                        return (
                          <div
                            key={dish.id}
                            onClick={() => onSelectRecipeForEdit(dish.id)}
                            className="group cursor-pointer"
                            title="اضغط لتعديل الصنف أو تكلفته"
                          >
                            {showChineseNames && (
                              <div className={`font-zh text-xs font-bold ${themeClasses.zhText}`}>
                                {dish.nameZh}
                              </div>
                            )}
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="font-bold text-sm group-hover:underline">
                                {dish.nameAr}
                              </div>
                              <div
                                className={`flex-1 border-b border-dotted mx-2 opacity-30 ${themeClasses.sectionBorder}`}
                              />
                              <div
                                className={`font-mono-num font-bold text-sm shrink-0 ${themeClasses.priceText}`}
                              >
                                {formatNum(costing.sellingPrice, 0)} {dish.currency}
                              </div>
                            </div>

                            {showEnglishNames && (
                              <div className={`text-xs mt-0.5 ${themeClasses.mutedText}`} dir="ltr">
                                {dish.nameEn}
                              </div>
                            )}

                            {showDescriptions && dish.descriptionAr && (
                              <p className={`text-xs mt-1 leading-relaxed ${themeClasses.mutedText}`}>
                                {dish.descriptionAr}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* Menu Footer with Supervision & Team Attribution */}
          <footer
            className={`mt-10 pt-6 border-t text-center text-xs space-y-1.5 ${themeClasses.sectionBorder} ${themeClasses.mutedText}`}
          >
            <div>
              جميع الأسعار محسوبة وفق معايير تسعير قوائم الطعام الفندقية (Food Cost Engineering) بالجنيه المصري
            </div>
            <div className={`font-semibold ${themeClasses.accentText}`}>
              تحت إشراف:{' '}
              {(projectInfo.supervisors && projectInfo.supervisors.length > 0
                ? projectInfo.supervisors
                : ['دكتور أحمد أنور', 'دكتور مساعد ياسين']
              ).join(' · ')}
            </div>
            <div>
              ممثل المجموعة: {projectInfo.representativeName} · فريق العمل:{' '}
              {projectInfo.teamMembers.join(' · ')}
            </div>
          </footer>
        </div>
      </article>
    </div>
  );
}
