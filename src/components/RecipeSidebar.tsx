import { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, RotateCcw, Search, Trash2 } from 'lucide-react';
import {
  CATEGORY_LIST,
  CATEGORY_STANDARDS,
  MenuCategoryId,
  Recipe,
  calculateRecipeCosting,
  formatCurrency,
  formatNum,
} from '../types/recipe';
import { DishImage } from './DishImage';

interface RecipeSidebarProps {
  recipes: Recipe[];
  selectedRecipeId: string;
  onSelectRecipe: (id: string) => void;
  onDuplicateRecipe: (id: string) => void;
  onDeleteRecipe: (id: string) => void;
  onResetDefaults: () => void;
}

export function RecipeSidebar({
  recipes,
  selectedRecipeId,
  onSelectRecipe,
  onDuplicateRecipe,
  onDeleteRecipe,
  onResetDefaults,
}: RecipeSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MenuCategoryId>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const selectedRecipe = recipes.find((r) => r.id === selectedRecipeId) ?? recipes[0];

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesCategory = categoryFilter === 'all' || recipe.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      recipe.nameZh.toLowerCase().includes(q) ||
      recipe.nameAr.toLowerCase().includes(q) ||
      recipe.nameEn.toLowerCase().includes(q) ||
      recipe.ingredients.some((i) => i.name.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  return (
    <aside className="no-print w-full lg:w-[330px] shrink-0 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
      {/* Mobile Compact Accordion Trigger */}
      <button
        type="button"
        onClick={() => setMobileExpanded((prev) => !prev)}
        className="lg:hidden w-full p-3.5 flex items-center justify-between gap-3 bg-slate-50 border-b border-slate-200 text-right cursor-pointer min-h-[52px]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {selectedRecipe && (
            <DishImage
              src={selectedRecipe.imageUrl}
              alt={selectedRecipe.nameAr}
              className="w-10 h-10 rounded-lg shrink-0 border border-slate-200"
            />
          )}
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-teal-700">
              مكتبة الأصناف ({recipes.length}) — اضغط لاختيار صنف آخر
            </div>
            <div className="text-xs font-bold text-slate-900 truncate">
              {selectedRecipe?.nameZh} · {selectedRecipe?.nameAr}
            </div>
          </div>
        </div>
        {mobileExpanded ? (
          <ChevronUp className="w-5 h-5 text-slate-600 shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-600 shrink-0" />
        )}
      </button>

      {/* Collapsible Content (Always visible on lg+, toggleable on mobile) */}
      <div className={`${mobileExpanded ? 'flex' : 'hidden'} lg:flex flex-col`}>
        {/* Search & Filter Header */}
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              مكتبة الأصناف (<span className="font-mono-num">{recipes.length}</span>)
            </h2>
            {confirmReset ? (
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                  }}
                  className="text-red-700 font-semibold hover:underline cursor-pointer whitespace-nowrap px-2 py-1"
                >
                  تأكيد
                </button>
                <span className="text-slate-300">/</span>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-slate-500 hover:text-slate-800 cursor-pointer whitespace-nowrap px-2 py-1"
                >
                  إلغاء
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 transition-colors cursor-pointer whitespace-nowrap py-1"
                title="استعادة الـ 60 وصفة الافتراضية"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>استعادة الافتراضي</span>
              </button>
            )}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالصيني أو العربي أو المكون..."
              className="w-full pr-9 pl-3 min-h-[42px] text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white transition-colors"
            />
          </div>

          {/* 6 Category Segmented Filters with Live Quota Counts */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              الكل ({recipes.length})
            </button>
            {CATEGORY_LIST.map((cat) => {
              const count = recipes.filter((r) => r.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === cat.id
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat.nameAr} ({count}/{cat.requiredCount})
                </button>
              );
            })}
          </div>
        </div>

        {/* Recipe List */}
        <div className="divide-y divide-slate-100 max-h-[420px] lg:max-h-[calc(100vh-290px)] overflow-y-auto">
          {filteredRecipes.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              لا توجد وصفات مطابقة للبحث الحالي.
            </div>
          ) : (
            filteredRecipes.map((recipe) => {
              const isSelected = recipe.id === selectedRecipeId;
              const costing = calculateRecipeCosting(recipe);
              const category = CATEGORY_STANDARDS[recipe.category] || CATEGORY_STANDARDS.main_course;

              return (
                <div
                  key={recipe.id}
                  onClick={() => {
                    onSelectRecipe(recipe.id);
                    setMobileExpanded(false);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRecipe(recipe.id);
                      setMobileExpanded(false);
                    }
                  }}
                  className={`p-3.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <DishImage
                      src={recipe.imageUrl}
                      alt={recipe.nameAr}
                      className="w-14 h-12 rounded-lg shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-zh text-xs font-semibold text-amber-800 truncate">
                        {recipe.nameZh}
                      </div>
                      <h3
                        className={`text-sm font-semibold truncate ${
                          isSelected ? 'text-teal-900' : 'text-slate-900'
                        }`}
                      >
                        {recipe.nameAr}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5" dir="ltr">
                        {recipe.nameEn}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                        <span className="truncate">{category.nameAr}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num shrink-0">
                          F.C {formatNum(costing.effectiveFoodCostPercent, 1)}%
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-mono-num">
                          تكلفة: {formatCurrency(costing.costPerPlate, recipe.currency, 2)}
                        </span>
                        <span className="font-semibold text-slate-900 font-mono-num">
                          بيع: {formatCurrency(costing.sellingPrice, recipe.currency, 2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Row Quick Actions */}
                  <div
                    className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-end gap-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onDuplicateRecipe(recipe.id)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors cursor-pointer py-1 px-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ</span>
                    </button>

                    {recipes.length > 1 &&
                      (confirmDeleteId === recipe.id ? (
                        <div className="flex items-center gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteRecipe(recipe.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-red-700 font-semibold hover:underline cursor-pointer py-1 px-1.5"
                          >
                            حذف نهائي
                          </button>
                          <span className="text-slate-300">/</span>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-slate-500 hover:text-slate-800 cursor-pointer py-1 px-1.5"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(recipe.id)}
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-700 transition-colors cursor-pointer py-1 px-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف</span>
                        </button>
                      ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
