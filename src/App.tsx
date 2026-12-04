import { useEffect, useState } from 'react';
import { DEFAULT_RECIPES } from './data/defaultRecipes';
import { DEFAULT_SAUCES, SauceRecipe } from './data/defaultSauces';
import {
  CATEGORY_STANDARDS,
  DEFAULT_PROJECT_INFO,
  ProjectInfo,
  Recipe,
  SECTION_IMAGES,
} from './types/recipe';
import { TopBar, WorkspaceTab } from './components/TopBar';
import { RecipeSidebar } from './components/RecipeSidebar';
import { RecipeEditor } from './components/RecipeEditor';
import { DualSheetPreview } from './components/DualSheetPreview';
import { MenuDesignerView } from './components/MenuDesignerView';
import { MenuMatrixView } from './components/MenuMatrixView';
import { PresentationQualityView } from './components/PresentationQualityView';
import { SaucesCostingView } from './components/SaucesCostingView';
import { CartItem, QrMenuStorefront } from './components/QrMenuStorefront';

const STORAGE_RECIPES_KEY = 'jing_ember_recipes_v8';
const STORAGE_SAUCES_KEY = 'jing_ember_sauces_v1';
const STORAGE_PROJECT_KEY = 'jing_ember_project_v8';

function loadInitialRecipes(): Recipe[] {
  try {
    const raw = localStorage.getItem(STORAGE_RECIPES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to 60 default JING & EMBER recipes
  }
  return DEFAULT_RECIPES;
}

function normalizeTeamName(name: string): string {
  return name.trim() === 'سمله عادل عبدالعظيم' ? 'بسمله عادل عبدالعظيم' : name;
}

function loadInitialProject(): ProjectInfo {
  try {
    const raw = localStorage.getItem(STORAGE_PROJECT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const merged = { ...DEFAULT_PROJECT_INFO, ...parsed };
        return {
          ...merged,
          representativeName: normalizeTeamName(merged.representativeName || ''),
          teamMembers: Array.isArray(merged.teamMembers)
            ? merged.teamMembers.map((m: string) => normalizeTeamName(String(m)))
            : DEFAULT_PROJECT_INFO.teamMembers,
        };
      }
    }
  } catch {
    // Fallback
  }
  return DEFAULT_PROJECT_INFO;
}

function loadInitialSauces(): SauceRecipe[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAUCES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default master sauces
  }
  return DEFAULT_SAUCES;
}

export default function App() {
  const [recipes, setRecipes] = useState<Recipe[]>(loadInitialRecipes);
  const [sauces, setSauces] = useState<SauceRecipe[]>(loadInitialSauces);
  const [projectInfo, setProjectInfo] = useState<ProjectInfo>(loadInitialProject);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(() => {
    const initial = loadInitialRecipes();
    return initial[0]?.id ?? '';
  });

  // Standalone Interactive Presentation Deck (entry) vs Separated QR Menu vs Back-Office Suite
  const [appSurface, setAppSurface] = useState<'presentation' | 'qr' | 'admin'>('presentation');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('editor');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RECIPES_KEY, JSON.stringify(recipes));
    } catch {
      // Ignore storage quota errors
    }
  }, [recipes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAUCES_KEY, JSON.stringify(sauces));
    } catch {
      // Ignore storage quota errors
    }
  }, [sauces]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROJECT_KEY, JSON.stringify(projectInfo));
    } catch {
      // Ignore storage quota errors
    }
  }, [projectInfo]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  };

  const selectedRecipe =
    recipes.find((r) => r.id === selectedRecipeId) ?? recipes[0] ?? DEFAULT_RECIPES[0];

  const handleUpdateRecipe = (updated: Recipe) => {
    setRecipes((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleCreateRecipe = () => {
    const newId = `recipe-${Date.now()}`;
    const newRecipe: Recipe = {
      id: newId,
      nameZh: '京焰招牌新品',
      nameAr: 'صنف صيني جديد',
      nameEn: 'New Wok Signature Dish',
      descriptionAr: 'وصفة قياسية جديدة من مطبخ جينغ وإمبر السحابي.',
      category: 'main_course',
      imageUrl: SECTION_IMAGES.main_course,
      prepTimeMinutes: 15,
      cookTimeMinutes: 15,
      servings: 4,
      portionWeightGrams: 260,
      tools: ['مقلاة ووك كربون', 'ميزان رقمي', 'ملعقة ووك'],
      responsibleChef: 'الشيف التنفيذي للووك والأطباق الرئيسية (الشيف محمد البنا)',
      platingAppearance: 'يُقدَّم ساخناً في عبوة حرارية مقسمة باللون الأسود والذهبي مع رشة سمسم.',
      texture: 'طراوة فائقة مع صلصة لامعة متماسكة على الحواف.',
      spiceBufferPercent: 5,
      operatingCostPerPlate: 22,
      targetFoodCostPercent: CATEGORY_STANDARDS.main_course.recommendedFc,
      manualSellingPrice: null,
      currency: 'ج.م',
      menuEngineeringClass: 'star',
      isSignature: true,
      popularityScore: 85,
      strengths: 'وصفة مرنة عالية الربحية.',
      weaknesses: 'تحتاج متابعة تكلفة الخامات أسبوعياً.',
      ingredients: [
        {
          id: `ing-${Date.now()}`,
          name: 'مكون رئيسي',
          quantity: 600,
          unit: 'جم',
          unitCost: 0.25,
        },
      ],
      steps: ['تحضير المكونات وتتبيلها وفق المعايير القياسية والطهي على نار الووك العالية.'],
      updatedAt: new Date().toISOString(),
    };
    setRecipes((prev) => [newRecipe, ...prev]);
    setSelectedRecipeId(newId);
    setAppSurface('admin');
    setActiveTab('editor');
  };

  const handleDuplicateRecipe = (id: string) => {
    const target = recipes.find((r) => r.id === id);
    if (!target) return;
    const copyId = `recipe-${Date.now()}`;
    const copy: Recipe = {
      ...target,
      id: copyId,
      nameZh: `${target.nameZh} (複製)`,
      nameAr: `${target.nameAr} (نسخة)`,
      nameEn: `${target.nameEn} (Copy)`,
      ingredients: target.ingredients.map((ing, idx) => ({
        ...ing,
        id: `${copyId}-ing-${idx}`,
      })),
      steps: [...target.steps],
      updatedAt: new Date().toISOString(),
    };
    setRecipes((prev) => [copy, ...prev]);
    setSelectedRecipeId(copyId);
  };

  const handleDeleteRecipe = (id: string) => {
    if (recipes.length <= 1) return;
    const remaining = recipes.filter((r) => r.id !== id);
    setRecipes(remaining);
    if (selectedRecipeId === id && remaining[0]) {
      setSelectedRecipeId(remaining[0].id);
    }
  };

  const handleResetDefaults = () => {
    setRecipes(DEFAULT_RECIPES);
    setProjectInfo(DEFAULT_PROJECT_INFO);
    setSelectedRecipeId(DEFAULT_RECIPES[0].id);
  };

  const handleAddToCart = (dish: Recipe, quantity = 1) => {
    const safeQty = Math.max(1, Math.round(quantity));
    setCart((prev) => {
      const existing = prev.find((i) => i.recipe.id === dish.id);
      if (existing) {
        return prev.map((i) =>
          i.recipe.id === dish.id ? { ...i, quantity: i.quantity + safeQty } : i
        );
      }
      return [...prev, { recipe: dish, quantity: safeQty }];
    });
    showToast(`تمت إضافة "${dish.nameAr}" (${safeQty}) إلى السلة`);
  };

  const handleUpdateCartQty = (recipeId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.recipe.id === recipeId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (recipeId: string) => {
    setCart((prev) => prev.filter((item) => item.recipe.id !== recipeId));
  };

  return (
    <>
      {appSurface === 'presentation' ? (
        <PresentationQualityView
          recipes={recipes}
          sauces={sauces}
          projectInfo={projectInfo}
          standalone
          onSelectRecipeForEdit={(id) => {
            setSelectedRecipeId(id);
            setAppSurface('admin');
            setActiveTab('editor');
          }}
          onOpenQrMenu={() => setAppSurface('qr')}
          onOpenAdmin={() => {
            setAppSurface('admin');
            setActiveTab('editor');
          }}
        />
      ) : appSurface === 'qr' ? (
        <QrMenuStorefront
          recipes={recipes}
          projectInfo={projectInfo}
          cart={cart}
          onAddToCart={(dish) => handleAddToCart(dish, 1)}
          onUpdateCartQty={handleUpdateCartQty}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={() => setCart([])}
          onSwitchToAdmin={() => setAppSurface('admin')}
          onOpenPresentation={() => setAppSurface('presentation')}
        />
      ) : (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
          <TopBar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onOpenQrMenu={() => setAppSurface('qr')}
          />

          <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-16">
            {activeTab === 'matrix' ? (
              <MenuMatrixView
                recipes={recipes}
                projectInfo={projectInfo}
                onSelectRecipeForEdit={(id) => {
                  setSelectedRecipeId(id);
                  setActiveTab('editor');
                }}
              />
            ) : activeTab === 'presentation' ? (
              <PresentationQualityView
                recipes={recipes}
                sauces={sauces}
                projectInfo={projectInfo}
                onSelectRecipeForEdit={(id) => {
                  setSelectedRecipeId(id);
                  setActiveTab('editor');
                }}
                onOpenQrMenu={() => setAppSurface('qr')}
              />
            ) : activeTab === 'sauces' ? (
              <SaucesCostingView
                sauces={sauces}
                projectInfo={projectInfo}
                onUpdateSauce={(updated) =>
                  setSauces((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
                }
                onResetSauces={() => setSauces(DEFAULT_SAUCES)}
              />
            ) : activeTab === 'menu' ? (
              <MenuDesignerView
                recipes={recipes}
                projectInfo={projectInfo}
                onUpdateProjectInfo={setProjectInfo}
                onSelectRecipeForEdit={(id) => {
                  setSelectedRecipeId(id);
                  setActiveTab('editor');
                }}
              />
            ) : (
              <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
                <RecipeSidebar
                  recipes={recipes}
                  selectedRecipeId={selectedRecipe.id}
                  onSelectRecipe={(id) => setSelectedRecipeId(id)}
                  onDuplicateRecipe={handleDuplicateRecipe}
                  onDeleteRecipe={handleDeleteRecipe}
                  onResetDefaults={handleResetDefaults}
                />

                <div className="flex-1 min-w-0 w-full">
                  {activeTab === 'editor' ? (
                    <RecipeEditor
                      recipe={selectedRecipe}
                      allRecipes={recipes}
                      onChange={handleUpdateRecipe}
                      onCreateRecipe={handleCreateRecipe}
                      onOpenSheets={() => setActiveTab('sheets')}
                    />
                  ) : (
                    <DualSheetPreview
                      recipe={selectedRecipe}
                      allRecipes={recipes}
                      projectInfo={projectInfo}
                      onBackToEditor={() => setActiveTab('editor')}
                    />
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {/* Non-intrusive Cart Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-6 left-4 right-4 sm:right-auto sm:left-6 z-50 px-4 py-2.5 bg-amber-500 text-stone-950 text-xs font-bold rounded-xl shadow-lg text-center sm:text-right"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
}
