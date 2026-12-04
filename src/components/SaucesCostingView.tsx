import { useMemo, useState } from 'react';
import {
  Droplets,
  FileSpreadsheet,
  FileText,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_SAUCES,
  SauceRecipe,
  calculateSauceCosting,
  exportSaucesToExcel,
  exportSaucesToWord,
} from '../data/defaultSauces';
import { ProjectInfo, formatNum } from '../types/recipe';

interface SaucesCostingViewProps {
  sauces: SauceRecipe[];
  projectInfo: ProjectInfo;
  onUpdateSauce: (updated: SauceRecipe) => void;
  onResetSauces: () => void;
}

export function SaucesCostingView({
  sauces,
  projectInfo,
  onUpdateSauce,
  onResetSauces,
}: SaucesCostingViewProps) {
  const [selectedId, setSelectedId] = useState<string>(sauces[0]?.id ?? DEFAULT_SAUCES[0].id);
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const sauceTypes = useMemo(
    () => ['all', 'صوص ووك وطهي', 'تتبيلة بروتين', 'صوص سوشي ومقبلات', 'تتبيلة سلطات'],
    []
  );

  const filteredSauces = useMemo(
    () =>
      typeFilter === 'all'
        ? sauces
        : sauces.filter((s) => s.sauceType === typeFilter),
    [sauces, typeFilter]
  );

  const activeSauce =
    sauces.find((s) => s.id === selectedId) ?? filteredSauces[0] ?? sauces[0];
  const costing = useMemo(() => calculateSauceCosting(activeSauce), [activeSauce]);

  const handleIngredientChange = (
    ingId: string,
    field: 'quantity' | 'unitCost',
    value: number
  ) => {
    const safeVal = Number.isFinite(value) && value >= 0 ? value : 0;
    onUpdateSauce({
      ...activeSauce,
      ingredients: activeSauce.ingredients.map((ing) =>
        ing.id === ingId ? { ...ing, [field]: safeVal } : ing
      ),
    });
  };

  const supervisorsText = (projectInfo.supervisors || ['دكتور أحمد أنور', 'دكتور مساعد ياسين']).join(
    ' · '
  );

  return (
    <div className="space-y-6 animate-je-fade-up">
      {/* Top Toolbar */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-amber-700" />
            <h1 className="text-base sm:text-lg font-bold text-slate-900">
              الوصفات القياسية وتكاليف الصوصات والتتبيلات الأساسية ({sauces.length} صوصاً وتتبيلة)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            بطاقات قياسية متكاملة لكل الصوصات والزيت الفلفلي والتتبيلات المستخدمة في أطباق الـ 60 صنفاً مع تكلفة الدفعة والحصة بالجنيه المصري.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetSauces}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الافتراضي</span>
          </button>

          <button
            type="button"
            onClick={() => exportSaucesToWord(sauces, projectInfo)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>تصدير الكل Word (.doc)</span>
          </button>

          <button
            type="button"
            onClick={() => exportSaucesToExcel(sauces, projectInfo)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>تصدير التكاليف Excel (.xlsx)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة البطاقة</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Left List of 14 Sauces */}
        <aside className="no-print w-full lg:w-80 shrink-0 bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {sauceTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  typeFilter === type
                    ? 'bg-slate-900 text-amber-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type === 'all' ? `الكل (${sauces.length})` : type}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100 max-h-[580px] overflow-y-auto">
            {filteredSauces.map((sauce, idx) => {
              const sc = calculateSauceCosting(sauce);
              const isActive = sauce.id === activeSauce.id;
              return (
                <button
                  key={sauce.id}
                  type="button"
                  onClick={() => setSelectedId(sauce.id)}
                  className={`w-full text-right py-2.5 px-2.5 rounded-lg transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                    isActive ? 'bg-amber-50 border border-amber-300' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-zh text-[11px] font-bold text-amber-800 truncate">
                      {sauce.nameZh}
                    </div>
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {idx + 1}. {sauce.nameAr}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{sauce.sauceType}</div>
                  </div>
                  <div className="text-left shrink-0 font-mono-num">
                    <div className="text-xs font-bold text-teal-800">
                      {formatNum(sc.costPerServing, 2)} ج.م
                    </div>
                    <div className="text-[10px] text-slate-400">للحصة ({sauce.portionMl}مل)</div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Dual Standard Recipe & Costing Sheet for Selected Sauce */}
        <div className="flex-1 min-w-0 w-full space-y-5 print-only-container">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 print-sheet-grid">
            {/* 1) Standard Recipe Sheet */}
            <section className="print-sheet-card bg-white border border-slate-300 rounded-xl overflow-hidden shadow-xs">
              <div className="bg-[#9ab8b5] text-slate-950 px-4 py-3 text-center border-b border-slate-300">
                <div className="font-zh text-xs font-bold text-stone-900">{activeSauce.nameZh}</div>
                <h2 className="text-base font-bold">بطاقة الوصفة القياسية للصوص / التتبيلة</h2>
                <div className="text-xs font-semibold mt-0.5">{activeSauce.nameAr}</div>
              </div>

              <div className="p-4 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div>
                    <span className="text-slate-500">التصنيف: </span>
                    <strong className="text-slate-900">{activeSauce.sauceType}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">إجمالي الدفعة: </span>
                    <strong className="font-mono-num text-slate-900">
                      {activeSauce.yieldQuantityMl} مللي ({activeSauce.servingsCount} حصة)
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">وزن/حجم الحصة: </span>
                    <strong className="font-mono-num text-slate-900">
                      {activeSauce.portionMl} مللي
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">مدة التجهيز والطهي: </span>
                    <strong className="font-mono-num text-slate-900">
                      {activeSauce.prepTimeMinutes + activeSauce.cookTimeMinutes} دقيقة
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">درجة الحفظ: </span>
                    <strong className="text-slate-900">{activeSauce.storageTemp}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">فترة الصلاحية: </span>
                    <strong className="text-slate-900">{activeSauce.shelfLife}</strong>
                  </div>
                </div>

                <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg">
                  <div className="font-bold text-amber-950 mb-1">الأطباق المستخدم بها:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeSauce.usedInDishes.map((dishName) => (
                      <span
                        key={dishName}
                        className="px-2 py-0.5 rounded bg-white border border-amber-300/70 text-[11px] font-medium text-amber-950"
                      >
                        {dishName}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800 font-bold">
                        <th className="py-2 px-2 text-center">#</th>
                        <th className="py-2 px-2 text-right">المكون</th>
                        <th className="py-2 px-2 text-center">الكمية</th>
                        <th className="py-2 px-2 text-center">الوحدة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeSauce.ingredients.map((ing, i) => (
                        <tr key={ing.id}>
                          <td className="py-1.5 px-2 text-center font-mono-num">{i + 1}</td>
                          <td className="py-1.5 px-2 font-medium text-slate-900">{ing.name}</td>
                          <td className="py-1.5 px-2 text-center font-mono-num">
                            {formatNum(ing.quantity, 2)}
                          </td>
                          <td className="py-1.5 px-2 text-center">{ing.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-1.5 border border-slate-200 rounded-lg p-3 bg-slate-50/60">
                  <div className="font-bold text-slate-900">خطوات التحضير القياسية:</div>
                  <ol className="space-y-1 text-slate-700 leading-relaxed list-decimal list-inside">
                    {activeSauce.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="text-[11px] text-slate-500 flex flex-wrap justify-between gap-2 pt-1">
                  <span>الشيف المسؤول: {activeSauce.responsibleChef}</span>
                  <span>تحت إشراف: {supervisorsText}</span>
                </div>
              </div>
            </section>

            {/* 2) Costing Sheet */}
            <section className="print-sheet-card bg-white border border-slate-300 rounded-xl overflow-hidden shadow-xs">
              <div className="bg-[#9ab8b5] text-slate-950 px-4 py-3 text-center border-b border-slate-300">
                <div className="font-zh text-xs font-bold text-stone-900">{activeSauce.nameZh}</div>
                <h2 className="text-base font-bold">ورقة التكلفة المعيارية للصوص (Costing Sheet)</h2>
                <div className="text-xs font-semibold mt-0.5">{activeSauce.nameAr}</div>
              </div>

              <div className="p-4 space-y-4 text-xs">
                <p className="no-print text-[11px] text-slate-500">
                  يمكنك تعديل كميات أو أسعار الوحدات مباشرة لتحديث تكلفة الدفعة والحصة فوراً.
                </p>

                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800 font-bold">
                        <th className="py-2 px-2 text-center">#</th>
                        <th className="py-2 px-2 text-right">المكون</th>
                        <th className="py-2 px-2 text-center">الكمية</th>
                        <th className="py-2 px-2 text-center">تكلفة الوحدة (ج.م)</th>
                        <th className="py-2 px-2 text-center">الإجمالي (ج.م)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeSauce.ingredients.map((ing, i) => (
                        <tr key={ing.id}>
                          <td className="py-1.5 px-2 text-center font-mono-num">{i + 1}</td>
                          <td className="py-1.5 px-2 font-medium text-slate-900">{ing.name}</td>
                          <td className="py-1.5 px-2 text-center">
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={ing.quantity}
                              onChange={(e) =>
                                handleIngredientChange(ing.id, 'quantity', Number(e.target.value))
                              }
                              className="no-print w-16 px-1.5 py-1 text-center font-mono-num bg-slate-50 border border-slate-200 rounded"
                            />
                            <span className="hidden print:inline font-mono-num">
                              {formatNum(ing.quantity, 2)}
                            </span>
                          </td>
                          <td className="py-1.5 px-2 text-center">
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              value={ing.unitCost}
                              onChange={(e) =>
                                handleIngredientChange(ing.id, 'unitCost', Number(e.target.value))
                              }
                              className="no-print w-16 px-1.5 py-1 text-center font-mono-num bg-slate-50 border border-slate-200 rounded"
                            />
                            <span className="hidden print:inline font-mono-num">
                              {formatNum(ing.unitCost, 3)}
                            </span>
                          </td>
                          <td className="py-1.5 px-2 text-center font-mono-num font-bold text-slate-900">
                            {formatNum(ing.quantity * ing.unitCost, 2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-2">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                    <span>مجموع تكلفة المكونات الخام:</span>
                    <strong className="font-mono-num">
                      {formatNum(costing.ingredientsSubtotal, 2)} ج.م
                    </strong>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                    <span>إضافة معيار الهالك والتوابل (+{activeSauce.spiceBufferPercent}%):</span>
                    <strong className="font-mono-num">
                      {formatNum(costing.bufferAmount, 2)} ج.م
                    </strong>
                  </div>
                  <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg flex justify-between font-bold text-teal-950">
                    <span>إجمالي تكلفة الدفعة ({activeSauce.yieldQuantityMl} مللي):</span>
                    <span className="font-mono-num text-sm">
                      {formatNum(costing.totalBatchCost, 2)} ج.م
                    </span>
                  </div>
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex justify-between font-bold text-amber-950">
                    <span>تكلفة الحصة الواحدة ({activeSauce.portionMl} مللي للطبق):</span>
                    <span className="font-mono-num text-sm">
                      {formatNum(costing.costPerServing, 2)} ج.م
                    </span>
                  </div>
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex justify-between font-bold text-emerald-950">
                    <span>تكلفة كل 100 مللي معيارية:</span>
                    <span className="font-mono-num text-sm">
                      {formatNum(costing.costPer100Ml, 2)} ج.م
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
