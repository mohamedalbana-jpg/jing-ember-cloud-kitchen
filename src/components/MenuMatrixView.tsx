import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, FileText } from 'lucide-react';
import {
  CATEGORY_LIST,
  MenuCategoryId,
  ProjectInfo,
  Recipe,
  calculateRecipeCosting,
  formatCurrency,
  formatNum,
} from '../types/recipe';
import {
  exportCostingWorkbookToExcel,
  exportStandardRecipesToWord,
} from '../utils/exporters';
import { DishImage } from './DishImage';

interface MenuMatrixViewProps {
  recipes: Recipe[];
  projectInfo: ProjectInfo;
  onSelectRecipeForEdit: (id: string) => void;
}

export function MenuMatrixView({
  recipes,
  projectInfo,
  onSelectRecipeForEdit,
}: MenuMatrixViewProps) {
  const [filterCategory, setFilterCategory] = useState<'all' | MenuCategoryId>('all');
  const [banquetGuests, setBanquetGuests] = useState<number>(50);

  const enriched = useMemo(() => {
    return recipes.map((recipe) => ({
      recipe,
      costing: calculateRecipeCosting(recipe),
    }));
  }, [recipes]);

  const filtered = useMemo(() => {
    if (filterCategory === 'all') return enriched;
    return enriched.filter((item) => item.recipe.category === filterCategory);
  }, [enriched, filterCategory]);

  const totals = useMemo(() => {
    const count = filtered.length;
    if (count === 0) {
      return { avgFc: 0, avgMargin: 0, banquetCost: 0, banquetRevenue: 0, banquetProfit: 0 };
    }
    const avgFc =
      filtered.reduce((acc, x) => acc + x.costing.effectiveFoodCostPercent, 0) / count;
    const avgMargin =
      filtered.reduce((acc, x) => acc + x.costing.grossMarginPercent, 0) / count;
    const banquetCost = filtered.reduce(
      (acc, x) => acc + x.costing.costPerPlate * banquetGuests,
      0
    );
    const banquetRevenue = filtered.reduce(
      (acc, x) => acc + x.costing.sellingPrice * banquetGuests,
      0
    );
    return {
      avgFc,
      avgMargin,
      banquetCost,
      banquetRevenue,
      banquetProfit: banquetRevenue - banquetCost,
    };
  }, [filtered, banquetGuests]);

  const exportCsv = () => {
    const headers = [
      'Arabic Name',
      'English Name',
      'Category',
      'Servings',
      'Batch Cost',
      'Cost Per Plate',
      'Food Cost %',
      'Selling Price',
      'Gross Profit Per Plate',
      'Gross Margin %',
      'Currency',
    ];
    const rows = filtered.map(({ recipe, costing }) => [
      `"${recipe.nameAr.replace(/"/g, '""')}"`,
      `"${recipe.nameEn.replace(/"/g, '""')}"`,
      `"${costing.categoryStandard.nameEn}"`,
      recipe.servings,
      costing.totalBatchCost.toFixed(3),
      costing.costPerPlate.toFixed(3),
      costing.effectiveFoodCostPercent.toFixed(2),
      costing.sellingPrice.toFixed(2),
      costing.grossProfitPerPlate.toFixed(2),
      costing.grossMarginPercent.toFixed(1),
      recipe.currency,
    ]);
    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'menu-costing-matrix.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const primaryCurrency = filtered[0]?.recipe.currency || 'ج.م';

  return (
    <div className="space-y-6">
      {/* Hospitality 6-Section Benchmarks & Export Toolbar */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              مصفوفة تكلفة القائمة الـ 6 أقسام ونسب Food Cost القياسية
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              متابعة استيفاء الحد الأدنى لعدد الأصناف في كل ركن وتصدير حزمة الملفات (Word + Excel + CSV).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                void exportStandardRecipesToWord(
                  recipes,
                  projectInfo,
                  true,
                  'all-standard-recipes.doc'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>تصدير Word بالصور</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportCostingWorkbookToExcel(recipes, projectInfo, 'all-costing-sheets.xlsx')
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>تصدير Excel</span>
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تصدير CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORY_LIST.map((cat) => {
            const catItems = enriched.filter((x) => x.recipe.category === cat.id);
            const avgCatFc =
              catItems.length > 0
                ? catItems.reduce((s, x) => s + x.costing.effectiveFoodCostPercent, 0) /
                  catItems.length
                : 0;
            const isSelected = filterCategory === cat.id;
            const quotaMet = catItems.length >= cat.requiredCount;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilterCategory(isSelected ? 'all' : cat.id)}
                className={`text-right p-4 rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-teal-50 border-teal-700'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">{cat.nameAr}</span>
                  <span
                    className={`text-xs font-mono-num font-bold ${
                      quotaMet ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {catItems.length} / {cat.requiredCount} أصناف
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5" dir="ltr">
                  {cat.nameEn} F.C
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  <span className="font-mono-num font-bold text-teal-800">
                    القياسي: {cat.minFc}% – {cat.maxFc}%
                  </span>
                  <span className="font-mono-num text-slate-700">
                    المتوسط: {catItems.length > 0 ? `${formatNum(avgCatFc, 1)}%` : '—'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Banquet / Event Menu Batch Simulator */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">محاكي تكلفة المآدب والبوفيهات</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              احسب إجمالي التكلفة والعائد المتوقع عند تقديم الأصناف المعروضة لعدد محدد من الضيوف.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="banquet-guests" className="text-xs font-medium text-slate-700">
              عدد الضيوف / الأطباق لكل صنف:
            </label>
            <input
              id="banquet-guests"
              type="number"
              min={1}
              max={10000}
              value={banquetGuests}
              onChange={(e) => setBanquetGuests(Math.max(1, Number(e.target.value) || 1))}
              className="w-24 px-3 py-1.5 text-sm font-mono-num bg-slate-50 border border-slate-200 rounded-lg text-center focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-100">
          <div>
            <div className="text-xs text-slate-500">متوسط نسبة التكلفة (F.C %)</div>
            <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
              {formatNum(totals.avgFc, 1)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">إجمالي تكلفة التشغيل</div>
            <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
              {formatCurrency(totals.banquetCost, primaryCurrency, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">إجمالي المبيعات المتوقعة</div>
            <div className="text-lg font-bold font-mono-num text-teal-800 mt-0.5">
              {formatCurrency(totals.banquetRevenue, primaryCurrency, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">صافي الربح الإجمالي</div>
            <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
              {formatCurrency(totals.banquetProfit, primaryCurrency, 2)}
            </div>
          </div>
        </div>
      </section>

      {/* Menu Engineering Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            جدول مقارنة تسعير الأصناف ({filtered.length})
          </h2>
          {filterCategory !== 'all' && (
            <button
              type="button"
              onClick={() => setFilterCategory('all')}
              className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
            >
              عرض جميع الأقسام
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs font-semibold border-b border-slate-200">
                <th className="py-3 px-4 text-right">الصنف</th>
                <th className="py-3 px-3 text-right">القسم والنطاق</th>
                <th className="py-3 px-3 text-center">الأطباق</th>
                <th className="py-3 px-3 text-center">تكلفة الدفعة (+5%)</th>
                <th className="py-3 px-3 text-center">تكلفة الطبق</th>
                <th className="py-3 px-3 text-center">سعر البيع</th>
                <th className="py-3 px-3 text-center">F.C % الفعلية</th>
                <th className="py-3 px-3 text-center">المطابقة القياسية</th>
                <th className="py-3 px-3 text-center">ربح الطبق</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(({ recipe, costing }) => (
                <tr
                  key={recipe.id}
                  onClick={() => onSelectRecipeForEdit(recipe.id)}
                  className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <DishImage
                        src={recipe.imageUrl}
                        alt={recipe.nameAr}
                        className="w-11 h-9 rounded border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-zh text-[11px] font-semibold text-amber-800 truncate">
                          {recipe.nameZh}
                        </div>
                        <div className="font-semibold text-slate-900 truncate">{recipe.nameAr}</div>
                        <div className="text-xs text-slate-500 truncate" dir="ltr">
                          {recipe.nameEn}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs">
                    <div className="font-medium text-slate-800">{costing.categoryStandard.nameAr}</div>
                    <div className="font-mono-num text-slate-500">
                      {costing.categoryStandard.minFc}% – {costing.categoryStandard.maxFc}%
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center font-mono-num text-slate-700">
                    {recipe.servings}
                  </td>
                  <td className="py-3 px-3 text-center font-mono-num text-slate-700">
                    {formatCurrency(costing.totalBatchCost, recipe.currency, 2)}
                  </td>
                  <td className="py-3 px-3 text-center font-mono-num font-medium text-slate-900">
                    {formatCurrency(costing.costPerPlate, recipe.currency, 2)}
                  </td>
                  <td className="py-3 px-3 text-center font-mono-num font-bold text-teal-800">
                    {formatCurrency(costing.sellingPrice, recipe.currency, 2)}
                  </td>
                  <td className="py-3 px-3 text-center font-mono-num font-semibold text-slate-900">
                    {formatNum(costing.effectiveFoodCostPercent, 1)}%
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        costing.fcStatus === 'optimal' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {costing.fcStatus === 'optimal' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>مطابق للنطاق</span>
                        </>
                      ) : costing.fcStatus === 'high' ? (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>مرتفع عن الحد</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>أقل من الحد</span>
                        </>
                      )}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center font-mono-num font-semibold text-slate-900">
                    {formatCurrency(costing.grossProfitPerPlate, recipe.currency, 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
