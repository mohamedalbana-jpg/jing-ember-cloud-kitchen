import { useState } from 'react';
import { ArrowRight, FileSpreadsheet, FileText, Printer } from 'lucide-react';
import {
  CATEGORY_LIST,
  MenuCategoryId,
  ProjectInfo,
  Recipe,
  calculateRecipeCosting,
  formatNum,
} from '../types/recipe';
import {
  exportCostingWorkbookToExcel,
  exportStandardRecipesToWord,
} from '../utils/exporters';
import { DishImage } from './DishImage';

interface DualSheetPreviewProps {
  recipe: Recipe;
  allRecipes: Recipe[];
  projectInfo: ProjectInfo;
  onBackToEditor: () => void;
}

type SheetViewMode = 'both' | 'standard' | 'costing';
type SheetScope = 'current' | 'category' | 'all';

function SingleRecipeSheets({
  recipe,
  indexNumber,
  viewMode,
}: {
  recipe: Recipe;
  indexNumber?: number;
  viewMode: SheetViewMode;
}) {
  const costing = calculateRecipeCosting(recipe);

  return (
    <div
      className={`grid gap-6 ${
        viewMode === 'both'
          ? 'grid-cols-1 xl:grid-cols-2 print-sheet-grid'
          : 'grid-cols-1 max-w-4xl mx-auto'
      }`}
    >
      {/* Sheet 1: Standard Recipe */}
      {(viewMode === 'both' || viewMode === 'standard') && (
        <article className="print-sheet-card bg-white border border-slate-300 rounded-lg p-6 shadow-xs text-slate-900">
          <header className="text-center mb-4">
            <h2 className="text-xl font-bold text-[#3f7a74] tracking-tight" dir="ltr">
              Standard Recipe {indexNumber ? `#${indexNumber}` : ''}
            </h2>
          </header>

          {/* Dish Header Block */}
          <div className="grid grid-cols-12 gap-4 items-center mb-4">
            <div className="col-span-7 sm:col-span-8 space-y-2 text-xs">
              <div className="text-center border-b border-slate-200 pb-2">
                <div className="text-slate-500 font-medium">اسم الصنف</div>
                <div className="font-zh text-xs font-bold text-amber-800 mt-0.5">{recipe.nameZh}</div>
                <div className="font-bold text-sm text-slate-900 mt-0.5">{recipe.nameAr}</div>
                <div className="font-semibold text-xs text-slate-700 mt-0.5" dir="ltr">
                  {recipe.nameEn}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 text-center pt-1">
                <div className="font-semibold text-slate-700">وقت التحضير</div>
                <div className="font-mono-num text-slate-900">{recipe.prepTimeMinutes} دقيقة</div>

                <div className="font-semibold text-slate-700">وقت الطهي</div>
                <div className="font-mono-num text-slate-900">{recipe.cookTimeMinutes} دقيقة</div>

                <div className="font-semibold text-slate-700">عدد الأطباق</div>
                <div className="font-mono-num text-slate-900">{recipe.servings} أطباق</div>

                <div className="font-semibold text-slate-700">وزن الحصة</div>
                <div className="font-mono-num text-slate-900">
                  {formatNum(recipe.portionWeightGrams, 1)} جم
                </div>
              </div>
            </div>

            <div className="col-span-5 sm:col-span-4">
              <DishImage
                src={recipe.imageUrl}
                alt={recipe.nameAr}
                className="w-full h-32 rounded border border-slate-300"
              />
            </div>
          </div>

          {/* Station Chef, Tools, Appearance & Texture */}
          <div className="mb-3 p-2.5 bg-slate-50 border border-slate-300 rounded text-xs space-y-1.5 leading-relaxed">
            <div>
              <span className="font-bold text-slate-800">الشيف المسؤول: </span>
              <span className="text-slate-700">{recipe.responsibleChef || 'شيف القسم المختص'}</span>
            </div>
            <div>
              <span className="font-bold text-slate-800">المعدات والأدوات المستخدمة: </span>
              <span className="text-slate-700">
                {recipe.tools.length > 0 ? recipe.tools.join(' · ') : 'أدوات المطبخ القياسية'}
              </span>
            </div>
            <div>
              <span className="font-bold text-slate-800">الشكل النهائي للتقديم: </span>
              <span className="text-slate-700">{recipe.platingAppearance}</span>
            </div>
            <div>
              <span className="font-bold text-slate-800">قوام الطبق: </span>
              <span className="text-slate-700">{recipe.texture}</span>
            </div>
          </div>

          {/* Standard Recipe Table with Numbered Ingredients */}
          <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse border border-slate-400">
            <thead>
              <tr className="bg-[#9ab8b5] text-slate-900 font-bold">
                <th className="py-2 px-1.5 border border-slate-400 text-center w-8">م</th>
                <th className="py-2 px-2 border border-slate-400 text-center w-[22%]">المكونات</th>
                <th className="py-2 px-2 border border-slate-400 text-center w-[11%]">الكمية</th>
                <th className="py-2 px-2 border border-slate-400 text-center w-[11%]">الوحدة</th>
                <th className="py-2 px-3 border border-slate-400 text-center min-w-[190px]">طريقة التحضير</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const rowCount = Math.max(recipe.ingredients.length, 1);
                return Array.from({ length: rowCount }).map((_, idx) => {
                  const ing = recipe.ingredients[idx];
                  return (
                    <tr key={ing?.id ?? `empty-${idx}`}>
                      <td className="py-2 px-1.5 border border-slate-400 text-center font-mono-num text-slate-600">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-2 border border-slate-400 text-center font-medium">
                        {ing ? ing.name : '—'}
                      </td>
                      <td className="py-2 px-2 border border-slate-400 text-center font-mono-num">
                        {ing ? formatNum(ing.quantity, 3) : '—'}
                      </td>
                      <td className="py-2 px-2 border border-slate-400 text-center">
                        {ing ? ing.unit : '—'}
                      </td>
                      {idx === 0 && (
                        <td
                          rowSpan={rowCount}
                          className="p-3 border border-slate-400 align-top text-right leading-relaxed"
                        >
                          {recipe.steps.length === 0 ? (
                            <span className="text-slate-400">لم تُضف خطوات التحضير.</span>
                          ) : (
                            <ol className="space-y-1.5 list-none">
                              {recipe.steps.map((step, sIdx) => (
                                <li key={`s-${sIdx}`} className="flex items-start gap-1.5">
                                  <span className="font-mono-num font-bold shrink-0">
                                    {sIdx + 1}.
                                  </span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ol>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
          </div>
        </article>
      )}

      {/* Sheet 2: Costing Sheet */}
      {(viewMode === 'both' || viewMode === 'costing') && (
        <article className="print-sheet-card bg-white border border-slate-300 rounded-lg p-6 shadow-xs text-slate-900">
          <header className="text-center mb-4">
            <h2 className="text-xl font-bold text-[#3f7a74] tracking-tight" dir="ltr">
              Costing Sheet {indexNumber ? `#${indexNumber}` : ''}
            </h2>
          </header>

          {/* Dish Header Block */}
          <div className="grid grid-cols-12 gap-4 items-center mb-4">
            <div className="col-span-7 sm:col-span-8 space-y-2 text-xs">
              <div className="text-center border-b border-slate-200 pb-2">
                <div className="text-slate-500 font-medium">اسم الصنف</div>
                <div className="font-zh text-xs font-bold text-amber-800 mt-0.5">{recipe.nameZh}</div>
                <div className="font-bold text-sm text-slate-900 mt-0.5">{recipe.nameAr}</div>
                <div className="font-semibold text-xs text-slate-700 mt-0.5" dir="ltr">
                  {recipe.nameEn}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 text-center pt-1">
                <div className="font-semibold text-slate-700">وقت التحضير</div>
                <div className="font-mono-num text-slate-900">{recipe.prepTimeMinutes} دقيقة</div>

                <div className="font-semibold text-slate-700">وقت الطهي</div>
                <div className="font-mono-num text-slate-900">{recipe.cookTimeMinutes} دقيقة</div>

                <div className="font-semibold text-slate-700">عدد الأطباق</div>
                <div className="font-mono-num text-slate-900">{recipe.servings} أطباق</div>

                <div className="font-semibold text-slate-700">وزن الحصة</div>
                <div className="font-mono-num text-slate-900">
                  {formatNum(recipe.portionWeightGrams, 1)} جم
                </div>
              </div>
            </div>

            <div className="col-span-5 sm:col-span-4">
              <DishImage
                src={recipe.imageUrl}
                alt={recipe.nameAr}
                className="w-full h-32 rounded border border-slate-300"
              />
            </div>
          </div>

          {/* Costing Table */}
          <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse border border-slate-400">
            <thead>
              <tr className="bg-[#9ab8b5] text-slate-900 font-bold">
                <th className="py-2 px-1.5 border border-slate-400 text-center w-8">م</th>
                <th className="py-2 px-2 border border-slate-400 text-center">المكونات</th>
                <th className="py-2 px-2 border border-slate-400 text-center">الكمية</th>
                <th className="py-2 px-2 border border-slate-400 text-center">الوحدة</th>
                <th className="py-2 px-2 border border-slate-400 text-center">تكلفة الوحدة</th>
                <th className="py-2 px-2 border border-slate-400 text-center">التكلفة الإجمالية</th>
              </tr>
            </thead>
            <tbody>
              {recipe.ingredients.map((ing, idx) => {
                const rowTotal = (Number(ing.quantity) || 0) * (Number(ing.unitCost) || 0);
                return (
                  <tr key={ing.id}>
                    <td className="py-2 px-1.5 border border-slate-400 text-center font-mono-num text-slate-600">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-2 border border-slate-400 text-center font-medium">
                      {ing.name}
                    </td>
                    <td className="py-2 px-2 border border-slate-400 text-center font-mono-num">
                      {formatNum(ing.quantity, 3)}
                    </td>
                    <td className="py-2 px-2 border border-slate-400 text-center">{ing.unit}</td>
                    <td className="py-2 px-2 border border-slate-400 text-center font-mono-num">
                      {formatNum(ing.unitCost, 4)}
                    </td>
                    <td className="py-2 px-2 border border-slate-400 text-center font-mono-num font-semibold">
                      {formatNum(rowTotal, 4)}
                    </td>
                  </tr>
                );
              })}

              <tr className="bg-slate-50 font-bold">
                <td colSpan={5} className="py-2 px-3 border border-slate-400 text-center">
                  الإجمالي (مجموع المكونات)
                </td>
                <td className="py-2 px-2 border border-slate-400 text-center font-mono-num">
                  {formatNum(costing.ingredientsSubtotal, 4)}
                </td>
              </tr>

              <tr>
                <td colSpan={2} className="py-2 px-2.5 border border-slate-400 text-center font-bold bg-[#e7efee]">
                  إجمالي تكلفة الأطباق (+{recipe.spiceBufferPercent}%) =
                </td>
                <td colSpan={4} className="py-2 px-3 border border-slate-400 text-center font-mono-num font-bold">
                  {formatNum(costing.totalBatchCost, 4)} {recipe.currency}
                </td>
              </tr>

              <tr>
                <td colSpan={2} className="py-2 px-2.5 border border-slate-400 text-center font-bold bg-[#e7efee]">
                  تكلفة الطبق (خامات + تشغيل) =
                </td>
                <td colSpan={4} className="py-2 px-3 border border-slate-400 text-center">
                  <span className="font-mono-num">
                    خامات {formatNum(costing.costPerPlate, 3)} + تشغيل{' '}
                    {formatNum(costing.operatingCostPerPlate, 1)} ={' '}
                    <strong>
                      {formatNum(costing.totalUnitCostWithOps, 3)} {recipe.currency}
                    </strong>
                  </span>
                </td>
              </tr>

              <tr>
                <td colSpan={2} className="py-2 px-2.5 border border-slate-400 text-center font-bold bg-[#e7efee]">
                  سعر البيع وهامش الربح =
                </td>
                <td colSpan={4} className="py-2 px-3 border border-slate-400 text-center">
                  <div className="font-mono-num font-bold text-sm text-[#2d5d58]">
                    سعر البيع: {formatNum(costing.sellingPrice, 2)} {recipe.currency} · F.C{' '}
                    {formatNum(costing.effectiveFoodCostPercent, 1)}%
                  </div>
                  <div className="text-[11px] font-mono-num text-slate-700 mt-0.5">
                    صافي ربح الطبق: {formatNum(costing.netProfitPerPlate, 2)} {recipe.currency} (
                    {formatNum(costing.netMarginPercent, 1)}%)
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          </div>
        </article>
      )}
    </div>
  );
}

export function DualSheetPreview({
  recipe,
  allRecipes,
  projectInfo,
  onBackToEditor,
}: DualSheetPreviewProps) {
  const [viewMode, setViewMode] = useState<SheetViewMode>('both');
  const [scope, setScope] = useState<SheetScope>('current');
  const [selectedCat, setSelectedCat] = useState<MenuCategoryId>(recipe.category);
  const [isExportingWord, setIsExportingWord] = useState(false);

  const recipesToRender =
    scope === 'all'
      ? allRecipes
      : scope === 'category'
        ? allRecipes.filter((r) => r.category === selectedCat)
        : [recipe];

  const handleExportWord = async () => {
    if (isExportingWord) return;
    setIsExportingWord(true);
    try {
      await exportStandardRecipesToWord(
        recipesToRender,
        projectInfo,
        true,
        scope === 'all'
          ? 'jing-ember-all-60-recipes.doc'
          : `${recipe.id}-standard-recipe.doc`
      );
    } finally {
      setIsExportingWord(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Controls & Export Bar (Hidden in Print) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToEditor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة للمحرر</span>
            </button>
            <span className="text-sm font-bold text-slate-900 truncate">
              بطاقات الوصفات القياسية وأوراق التكاليف ({recipesToRender.length} صنفاً)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isExportingWord}
              onClick={() => void handleExportWord()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>
                {isExportingWord
                  ? 'جاري تضمين الصور وتجهيز Word...'
                  : `تصدير Word بالصور (${recipesToRender.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                exportCostingWorkbookToExcel(
                  recipesToRender,
                  projectInfo,
                  scope === 'all'
                    ? 'jing-ember-all-60-costing.xlsx'
                    : `${recipe.id}-costing.xlsx`
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>تصدير Excel ({recipesToRender.length} شيت)</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة / حفظ PDF</span>
            </button>
          </div>
        </div>

        {/* Scope & Layout Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600">نطاق العرض والتصدير:</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setScope('current')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  scope === 'current'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                الصنف المحدد
              </button>
              <button
                type="button"
                onClick={() => setScope('category')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  scope === 'category'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                حسب القسم
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  scope === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                كل الستين صنفاً ({allRecipes.length})
              </button>
            </div>

            {scope === 'category' && (
              <select
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value as MenuCategoryId)}
                className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800"
              >
                {CATEGORY_LIST.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nameAr}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('both')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'both'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              البطاقتان معاً
            </button>
            <button
              type="button"
              onClick={() => setViewMode('standard')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'standard'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Standard Recipe
            </button>
            <button
              type="button"
              onClick={() => setViewMode('costing')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'costing'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Costing Sheet
            </button>
          </div>
        </div>
      </div>

      {/* Rendered Sheets */}
      <div className="print-only-container space-y-8">
        {recipesToRender.map((item, idx) => (
          <div key={item.id} className="break-after-page">
            <SingleRecipeSheets
              recipe={item}
              indexNumber={recipesToRender.length > 1 ? idx + 1 : undefined}
              viewMode={viewMode}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
