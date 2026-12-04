export type MenuCategoryId =
  | 'appetizers'
  | 'salads'
  | 'soups'
  | 'sides'
  | 'main_course'
  | 'desserts';

export type MenuEngineeringClass = 'star' | 'plowhorse' | 'puzzle' | 'dog';

export interface CategoryStandard {
  id: MenuCategoryId;
  nameZh: string;
  nameAr: string;
  nameEn: string;
  minFc: number;
  maxFc: number;
  recommendedFc: number;
  requiredCount: number;
}

export const DRAGON_BG_IMAGE = '/src/assets/images/imperial_dragon_bg_1796400224697.jpg';

export const CATEGORY_STANDARDS: Record<MenuCategoryId, CategoryStandard> = {
  appetizers: {
    id: 'appetizers',
    nameZh: '開胃前菜 · 壽司小食',
    nameAr: 'المقبلات',
    nameEn: 'Appetizers & Sushi Bites',
    minFc: 17,
    maxFc: 22,
    recommendedFc: 20,
    requiredCount: 5,
  },
  salads: {
    id: 'salads',
    nameZh: '涼拌鮮蔬 · 波奇沙拉',
    nameAr: 'السلطات',
    nameEn: 'Salads & Poke Bowls',
    minFc: 17,
    maxFc: 22,
    recommendedFc: 19,
    requiredCount: 5,
  },
  soups: {
    id: 'soups',
    nameZh: '暖胃精燉湯品',
    nameAr: 'الشورب',
    nameEn: 'Soups & Broths',
    minFc: 17,
    maxFc: 22,
    recommendedFc: 18.5,
    requiredCount: 5,
  },
  sides: {
    id: 'sides',
    nameZh: '主食炒飯 · 拌麵配菜',
    nameAr: 'الأطباق الجانبية',
    nameEn: 'Side Dishes, Noodles & Rice',
    minFc: 25,
    maxFc: 27,
    recommendedFc: 26,
    requiredCount: 5,
  },
  main_course: {
    id: 'main_course',
    nameZh: '主廚招牌主菜 · 創意壽司卷',
    nameAr: 'الأطباق الرئيسية',
    nameEn: 'Main Course & Signature Sushi',
    minFc: 33,
    maxFc: 45,
    recommendedFc: 38,
    requiredCount: 10,
  },
  desserts: {
    id: 'desserts',
    nameZh: '中式精緻甜點 · 黑糖波霸',
    nameAr: 'الحلويات',
    nameEn: 'Desserts & Boba Sweets',
    minFc: 22,
    maxFc: 25,
    recommendedFc: 23.5,
    requiredCount: 5,
  },
};

export const CATEGORY_LIST: CategoryStandard[] = [
  CATEGORY_STANDARDS.appetizers,
  CATEGORY_STANDARDS.salads,
  CATEGORY_STANDARDS.soups,
  CATEGORY_STANDARDS.sides,
  CATEGORY_STANDARDS.main_course,
  CATEGORY_STANDARDS.desserts,
];

export const SECTION_IMAGES: Record<MenuCategoryId, string> = {
  appetizers: '/assets/aistudio/image_5c1e3f39.png',
  salads: '/assets/aistudio/image_270cf016.png',
  soups: '/assets/aistudio/image_9d9496b8.png',
  sides: '/assets/aistudio/image_411935c2.png',
  main_course: '/assets/aistudio/image_7e25aeb2.png',
  desserts: '/assets/aistudio/image_ba3135cc.png',
};

export const UNIT_OPTIONS = [
  'جم',
  'كجم',
  'مللي',
  'لتر',
  'قطعة',
  'ملعقة كبيرة',
  'ملعقة صغيرة',
  'كوب',
] as const;

export const CURRENCY_OPTIONS = [
  { code: 'EGP', symbol: 'ج.م', label: 'جنيه مصري (ج.م)' },
  { code: 'SAR', symbol: 'ر.س', label: 'ريال سعودي (ر.س)' },
  { code: 'AED', symbol: 'د.إ', label: 'درهم إماراتي (د.إ)' },
  { code: 'USD', symbol: '$', label: 'دولار أمريكي ($)' },
] as const;

export interface IngredientItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitCost: number;
}

export interface Recipe {
  id: string;
  nameZh: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  category: MenuCategoryId;
  imageUrl: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  portionWeightGrams: number;
  tools: string[];
  responsibleChef: string;
  platingAppearance: string;
  texture: string;
  spiceBufferPercent: number;
  operatingCostPerPlate: number;
  targetFoodCostPercent: number;
  manualSellingPrice: number | null;
  currency: string;
  menuEngineeringClass: MenuEngineeringClass;
  isSignature: boolean;
  isSpicy?: boolean;
  isSushi?: boolean;
  isYouthTrend?: boolean;
  popularityScore: number;
  strengths: string;
  weaknesses: string;
  ingredients: IngredientItem[];
  steps: string[];
  updatedAt: string;
}

export interface ProjectInfo {
  restaurantNameZh: string;
  restaurantNameAr: string;
  restaurantNameEn: string;
  kitchenType: string;
  representativeName: string;
  supervisors?: string[];
  teamMembers: string[];
  menuTheme: 'ivory' | 'bistro' | 'sage';
}

export const DEFAULT_PROJECT_INFO: ProjectInfo = {
  restaurantNameZh: '京焰 · JING & EMBER',
  restaurantNameAr: 'جينغ وإمبر — المطعم الصيني والسوشي السحابي الذكي',
  restaurantNameEn: 'JING & EMBER — Modern Chinese & Sushi Cloud Kitchen',
  kitchenType: 'المطبخ الصيني العصري والسوشي السحابي (Modern Chinese Wok & Sushi Bar)',
  representativeName: 'بسمله عادل عبدالعظيم',
  supervisors: ['دكتور أحمد أنور', 'دكتور مساعد ياسين'],
  teamMembers: [
    'بسمله عادل عبدالعظيم',
    'نوال السعيد شعبان',
    'فاطمه محسن سلام',
    'نورا يوسف صيام',
    'شروق نصر على',
  ],
  menuTheme: 'bistro',
};

export type FoodCostStatus = 'optimal' | 'low' | 'high';

export interface CostingBreakdown {
  ingredientsSubtotal: number;
  bufferAmount: number;
  totalBatchCost: number;
  costPerPlate: number;
  operatingCostPerPlate: number;
  totalUnitCostWithOps: number;
  sellingPrice: number;
  effectiveFoodCostPercent: number;
  grossProfitPerPlate: number;
  netProfitPerPlate: number;
  grossMarginPercent: number;
  netMarginPercent: number;
  totalBatchRevenue: number;
  totalBatchProfit: number;
  costPer100g: number;
  fcStatus: FoodCostStatus;
  categoryStandard: CategoryStandard;
}

export function calculateRecipeCosting(recipe: Recipe): CostingBreakdown {
  const categoryStandard = CATEGORY_STANDARDS[recipe.category] || CATEGORY_STANDARDS.main_course;
  const servings = Math.max(1, recipe.servings || 1);
  const bufferPct = Math.max(0, recipe.spiceBufferPercent || 0);
  const operatingCostPerPlate = Math.max(0, recipe.operatingCostPerPlate || 0);

  const ingredientsSubtotal = recipe.ingredients.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitCost) || 0),
    0
  );

  const bufferAmount = ingredientsSubtotal * (bufferPct / 100);
  const totalBatchCost = ingredientsSubtotal + bufferAmount;
  const costPerPlate = totalBatchCost / servings;
  const totalUnitCostWithOps = costPerPlate + operatingCostPerPlate;

  const targetFc = Math.max(
    1,
    Math.min(99, recipe.targetFoodCostPercent || categoryStandard.recommendedFc)
  );
  const hasManualPrice =
    recipe.manualSellingPrice !== null &&
    recipe.manualSellingPrice !== undefined &&
    recipe.manualSellingPrice > 0;

  const sellingPrice = hasManualPrice
    ? (recipe.manualSellingPrice as number)
    : costPerPlate / (targetFc / 100);

  const effectiveFoodCostPercent =
    sellingPrice > 0 ? (costPerPlate / sellingPrice) * 100 : targetFc;

  const grossProfitPerPlate = sellingPrice - costPerPlate;
  const netProfitPerPlate = sellingPrice - totalUnitCostWithOps;
  const grossMarginPercent = sellingPrice > 0 ? (grossProfitPerPlate / sellingPrice) * 100 : 0;
  const netMarginPercent = sellingPrice > 0 ? (netProfitPerPlate / sellingPrice) * 100 : 0;

  const totalBatchRevenue = sellingPrice * servings;
  const totalBatchProfit = grossProfitPerPlate * servings;
  const costPer100g =
    recipe.portionWeightGrams > 0 ? (costPerPlate / recipe.portionWeightGrams) * 100 : 0;

  let fcStatus: FoodCostStatus = 'optimal';
  if (effectiveFoodCostPercent < categoryStandard.minFc - 0.05) {
    fcStatus = 'low';
  } else if (effectiveFoodCostPercent > categoryStandard.maxFc + 0.05) {
    fcStatus = 'high';
  }

  return {
    ingredientsSubtotal,
    bufferAmount,
    totalBatchCost,
    costPerPlate,
    operatingCostPerPlate,
    totalUnitCostWithOps,
    sellingPrice,
    effectiveFoodCostPercent,
    grossProfitPerPlate,
    netProfitPerPlate,
    grossMarginPercent,
    netMarginPercent,
    totalBatchRevenue,
    totalBatchProfit,
    costPer100g,
    fcStatus,
    categoryStandard,
  };
}

export function formatNum(value: number, maxDecimals = 3): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Number(value.toFixed(maxDecimals));
  return rounded.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

export function formatCurrency(value: number, currencySymbol: string, decimals = 2): string {
  if (!Number.isFinite(value)) return `0 ${currencySymbol}`;
  return `${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} ${currencySymbol}`;
}
