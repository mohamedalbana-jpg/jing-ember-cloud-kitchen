import { ChangeEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Calculator,
  CheckCircle2,
  ImagePlus,
  Plus,
  Printer,
  Scale,
  Trash2,
} from 'lucide-react';
import {
  CATEGORY_LIST,
  CATEGORY_STANDARDS,
  CURRENCY_OPTIONS,
  IngredientItem,
  MenuCategoryId,
  MenuEngineeringClass,
  Recipe,
  UNIT_OPTIONS,
  calculateRecipeCosting,
  formatCurrency,
  formatNum,
} from '../types/recipe';
import { DishImage } from './DishImage';

interface RecipeEditorProps {
  recipe: Recipe;
  allRecipes: Recipe[];
  onChange: (updated: Recipe) => void;
  onCreateRecipe: () => void;
  onOpenSheets: () => void;
}

const PRESET_IMAGES = [
  { label: 'بلاتر المقبلات والسوشي (ستوديو)', url: '/assets/aistudio/image_5c1e3f39.png' },
  { label: 'سلطة البط المقرمش والبوملي (ستوديو)', url: '/assets/aistudio/image_270cf016.png' },
  { label: 'شوربة حارة وونتون (ستوديو)', url: '/assets/aistudio/image_9d9496b8.png' },
  { label: 'أرز XO ونودلز بالووك (ستوديو)', url: '/assets/aistudio/image_411935c2.png' },
  { label: 'وليمة البط والواغيو والسوشي (ستوديو)', url: '/assets/aistudio/image_7e25aeb2.png' },
  { label: 'بط بكين الإمبراطوري (ستوديو)', url: '/assets/aistudio/image_b3ff6674.png' },
  { label: 'واغيو كونغ باو بالكمأة (ستوديو)', url: '/assets/aistudio/image_478376b8.png' },
  { label: 'جمبري سيشوان الذهبي (ستوديو)', url: '/assets/aistudio/image_512e0390.png' },
  { label: 'دجاج سيشوان باللوز (ستوديو)', url: '/assets/aistudio/image_37b47b61.png' },
  { label: 'لحم منغولي بالكراميل (ستوديو)', url: '/assets/aistudio/image_2f800d15.png' },
  { label: 'حلويات المانجو وتارت وبوبا (ستوديو)', url: '/assets/aistudio/image_ba3135cc.png' },
  { label: 'رول التنين الذهبي (سوشي)', url: '/src/assets/images/dragon_roll_sushi_1796400264545.jpg' },
  { label: 'تونة حارة على أرز مقرمش', url: '/src/assets/images/spicy_tuna_crispy_rice_1796400265775.jpg' },
  { label: 'رول بركان الكابوريا (سوشي)', url: '/src/assets/images/volcano_crab_roll_sushi_1796400266269.jpg' },
  { label: 'باناكوتا بوبا السكر البني', url: '/src/assets/images/brown_sugar_boba_panna_1796400267456.jpg' },
  { label: 'شياو لونغ باو ديم سوم', url: '/src/assets/images/xiao_long_bao_dish_1796400225415.jpg' },
  { label: 'جمبري بانغ بانغ مقرمش', url: '/src/assets/images/bang_bang_shrimp_dish_1796400224839.jpg' },
  { label: 'سبرينغ رولز البط المقرمش', url: '/src/assets/images/duck_spring_rolls_1796400245734.jpg' },
  { label: 'شار سيو باو مطهو بالبخار', url: '/src/assets/images/char_siu_bao_1796400246909.jpg' },
  { label: 'فطائر البصل الأخضر', url: '/src/assets/images/scallion_pancake_1796400247273.jpg' },
  { label: 'إيدامامي بالفلفل والثوم', url: '/src/assets/images/chili_garlic_edamame_1796402083557.jpg' },
  { label: 'توست الجمبري بالسمسم', url: '/src/assets/images/sesame_prawn_toast_1796402085022.jpg' },
  { label: 'جويزا مقرمشة مقلية', url: '/src/assets/images/crispy_potsticker_gyoza_1796402083427.jpg' },
  { label: 'ماكي ديناميت جمبري', url: '/src/assets/images/dynamite_shrimp_maki_1796402084231.jpg' },
  { label: 'سلطة فطر الأذن الخشبية', url: '/src/assets/images/wood_ear_salad_1796402085068.jpg' },
  { label: 'سلطة دجاج بالسمسم والوونتون', url: '/src/assets/images/sesame_chicken_salad_1796402085598.jpg' },
  { label: 'سلطة أفوكادو كينوا وإيدامامي', url: '/src/assets/images/edamame_avocado_quinoa_1796402085652.jpg' },
  { label: 'سلطة شعيرية الزجاج بالجمبري', url: '/src/assets/images/glass_noodle_shrimp_1796402085584.jpg' },
  { label: 'بوكيه السلمون والأفوكادو', url: '/src/assets/images/salmon_avocado_poke_1796402087258.jpg' },
  { label: 'سلطة الكابوريا والمانجو المقرمشة', url: '/src/assets/images/crispy_crab_mango_1796402086616.jpg' },
  { label: 'سلطة خيار سيشواني', url: '/src/assets/images/chinese_cucumber_salad_1796399418056.jpg' },
  { label: 'سلطة بط مقرمش وبوملي', url: '/src/assets/images/crispy_duck_salad_1796400247392.jpg' },
  { label: 'شوربة حارة حامضة', url: '/src/assets/images/chinese_hot_sour_soup_1796399416853.jpg' },
  { label: 'شوربة وونتون بالجمبري', url: '/src/assets/images/wonton_soup_dish_1796400227355.jpg' },
  { label: 'شوربة اللحم والنودلز التايوانية', url: '/src/assets/images/beef_noodle_soup_1796400247401.jpg' },
  { label: 'شوربة الذرة والكابوريا', url: '/src/assets/images/sweet_corn_crab_soup_1796402430937.jpg' },
  { label: 'شوربة توم يوم بالجمبري', url: '/src/assets/images/tom_yum_seafood_soup_1796402432179.jpg' },
  { label: 'شوربة الدجاج بالذرة الحلوة', url: '/src/assets/images/chicken_sweet_corn_soup_1796402432201.jpg' },
  { label: 'مرق الشيتاكي والتوفو', url: '/src/assets/images/mushroom_tofu_broth_1796402432833.jpg' },
  { label: 'شوربة لاكسا بجوز الهند', url: '/src/assets/images/laksa_coconut_noodle_1796402432202.jpg' },
  { label: 'أرز مقلي ونودلز بالووك', url: '/src/assets/images/chinese_fried_rice_noodles_1796399418761.jpg' },
  { label: 'أرز مقلي بالثوم والبيض', url: '/src/assets/images/garlic_egg_fried_rice_1796402433152.jpg' },
  { label: 'تشاو مين باللحم', url: '/src/assets/images/beef_chow_mein_1796402433910.jpg' },
  { label: 'بوك تشوي بصلصة الثوم', url: '/src/assets/images/garlic_bok_choy_1796402433933.jpg' },
  { label: 'فاصوليا خضراء محمصة سيشوان', url: '/src/assets/images/blistered_green_beans_1796402434663.jpg' },
  { label: 'أرز الياسمين المطهو بالبخار', url: '/src/assets/images/steamed_jasmine_rice_1796402435819.jpg' },
  { label: 'نودلز دان دان سيشوان', url: '/src/assets/images/dan_dan_noodles_dish_1796400226258.jpg' },
  { label: 'بطاطس مخبوزة بإكليل الجبل', url: '/src/assets/images/dish_rosemary_potatoes_1796398893503.jpg' },
  { label: 'بط بكين الإمبراطوري', url: '/src/assets/images/chinese_peking_duck_main_1796399418625.jpg' },
  { label: 'واغيو كونغ باو بالكاجو', url: '/src/assets/images/wagyu_kung_pao_dish_1796400226373.jpg' },
  { label: 'لحم تندرلوين بالفلفل الأسود', url: '/src/assets/images/black_pepper_beef_1796402458895.jpg' },
  { label: 'دجاج سويت آند ساور', url: '/src/assets/images/sweet_sour_chicken_dish_1796400226944.jpg' },
  { label: 'دجاج البرتقال المقرمش', url: '/src/assets/images/orange_crispy_chicken_1796402459837.jpg' },
  { label: 'قاروص بحري بالبخار والزنجبيل', url: '/src/assets/images/steamed_sea_bass_1796400247940.jpg' },
  { label: 'سلمون بالفلفل الحلو والزنجبيل', url: '/src/assets/images/sweet_chili_salmon_1796402460514.jpg' },
  { label: 'جمبري سيشوان الحار', url: '/src/assets/images/sichuan_shrimp_1796400248564.jpg' },
  { label: 'دجاج جنرال تسو المقرمش', url: '/src/assets/images/general_tso_chicken_1796402460015.jpg' },
  { label: 'لحم البقر بالبروكلي', url: '/src/assets/images/beef_and_broccoli_1796402460849.jpg' },
  { label: 'دجاج بالكاجو وفطر الشيتاكي', url: '/src/assets/images/cashew_mushroom_chicken_1796402461246.jpg' },
  { label: 'شرائح اللحم المقرمشة بالفلفل', url: '/src/assets/images/crispy_chili_beef_1796402462197.jpg' },
  { label: 'مانجو ساجو وموتشي', url: '/src/assets/images/chinese_mango_mochi_dessert_1796399417576.jpg' },
  { label: 'موتشي السمسم الأسود والذهب', url: '/src/assets/images/black_sesame_mochi_1796402462850.jpg' },
  { label: 'موز مقلي بالكراميل والآيس كريم', url: '/src/assets/images/caramel_fried_banana_1796402463455.jpg' },
  { label: 'تارت البيض الهونغ كونغي', url: '/src/assets/images/egg_tart_dessert_1796400228414.jpg' },
  { label: 'تيراميسو الماتشا والسمسم الأسود', url: '/src/assets/images/matcha_tiramisu_1796400248626.jpg' },
  { label: 'كيكة اللافا بالشوكولاتة والتوابل', url: '/src/assets/images/five_spice_lava_cake_1796402463377.jpg' },
  { label: 'كرات السمسم المقرمشة بالفاصوليا الحمراء', url: '/src/assets/images/crispy_sesame_balls_1796402463573.jpg' },
];

export function RecipeEditor({
  recipe,
  allRecipes,
  onChange,
  onCreateRecipe,
  onOpenSheets,
}: RecipeEditorProps) {
  const [scaleTargetServings, setScaleTargetServings] = useState<string>('');
  const [showImagePicker, setShowImagePicker] = useState(false);

  const costing = useMemo(() => calculateRecipeCosting(recipe), [recipe]);
  const categoryStd = CATEGORY_STANDARDS[recipe.category];
  const isManualPriceMode = recipe.manualSellingPrice !== null && recipe.manualSellingPrice > 0;

  // Build unique pantry suggestions from all existing recipes
  const pantrySuggestions = useMemo(() => {
    const map = new Map<string, { unit: string; unitCost: number }>();
    allRecipes.forEach((r) => {
      r.ingredients.forEach((ing) => {
        if (ing.name.trim() && !map.has(ing.name.trim())) {
          map.set(ing.name.trim(), { unit: ing.unit, unitCost: ing.unitCost });
        }
      });
    });
    return Array.from(map.entries());
  }, [allRecipes]);

  const updateField = <K extends keyof Recipe>(field: K, value: Recipe[K]) => {
    onChange({
      ...recipe,
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCategoryChange = (newCategory: MenuCategoryId) => {
    const std = CATEGORY_STANDARDS[newCategory];
    onChange({
      ...recipe,
      category: newCategory,
      targetFoodCostPercent: std.recommendedFc,
      manualSellingPrice: null,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleIngredientChange = (
    id: string,
    field: keyof IngredientItem,
    value: string | number
  ) => {
    const updatedIngredients = recipe.ingredients.map((item) => {
      if (item.id !== id) return item;
      const updated = { ...item, [field]: value };
      // If user picks a known ingredient name and current unitCost is 0, autofill unit & unitCost
      if (field === 'name' && typeof value === 'string') {
        const match = pantrySuggestions.find(([name]) => name === value.trim());
        if (match && item.unitCost === 0) {
          updated.unit = match[1].unit;
          updated.unitCost = match[1].unitCost;
        }
      }
      return updated;
    });
    updateField('ingredients', updatedIngredients);
  };

  const addIngredient = () => {
    const newItem: IngredientItem = {
      id: `ing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      quantity: 0,
      unit: 'جم',
      unitCost: 0,
    };
    updateField('ingredients', [...recipe.ingredients, newItem]);
  };

  const removeIngredient = (id: string) => {
    updateField(
      'ingredients',
      recipe.ingredients.filter((item) => item.id !== id)
    );
  };

  const handleStepChange = (index: number, value: string) => {
    const nextSteps = [...recipe.steps];
    nextSteps[index] = value;
    updateField('steps', nextSteps);
  };

  const addStep = () => {
    updateField('steps', [...recipe.steps, '']);
  };

  const removeStep = (index: number) => {
    updateField(
      'steps',
      recipe.steps.filter((_, i) => i !== index)
    );
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= recipe.steps.length) return;
    const nextSteps = [...recipe.steps];
    const [moved] = nextSteps.splice(index, 1);
    nextSteps.splice(target, 0, moved);
    updateField('steps', nextSteps);
  };

  const handleScalePortions = () => {
    const target = Number(scaleTargetServings);
    if (!Number.isFinite(target) || target <= 0 || recipe.servings <= 0) return;
    const ratio = target / recipe.servings;
    const scaledIngredients = recipe.ingredients.map((item) => ({
      ...item,
      quantity: Number((item.quantity * ratio).toFixed(3)),
    }));
    onChange({
      ...recipe,
      servings: target,
      ingredients: scaledIngredients,
      updatedAt: new Date().toISOString(),
    });
    setScaleTargetServings('');
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('imageUrl', reader.result);
        setShowImagePicker(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{categoryStd.nameAr}</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr">{categoryStd.nameEn}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                النطاق القياسي للتكلفة: {categoryStd.minFc}% – {categoryStd.maxFc}%
              </span>
            </div>
            <div className="font-zh text-sm font-bold text-amber-700 mt-1.5">
              {recipe.nameZh}
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 mt-0.5">
              {recipe.nameAr || 'وصفة بدون اسم'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onCreateRecipe}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>إضافة صنف جديد</span>
            </button>
            <button
              type="button"
              onClick={onOpenSheets}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>معاينة وطباعة البطاقتين</span>
            </button>
          </div>
        </div>

        {/* 4 Key Costing Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
            <div className="text-xs text-slate-500">إجمالي تكلفة الأطباق (+{recipe.spiceBufferPercent}%)</div>
            <div className="text-lg font-bold text-slate-900 font-mono-num mt-1">
              {formatCurrency(costing.totalBatchCost, recipe.currency, 3)}
            </div>
            <div className="text-[11px] text-slate-500 font-mono-num mt-0.5">
              المكونات: {formatNum(costing.ingredientsSubtotal, 3)} + {formatNum(costing.bufferAmount, 3)}
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
            <div className="text-xs text-slate-500">تكلفة الطبق الواحد</div>
            <div className="text-lg font-bold text-slate-900 font-mono-num mt-1">
              {formatCurrency(costing.costPerPlate, recipe.currency, 3)}
            </div>
            <div className="text-[11px] text-slate-500 font-mono-num mt-0.5">
              لكل {formatNum(recipe.portionWeightGrams, 1)} جم ({recipe.servings} أطباق)
            </div>
          </div>

          <div className="p-3.5 bg-teal-50/70 rounded-lg border border-teal-200">
            <div className="text-xs text-teal-800 font-medium">سعر بيع الطبق المقترح</div>
            <div className="text-lg font-bold text-teal-900 font-mono-num mt-1">
              {formatCurrency(costing.sellingPrice, recipe.currency, 2)}
            </div>
            <div className="text-[11px] text-teal-700 font-mono-num mt-0.5">
              نسبة F.C: {formatNum(costing.effectiveFoodCostPercent, 2)}%
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
            <div className="text-xs text-slate-500">هامش الربح الإجمالي للطبق</div>
            <div className="text-lg font-bold text-slate-900 font-mono-num mt-1">
              {formatCurrency(costing.grossProfitPerPlate, recipe.currency, 2)}
            </div>
            <div className="text-[11px] text-slate-500 font-mono-num mt-0.5">
              هامش {formatNum(costing.grossMarginPercent, 1)}% · ربح الدفعة {formatNum(costing.totalBatchProfit, 1)}
            </div>
          </div>
        </div>
      </div>

      {/* Dish Metadata & Photo Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">بيانات الصنف المعيارية</h2>
          <div className="flex items-center gap-2">
            <label htmlFor="currency-select" className="text-xs text-slate-500">
              العملة:
            </label>
            <select
              id="currency-select"
              value={recipe.currency}
              onChange={(e) => updateField('currency', e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-teal-600"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.symbol}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Image Column */}
          <div className="lg:col-span-4 space-y-3">
            <DishImage
              src={recipe.imageUrl}
              alt={recipe.nameAr}
              className="w-full h-48 rounded-lg border border-slate-200"
            />
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>رفع صورة الطبق</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => setShowImagePicker((v) => !v)}
                className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                {showImagePicker ? 'إغلاق المعرض' : 'اختيار من الصور الجاهزة'}
              </button>
            </div>

            {showImagePicker && (
              <div className="grid grid-cols-5 gap-2 pt-1 max-h-52 overflow-y-auto p-1 border border-slate-100 rounded-lg">
                {PRESET_IMAGES.map((img) => (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() => {
                      updateField('imageUrl', img.url);
                      setShowImagePicker(false);
                    }}
                    title={img.label}
                    className={`rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                      recipe.imageUrl === img.url ? 'border-teal-700' : 'border-transparent hover:border-slate-300'
                    }`}
                  >
                    <DishImage src={img.url} alt={img.label} className="w-full h-11" />
                  </button>
                ))}
              </div>
            )}

          </div>

          {/* Metadata Form Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                اسم الصنف (بالصينية - 中文)
              </label>
              <input
                type="text"
                value={recipe.nameZh}
                onChange={(e) => updateField('nameZh', e.target.value)}
                placeholder="مثال: 黃金神龍天婦羅壽司卷"
                className="font-zh w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                اسم الصنف (بالعربية)
              </label>
              <input
                type="text"
                value={recipe.nameAr}
                onChange={(e) => updateField('nameAr', e.target.value)}
                placeholder="مثال: بطاطس مخبوزة بالثوم وإكليل الجبل"
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                اسم الصنف (بالإنجليزية)
              </label>
              <input
                type="text"
                dir="ltr"
                value={recipe.nameEn}
                onChange={(e) => updateField('nameEn', e.target.value)}
                placeholder="e.g. Baked Fries with Rosemary & Garlic"
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                وصف مختصر يظهر في المينيو (اختياري)
              </label>
              <input
                type="text"
                value={recipe.descriptionAr ?? ''}
                onChange={(e) => updateField('descriptionAr', e.target.value)}
                placeholder="وصف شهي مختصر للطبق يظهر في تصميم المينيو..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                قسم المينيو ونسبة التكلفة القياسية (F.C %)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {CATEGORY_LIST.map((cat) => {
                  const active = recipe.category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(cat.id)}
                      className={`p-2.5 text-right rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-teal-50 border-teal-700 text-teal-950'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="text-xs font-bold">{cat.nameAr}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5" dir="ltr">
                        {cat.nameEn}
                      </div>
                      <div className="text-[11px] font-mono-num font-semibold text-teal-800 mt-1">
                        F.C {cat.minFc}% – {cat.maxFc}%
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                وقت التحضير (دقيقة)
              </label>
              <input
                type="number"
                min={0}
                value={recipe.prepTimeMinutes}
                onChange={(e) => updateField('prepTimeMinutes', Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                وقت الطهي (دقيقة)
              </label>
              <input
                type="number"
                min={0}
                value={recipe.cookTimeMinutes}
                onChange={(e) => updateField('cookTimeMinutes', Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                عدد الأطباق (Portions)
              </label>
              <input
                type="number"
                min={1}
                step="1"
                value={recipe.servings}
                onChange={(e) => updateField('servings', Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                وزن الطبق الواحد (جم)
              </label>
              <input
                type="number"
                min={0}
                step="0.1"
                value={recipe.portionWeightGrams}
                onChange={(e) => updateField('portionWeightGrams', Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                الشيف المسؤول عن الصنف
              </label>
              <input
                type="text"
                value={recipe.responsibleChef}
                onChange={(e) => updateField('responsibleChef', e.target.value)}
                placeholder="مثال: شيف الووك الساخن..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                المعدات والأدوات المستخدمة (افصل بفاصلة ،)
              </label>
              <input
                type="text"
                value={recipe.tools.join('، ')}
                onChange={(e) =>
                  updateField(
                    'tools',
                    e.target.value
                      .split(/[،,]/)
                      .map((t) => t.trim())
                      .filter(Boolean)
                  )
                }
                placeholder="مثال: مقلاة ووك كربون، سلة تبخير خيزران..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                الشكل النهائي للتقديم (Plating &amp; Packaging)
              </label>
              <textarea
                rows={2}
                value={recipe.platingAppearance}
                onChange={(e) => updateField('platingAppearance', e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                قوام الطبق (Texture)
              </label>
              <textarea
                rows={2}
                value={recipe.texture}
                onChange={(e) => updateField('texture', e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                تصنيف هندسة المنيو (Menu Engineering)
              </label>
              <select
                value={recipe.menuEngineeringClass}
                onChange={(e) =>
                  updateField('menuEngineeringClass', e.target.value as MenuEngineeringClass)
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              >
                <option value="star">نجم (Star — شعبية عالية + ربحية عالية)</option>
                <option value="plowhorse">حصان عمل (Plowhorse — شعبية عالية + ربحية متوسطة)</option>
                <option value="puzzle">لغز (Puzzle — ربحية عالية + يحتاج تسويق)</option>
                <option value="dog">ضعيف الأداء (Dog — يحتاج مراجعة)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                نقاط القوة والضعف (ملخص سريع)
              </label>
              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  value={recipe.strengths}
                  onChange={(e) => updateField('strengths', e.target.value)}
                  placeholder="نقطة القوة..."
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
                <input
                  type="text"
                  value={recipe.weaknesses}
                  onChange={(e) => updateField('weaknesses', e.target.value)}
                  placeholder="نقطة الضعف..."
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ingredients & Unit Cost Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">المكونات وحساب التكلفة</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              أدخل الكمية وتكلفة الوحدة ليتم حساب التكلفة الإجمالية لكل مكون وللدفعة تلقائياً.
            </p>
          </div>

          {/* Portion Scaler */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-1.5">
            <Scale className="w-4 h-4 text-slate-500 mr-1 shrink-0" />
            <input
              type="number"
              min={1}
              value={scaleTargetServings}
              onChange={(e) => setScaleTargetServings(e.target.value)}
              placeholder={`تحجيم من ${recipe.servings} أطباق إلى...`}
              className="w-36 px-2 py-1 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-teal-600 font-mono-num"
            />
            <button
              type="button"
              onClick={handleScalePortions}
              disabled={!scaleTargetServings || Number(scaleTargetServings) <= 0}
              className="px-2.5 py-1 text-xs font-medium bg-slate-900 disabled:bg-slate-300 text-white rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              تطبيق التحجيم
            </button>
          </div>
        </div>

        <datalist id="pantry-ingredients">
          {pantrySuggestions.map(([name]) => (
            <option key={name} value={name} />
          ))}
        </datalist>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[#d6e4e2] text-slate-900 text-xs font-bold">
                <th className="py-2.5 px-3 text-center border border-slate-300 w-10">#</th>
                <th className="py-2.5 px-3 text-right border border-slate-300 min-w-[180px]">المكونات</th>
                <th className="py-2.5 px-3 text-center border border-slate-300 w-28">الكمية</th>
                <th className="py-2.5 px-3 text-center border border-slate-300 w-32">الوحدة</th>
                <th className="py-2.5 px-3 text-center border border-slate-300 w-32">تكلفة الوحدة</th>
                <th className="py-2.5 px-3 text-center border border-slate-300 w-32">التكلفة الإجمالية</th>
                <th className="py-2.5 px-2 text-center border border-slate-300 w-12">حذف</th>
              </tr>
            </thead>
            <tbody>
              {recipe.ingredients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-slate-500 border border-slate-200">
                    لا توجد مكونات مضافة بعد. اضغط على «إضافة مكون» لبدء الحساب.
                  </td>
                </tr>
              ) : (
                recipe.ingredients.map((item, idx) => {
                  const rowTotal = (Number(item.quantity) || 0) * (Number(item.unitCost) || 0);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-1.5 px-2 text-center text-xs text-slate-500 font-mono-num border border-slate-200">
                        {idx + 1}
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <input
                          type="text"
                          list="pantry-ingredients"
                          value={item.name}
                          onChange={(e) => handleIngredientChange(item.id, 'name', e.target.value)}
                          placeholder="اسم المكون..."
                          className="w-full px-2.5 py-1.5 text-sm bg-transparent rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
                        />
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={item.quantity}
                          onChange={(e) =>
                            handleIngredientChange(item.id, 'quantity', Number(e.target.value) || 0)
                          }
                          className="w-full px-2 py-1.5 text-sm text-center font-mono-num bg-transparent rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
                        />
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <select
                          value={item.unit}
                          onChange={(e) => handleIngredientChange(item.id, 'unit', e.target.value)}
                          className="w-full px-2 py-1.5 text-sm bg-transparent rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
                        >
                          {UNIT_OPTIONS.map((unit) => (
                            <option key={unit} value={unit}>
                              {unit}
                            </option>
                          ))}
                          {!UNIT_OPTIONS.includes(item.unit as (typeof UNIT_OPTIONS)[number]) && (
                            <option value={item.unit}>{item.unit}</option>
                          )}
                        </select>
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={item.unitCost}
                          onChange={(e) =>
                            handleIngredientChange(item.id, 'unitCost', Number(e.target.value) || 0)
                          }
                          className="w-full px-2 py-1.5 text-sm text-center font-mono-num bg-transparent rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
                        />
                      </td>
                      <td className="py-1.5 px-3 text-center font-semibold text-slate-900 font-mono-num border border-slate-200 bg-slate-50/60">
                        {formatNum(rowTotal, 3)}
                      </td>
                      <td className="py-1.5 px-2 text-center border border-slate-200">
                        <button
                          type="button"
                          onClick={() => removeIngredient(item.id)}
                          className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="حذف المكون"
                        >
                          <Trash2 className="w-4 h-4 mx-auto" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-bold text-slate-900">
                <td colSpan={5} className="py-2.5 px-4 text-left border border-slate-300 text-xs">
                  الإجمالي (مجموع تكلفة المكونات)
                </td>
                <td className="py-2.5 px-3 text-center font-mono-num border border-slate-300">
                  {formatNum(costing.ingredientsSubtotal, 3)} {recipe.currency}
                </td>
                <td className="border border-slate-300" />
              </tr>
            </tfoot>
          </table>
        </div>

        <button
          type="button"
          onClick={addIngredient}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مكون جديد</span>
        </button>
      </section>

      {/* Pricing Equation & Food Cost % Engine + Preparation Steps */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Pricing Formula & Category F.C% Calibration */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calculator className="w-4 h-4 text-teal-700" />
            <h2 className="text-base font-bold text-slate-900">معادلة التسعير ونسبة Food Cost</h2>
          </div>

          {/* Spice/Misc Buffer % */}
          <div className="flex items-center justify-between gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200/80">
            <div>
              <div className="text-xs font-semibold text-slate-800">نسبة الهالك والتوابل الإضافية</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                المعادلة القياسية: التكلفة الإجمالية + (التكلفة الإجمالية × {recipe.spiceBufferPercent}%)
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                type="number"
                min={0}
                max={30}
                step="0.5"
                value={recipe.spiceBufferPercent}
                onChange={(e) => updateField('spiceBufferPercent', Math.max(0, Number(e.target.value) || 0))}
                className="w-16 px-2 py-1 text-sm text-center font-mono-num bg-white border border-slate-200 rounded focus:outline-none focus:border-teal-600"
              />
              <span className="text-xs font-mono-num text-slate-600">%</span>
            </div>
          </div>

          {/* Operating Cost per Plate */}
          <div className="flex items-center justify-between gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200/80">
            <div>
              <div className="text-xs font-semibold text-slate-800">تكلفة التشغيل والتغليف للطبق الواحد</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                تشمل الطاقة والتغليف الحراري والعمالة للوصول لصافي ربح الطبق.
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                type="number"
                min={0}
                step="0.5"
                value={recipe.operatingCostPerPlate}
                onChange={(e) =>
                  updateField('operatingCostPerPlate', Math.max(0, Number(e.target.value) || 0))
                }
                className="w-20 px-2 py-1 text-sm text-center font-mono-num bg-white border border-slate-200 rounded focus:outline-none focus:border-teal-600"
              />
              <span className="text-xs text-slate-600">{recipe.currency}</span>
            </div>
          </div>

          {/* Pricing Mode Switch */}
          <div className="space-y-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => updateField('manualSellingPrice', null)}
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  !isManualPriceMode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                حساب السعر حسب نسبة F.C%
              </button>
              <button
                type="button"
                onClick={() =>
                  updateField(
                    'manualSellingPrice',
                    Number(costing.sellingPrice.toFixed(2)) || 25
                  )
                }
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  isManualPriceMode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                تحديد سعر بيع يدوي
              </button>
            </div>

            {!isManualPriceMode ? (
              <div className="space-y-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">نسبة تكلفة الطعام المستهدفة (F.C %)</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={5}
                      max={80}
                      step="0.5"
                      value={Number(recipe.targetFoodCostPercent.toFixed(2))}
                      onChange={(e) =>
                        updateField(
                          'targetFoodCostPercent',
                          Math.max(5, Math.min(80, Number(e.target.value) || categoryStd.recommendedFc))
                        )
                      }
                      className="w-20 px-2 py-1 text-sm text-center font-mono-num bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-600"
                    />
                    <span className="text-xs font-mono-num text-slate-600">%</span>
                  </div>
                </div>

                <input
                  type="range"
                  min={10}
                  max={55}
                  step={0.5}
                  value={recipe.targetFoodCostPercent}
                  onChange={(e) => updateField('targetFoodCostPercent', Number(e.target.value))}
                  className="w-full accent-teal-700 cursor-pointer"
                />

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => updateField('targetFoodCostPercent', categoryStd.minFc)}
                    className="px-2 py-1 bg-white border border-slate-200 rounded hover:border-teal-600 text-slate-700 font-mono-num cursor-pointer"
                  >
                    الحد الأدنى: {categoryStd.minFc}%
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField('targetFoodCostPercent', categoryStd.recommendedFc)}
                    className="px-2 py-1 bg-teal-700 text-white rounded hover:bg-teal-800 font-mono-num cursor-pointer"
                  >
                    الموصى به: {categoryStd.recommendedFc}%
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField('targetFoodCostPercent', categoryStd.maxFc)}
                    className="px-2 py-1 bg-white border border-slate-200 rounded hover:border-teal-600 text-slate-700 font-mono-num cursor-pointer"
                  >
                    الحد الأقصى: {categoryStd.maxFc}%
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2 p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-xs font-semibold text-slate-700">
                    سعر بيع الطبق المحدد في القائمة ({recipe.currency})
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    step="0.5"
                    value={recipe.manualSellingPrice ?? ''}
                    onChange={(e) =>
                      updateField('manualSellingPrice', Math.max(0.1, Number(e.target.value) || 0))
                    }
                    className="w-28 px-2.5 py-1.5 text-sm text-center font-mono-num bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  عند تحديد سعر بيع ثابت، تحسب المنظومة نسبة F.C الفعلية تلقائياً وتقارنها بنطاق الفئة.
                </p>
              </div>
            )}
          </div>

          {/* Benchmark Status Notice (Color + Icon + Text) */}
          <div
            className={`p-3 rounded-lg border flex items-start gap-2.5 text-xs ${
              costing.fcStatus === 'optimal'
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                : 'bg-amber-50/80 border-amber-200 text-amber-900'
            }`}
          >
            {costing.fcStatus === 'optimal' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold">
                {costing.fcStatus === 'optimal' &&
                  `ضمن النطاق القياسي لفئة ${categoryStd.nameAr} (${categoryStd.minFc}% – ${categoryStd.maxFc}%)`}
                {costing.fcStatus === 'high' &&
                  `أعلى من النطاق القياسي لفئة ${categoryStd.nameAr} (${categoryStd.minFc}% – ${categoryStd.maxFc}%)`}
                {costing.fcStatus === 'low' &&
                  `أقل من النطاق القياسي لفئة ${categoryStd.nameAr} (${categoryStd.minFc}% – ${categoryStd.maxFc}%)`}
              </div>
              <div className="text-[11px] mt-0.5 opacity-90">
                نسبة التكلفة الفعلية الحالية:{' '}
                <span className="font-mono-num font-bold">
                  {formatNum(costing.effectiveFoodCostPercent, 2)}%
                </span>
                {costing.fcStatus === 'high' && ' — يُنصح برفع سعر البيع أو مراجعة تكلفة المكونات.'}
                {costing.fcStatus === 'low' && ' — هامش ربح مرتفع جداً؛ تأكد من تنافسية سعر الطبق.'}
              </div>
            </div>
          </div>

          {/* Step-by-Step Formula Summary Table */}
          <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200">
              <span className="text-slate-600">1. مجموع المكونات</span>
              <span className="font-mono-num font-semibold text-slate-900">
                {formatNum(costing.ingredientsSubtotal, 3)} {recipe.currency}
              </span>
            </div>
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200">
              <span className="text-slate-600">
                2. إجمالي تكلفة الأطباق (+{recipe.spiceBufferPercent}%)
              </span>
              <span className="font-mono-num font-semibold text-slate-900">
                {formatNum(costing.totalBatchCost, 5)} {recipe.currency}
              </span>
            </div>
            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200">
              <span className="text-slate-600">
                3. تكلفة الطبق (خامات {formatNum(costing.costPerPlate, 2)} + تشغيل {formatNum(costing.operatingCostPerPlate, 1)})
              </span>
              <span className="font-mono-num font-semibold text-slate-900">
                {formatNum(costing.totalUnitCostWithOps, 2)} {recipe.currency}
              </span>
            </div>
            <div className="flex items-center justify-between px-3 py-2.5 bg-teal-50/70">
              <span className="font-bold text-teal-950">
                4. سعر البيع ({formatNum(costing.effectiveFoodCostPercent, 1)}% F.C) · صافي الربح +{formatNum(costing.netProfitPerPlate, 1)}
              </span>
              <span className="font-mono-num font-bold text-teal-900 text-sm">
                {formatNum(costing.sellingPrice, 2)} {recipe.currency}
              </span>
            </div>
          </div>
        </section>

        {/* Preparation Method Steps Editor */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">طريقة التحضير (خطوات الوصفة المعيارية)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                تظهر هذه الخطوات مرقمة في جدول بطاقة الوصفة المعيارية (Standard Recipe).
              </p>
            </div>
            <span className="text-xs font-mono-num text-slate-500">{recipe.steps.length} خطوات</span>
          </div>

          <div className="space-y-2.5">
            {recipe.steps.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-lg">
                لم يتم إضافة خطوات تحضير بعد.
              </div>
            ) : (
              recipe.steps.map((step, index) => (
                <div
                  key={`step-${index}`}
                  className="flex items-start gap-2.5 p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <span className="w-7 h-7 rounded-md bg-white border border-slate-200 text-xs font-bold font-mono-num text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={step}
                    onChange={(e) => handleStepChange(index, e.target.value)}
                    placeholder={`اكتب تفاصيل الخطوة رقم ${index + 1}...`}
                    className="flex-1 text-sm bg-white border border-slate-200 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-teal-600 resize-y"
                  />
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveStep(index, -1)}
                      disabled={index === 0}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                      title="تحريك لأعلى"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveStep(index, 1)}
                      disabled={index === recipe.steps.length - 1}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                      title="تحريك لأسفل"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeStep(index)}
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      title="حذف الخطوة"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={addStep}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة خطوة تحضير</span>
          </button>
        </section>
      </div>
    </div>
  );
}
