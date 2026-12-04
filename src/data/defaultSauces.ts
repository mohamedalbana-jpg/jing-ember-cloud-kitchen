import { IngredientItem, ProjectInfo, formatNum } from '../types/recipe';
import * as XLSX from 'xlsx';

export interface SauceRecipe {
  id: string;
  nameZh: string;
  nameAr: string;
  nameEn: string;
  sauceType: 'صوص ووك وطهي' | 'تتبيلة بروتين' | 'صوص سوشي ومقبلات' | 'تتبيلة سلطات';
  yieldQuantityMl: number;
  servingsCount: number;
  portionMl: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  spiceBufferPercent: number;
  storageTemp: string;
  shelfLife: string;
  responsibleChef: string;
  tools: string[];
  usedInDishes: string[];
  textureAndColor: string;
  ingredients: IngredientItem[];
  steps: string[];
}

export interface SauceCostingBreakdown {
  ingredientsSubtotal: number;
  bufferAmount: number;
  totalBatchCost: number;
  costPerServing: number;
  costPer100Ml: number;
}

export function calculateSauceCosting(sauce: SauceRecipe): SauceCostingBreakdown {
  const servings = Math.max(1, sauce.servingsCount || 1);
  const yieldMl = Math.max(1, sauce.yieldQuantityMl || 100);
  const bufferPct = Math.max(0, sauce.spiceBufferPercent || 0);

  const ingredientsSubtotal = sauce.ingredients.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitCost) || 0),
    0
  );
  const bufferAmount = ingredientsSubtotal * (bufferPct / 100);
  const totalBatchCost = ingredientsSubtotal + bufferAmount;
  const costPerServing = totalBatchCost / servings;
  const costPer100Ml = (totalBatchCost / yieldMl) * 100;

  return {
    ingredientsSubtotal,
    bufferAmount,
    totalBatchCost,
    costPerServing,
    costPer100Ml,
  };
}

const makeSauceIng = (
  prefix: string,
  items: [string, number, string, number][]
): IngredientItem[] =>
  items.map(([name, quantity, unit, unitCost], idx) => ({
    id: `${prefix}-ing-${idx + 1}`,
    name,
    quantity,
    unit,
    unitCost,
  }));

export const DEFAULT_SAUCES: SauceRecipe[] = [
  {
    id: 'sauce-01-hoisin-glaze',
    nameZh: '京焰北京烤鴨甜麵醬',
    nameAr: 'صوص الهويسن الكلاسيكي المعتق',
    nameEn: 'Imperial Hoisin & Molasses Glaze',
    sauceType: 'صوص ووك وطهي',
    yieldQuantityMl: 1000,
    servingsCount: 20,
    portionMl: 50,
    prepTimeMinutes: 10,
    cookTimeMinutes: 15,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '14 يوماً في وعاء زجاجي محكم',
    responsibleChef: 'شيف الصوصات والتجهيز المركزي (الشيف لي مين)',
    tools: ['كسرولة ستانلس سميكة', 'مضرب سلك', 'ميزان رقمي', 'عبوة ضغط زجاجية'],
    usedInDishes: ['بط بكين الإمبراطوري', 'دجاج بالكاجو والمشروم', 'سبرينغ رول البط', 'تشار سيو باو'],
    textureAndColor: 'قوام مخملي كثيف لامع بلون بني داكن متوازن بين الملوحة والحلاوة.',
    ingredients: makeSauceIng('sauce-01', [
      ['معجون فول الصويا المخمر الأسود', 380, 'جم', 0.24],
      ['صويا صوص داكن معتق', 180, 'مللي', 0.16],
      ['عسل أسود / مالتوز', 160, 'جم', 0.12],
      ['زيت سمسم محمص أصلي', 70, 'مللي', 0.38],
      ['خل أرز صيني أسود', 90, 'مللي', 0.14],
      ['ثوم مفروم ناعم', 45, 'جم', 0.09],
      ['بهارات صينية خمسة (Five Spice)', 15, 'جم', 0.45],
      ['مرق دجاج مركز دافئ', 120, 'مللي', 0.05],
    ]),
    steps: [
      'يُشوح الثوم المفروم في نصف كمية زيت السمسم على نار هادئة لمدة 45 ثانية حتى تفوح رائحته دون أن يتحمر.',
      'يُضاف معجون الصويا المخمر والصويا الداكنة والعسل وخل الأرز والمرق مع الخفق المستمر حتى التجانس.',
      'يُترك الخليط على نار هادئة 12 دقيقة حتى يتكثف ويصبح قوامه لامعاً، ثم تُضاف البهارات الخمسة وباقي زيت السمسم.',
      'يُصفى الصوص بمصفاة دقيقة ويُعبأ في حاويات معقمة ويُحفظ مبرداً عند 4°م.',
    ],
  },
  {
    id: 'sauce-02-kung-pao-truffle',
    nameZh: '黑松露宮保風味醬',
    nameAr: 'صوص الكونغ باو بالكمأة وفلفل سيشوان',
    nameEn: 'Truffle & Sichuan Pepper Kung Pao Sauce',
    sauceType: 'صوص ووك وطهي',
    yieldQuantityMl: 1000,
    servingsCount: 20,
    portionMl: 50,
    prepTimeMinutes: 10,
    cookTimeMinutes: 8,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '10 أيام مبرد',
    responsibleChef: 'الشيف التنفيذي للووك (الشيف محمد البنا)',
    tools: ['وعاء ستانلس', 'مضرب خلط', 'مطحنة فلفل سيشوان'],
    usedInDishes: ['واغيو كونغ باو بالكمأة', 'دجاج سيشوان الحار بالكاجو', 'لحم منغولي مكرمل'],
    textureAndColor: 'صوص كهرماني عميق لامع بنكهة الكمأة وخدر فلفل سيشوان العطري.',
    ingredients: makeSauceIng('sauce-02', [
      ['صويا صوص فاتح ممتاز', 260, 'مللي', 0.16],
      ['صويا صوص داكن معتق', 90, 'مللي', 0.18],
      ['خل أرز تشينكيانغ الأسود', 160, 'مللي', 0.15],
      ['عسل أبيض / سكر نخيل', 140, 'جم', 0.14],
      ['زيت كمأة سوداء أصلي', 35, 'مللي', 1.45],
      ['مرق بقري صافي', 220, 'مللي', 0.06],
      ['نشا ذرة للربط', 45, 'جم', 0.06],
      ['فلفل سيشوان محمص ومطحون', 18, 'جم', 0.55],
    ]),
    steps: [
      'يُخلط الصويا الفاتح والداكن وخل الأرز والعسل والمرق في وعاء بارد ويُذاب النشا بالكامل.',
      'يُرفع الخليط على نار متوسطة مع التحريك حتى يبدأ بالغليان ويصبح شفافاً لامعاً.',
      'يُرفع عن النار ويُضاف زيت الكمأة وفلفل سيشوان المحمص ويُقلب برفق للاحتفاظ بالزيوت الطيارة.',
    ],
  },
  {
    id: 'sauce-03-dynamite-spicy-mayo',
    nameZh: '爆漿香辣蜂蜜美乃滋',
    nameAr: 'صوص الديناميت والسيراتشا بالعسل',
    nameEn: 'Dynamite Sriracha Honey Aioli',
    sauceType: 'صوص سوشي ومقبلات',
    yieldQuantityMl: 1000,
    servingsCount: 25,
    portionMl: 40,
    prepTimeMinutes: 12,
    cookTimeMinutes: 0,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '7 أيام مبرد',
    responsibleChef: 'شيف بار السوشي والمقبلات (الشيف تشنغ وي)',
    tools: ['خلاط غاطس / مضرب', 'زجاجة ضغط بثلاث فتحات'],
    usedInDishes: ['جمبري بانغ بانغ الذهبي', 'ديناميت شرمب ماكي', 'سوشي بركان الكابوريا', 'سبايسي تونا كريسبي رايس'],
    textureAndColor: 'قوام كريمي برتقالي زاهي يجمع الدسامة اليابانية واللسعة الحلوة الحارة.',
    ingredients: makeSauceIng('sauce-03', [
      ['مايونيز ياباني (Kewpie Style)', 620, 'جم', 0.22],
      ['صلصة سيراتشا حارة', 190, 'جم', 0.18],
      ['عسل أبيض صافي', 95, 'جم', 0.19],
      ['معجون شيلي بالثوم', 45, 'جم', 0.16],
      ['عصير ليمون يوزو / لايم طازج', 35, 'مللي', 0.12],
      ['زيت سمسم محمص', 15, 'مللي', 0.38],
    ]),
    steps: [
      'يُخفق المايونيز الياباني في وعاء بارد ثم تُضاف السيراتشا ومعجون الشيلي تدريجياً.',
      'يُمزج العسل وعصير الليمون وزيت السمسم حتى يصبح الصوص حريرياً بدون تكتل.',
      'يُعبأ في زجاجات ضغط (Squeeze Bottles) ويُبرد ساعتين قبل التقديم لتمتزج النكهات.',
    ],
  },
  {
    id: 'sauce-04-teriyaki-miso',
    nameZh: '白味噌照燒炙烤醬',
    nameAr: 'صوص الترياكي الياباني بالميسو الأبيض',
    nameEn: 'Roasted White Miso & Teriyaki Glaze',
    sauceType: 'صوص سوشي ومقبلات',
    yieldQuantityMl: 1000,
    servingsCount: 20,
    portionMl: 50,
    prepTimeMinutes: 8,
    cookTimeMinutes: 18,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '14 يوماً مبرد',
    responsibleChef: 'شيف بار السوشي والووك (الشيف تشنغ وي)',
    tools: ['كسرولة سميكة', 'مصفاة شبكية', 'ميزان إلكتروني'],
    usedInDishes: ['فيليه سلمون بالترياكي والميسو', 'تونا كريسبي رايس', 'بوكي السلمون المشوي'],
    textureAndColor: 'تزجيج ذهبي داكن لامع بنكهة أومامي عميقة مثالي للأسماك والسلالمون.',
    ingredients: makeSauceIng('sauce-04', [
      ['صويا صوص ياباني قليل الصوديوم', 340, 'مللي', 0.19],
      ['عصير عنب أبيض / بديل ميرين حلال', 260, 'مللي', 0.14],
      ['معجون ميسو أبيض ياباني', 150, 'جم', 0.35],
      ['سكر بني ناعم', 160, 'جم', 0.08],
      ['زنجبيل طازج مهروس', 50, 'جم', 0.11],
      ['ثوم مهروس', 25, 'جم', 0.09],
      ['نشا ذرة مذاب بالماء', 25, 'جم', 0.06],
    ]),
    steps: [
      'تُغلى الصويا مع بديل الميرين والسكر البني والزنجبيل والثوم لمدة 10 دقائق على نار هادئة.',
      'يُخفف معجون الميسو الأبيض بكمية قليلة من الصوص الدافئ ثم يُعاد للقدر دون غليان شديد.',
      'يُربط بخليط النشا حتى يلتصق بظهر الملعقة ويُصفى من شرائح الزنجبيل.',
    ],
  },
  {
    id: 'sauce-05-sichuan-chili-oil',
    nameZh: '川味酥脆紅油辣子',
    nameAr: 'زيت الفلفل السيشواني المقرمش بالتوابل',
    nameEn: 'Sichuan Crispy Chili Oil (Lao Gan Ma Craft)',
    sauceType: 'تتبيلة سلطات',
    yieldQuantityMl: 1000,
    servingsCount: 33,
    portionMl: 30,
    prepTimeMinutes: 15,
    cookTimeMinutes: 20,
    spiceBufferPercent: 5,
    storageTemp: 'درجة حرارة الغرفة / مبرد',
    shelfLife: '30 يوماً في برطمان معقم',
    responsibleChef: 'شيف الصوصات والتجهيز المركزي (الشيف لي مين)',
    tools: ['ووك عميق', 'ترمومتر زيت رقمي', 'برطمانات زجاجية مقاومة للحرارة'],
    usedInDishes: ['نودلز دان دان السيشوانية', 'سلطة الخيار المهروس', 'شياو لونغ باو', 'غيو زا المقرمشة', 'إيدامامي بالثوم الحار'],
    textureAndColor: 'زيت ياقوتي أحمر مشبع بقطع الفلفل المجروش والسمسم المحمص والثوم المقرمش.',
    ingredients: makeSauceIng('sauce-05', [
      ['زيت دوار شمس نقي', 680, 'مللي', 0.09],
      ['رقائق فلفل أحمر سيشواني خشن', 140, 'جم', 0.28],
      ['ثوم شرائح مقرمش', 60, 'جم', 0.15],
      ['سمسم أبيض محمص', 50, 'جم', 0.18],
      ['فول سوداني مجروش محمص', 45, 'جم', 0.16],
      ['ينسون نجمي وعود قرفة وورق غار', 25, 'جم', 0.35],
      ['فلفل سيشوان كامل', 15, 'جم', 0.55],
    ]),
    steps: [
      'يُسخن الزيت مع الينسون النجمي والقرفة وفلفل سيشوان على نار هادئة عند 135°م لمدة 15 دقيقة لاستخلاص العطر ثم تُصفى البهارات الصحيحة.',
      'تُوضع رقائق الفلفل والسمسم والثوم المقرمش والفول السوداني في وعاء معدني مقاوم للحرارة.',
      'يُسكب الزيت الساخن تدريجياً على دفعتين (عند 160°م ثم 125°م) مع التقليب المستمر لتفادي احتراق الفلفل.',
    ],
  },
  {
    id: 'sauce-06-char-siu-marinade',
    nameZh: '秘製蜜汁叉燒醃醬',
    nameAr: 'تتبيلة وصوص التشار سيو المكرمل',
    nameEn: 'Cantonese Char Siu Honey BBQ Marinade',
    sauceType: 'تتبيلة بروتين',
    yieldQuantityMl: 1000,
    servingsCount: 20,
    portionMl: 50,
    prepTimeMinutes: 10,
    cookTimeMinutes: 10,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '12 يوماً مبرد',
    responsibleChef: 'شيف قسم الديم سوم واللحوم (الشيف تشنغ وي)',
    tools: ['خلاط يدوي', 'وعاء تتبيل عميق', 'مقلاة صلصات'],
    usedInDishes: ['فطائر تشار سيو باو', 'بط مشوي مكرمل', 'تتبيلة شرائح اللحم المشوي'],
    textureAndColor: 'تتبيلة كثيفة حمراء داكنة تمنح اللحوم كرملة ولمعاناً عسلياً فاخراً.',
    ingredients: makeSauceIng('sauce-06', [
      ['صلصة هويسن أساسية', 320, 'جم', 0.24],
      ['عسل زهور طبيعي', 240, 'جم', 0.19],
      ['صويا صوص داكنة', 150, 'مللي', 0.18],
      ['صلصة محار فاخرة', 140, 'جم', 0.21],
      ['معجون خوخ / شمندر أحمر طبيعي للون', 60, 'جم', 0.14],
      ['زيت سمسم وثوم مفروم', 65, 'مللي', 0.25],
      ['بهارات خمسة وفلفل أبيض', 25, 'جم', 0.42],
    ]),
    steps: [
      'تُخلط جميع المكونات في وعاء على البارد ثم تُسخن 8 دقائق حتى يذوب العسل تماماً وتتجانس النكهات.',
      'تُبرد التتبيلة تماماً قبل نقع اللحوم بها لمدة لا تقل عن 6 ساعات، ويُحتفظ بثلث الكمية للتلميع عند الشواء.',
    ],
  },
  {
    id: 'sauce-07-oyster-garlic-wok',
    nameZh: '廣式蒜蓉濃香蠔油汁',
    nameAr: 'صوص المحار والثوم والصويا الكانتونية',
    nameEn: 'Cantonese Oyster & Roasted Garlic Wok Sauce',
    sauceType: 'صوص ووك وطهي',
    yieldQuantityMl: 1000,
    servingsCount: 20,
    portionMl: 50,
    prepTimeMinutes: 10,
    cookTimeMinutes: 10,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '10 أيام مبرد',
    responsibleChef: 'شيف الووك والأطباق الجانبية (الشيف أحمد محمود)',
    tools: ['كسرولة', 'مبشرة ثوم دقيقة', 'مصفاة'],
    usedInDishes: ['لحم بالبروكلي', 'بيف تشاو مين', 'بوك تشوي بالثوم', 'قاروص بحري على البخار', 'فاصوليا سيشوانية'],
    textureAndColor: 'صلصة لامعة مالحة متوازنة غنية بنكهة المحار والثوم المشوح.',
    ingredients: makeSauceIng('sauce-07', [
      ['صلصة محار أصلية مركزة', 420, 'جم', 0.22],
      ['صويا صوص فاتح كانتونيز', 220, 'مللي', 0.17],
      ['مرق دجاج أو خضار مركز', 220, 'مللي', 0.05],
      ['زيت سمسم', 45, 'مللي', 0.38],
      ['ثوم مفروم ناعم', 55, 'جم', 0.09],
      ['سكر أبيض وفلفل أبيض', 20, 'جم', 0.08],
      ['نشا ذرة', 20, 'جم', 0.06],
    ]),
    steps: [
      'يُشوح الثوم في نصف كمية زيت السمسم لثوانٍ ثم تُضاف صلصة المحار والصويا والمرق والسكر.',
      'يُضاف نشا الذرة المذاب مع التحريك المستمر دقيقتين حتى يلمع الصوص وتُختم النكهة بباقي زيت السمسم.',
    ],
  },
  {
    id: 'sauce-08-unagi-sushi-glaze',
    nameZh: '壽司黃金鰻魚甜醬',
    nameAr: 'صوص الإيناجي الحلو لرولات السوشي',
    nameEn: 'Reduced Sweet Unagi Sushi Glaze',
    sauceType: 'صوص سوشي ومقبلات',
    yieldQuantityMl: 1000,
    servingsCount: 33,
    portionMl: 30,
    prepTimeMinutes: 5,
    cookTimeMinutes: 25,
    spiceBufferPercent: 5,
    storageTemp: 'درجة حرارة الغرفة / مبرد',
    shelfLife: '21 يوماً مبرد',
    responsibleChef: 'شيف بار السوشي (الشيف تشنغ وي)',
    tools: ['قدر تقليص', 'زجاجة تزيين رفيعة الرأس'],
    usedInDishes: ['سوشي التنين الذهبي', 'رول بركان الكابوريا', 'رول ديناميت شرمب'],
    textureAndColor: 'قوام شراب كثيف لامع كالعسل الداكن يرسم خطوطاً متماسكة فوق رولات السوشي.',
    ingredients: makeSauceIng('sauce-08', [
      ['صويا صوص ياباني فاخر', 420, 'مللي', 0.19],
      ['سكر قصب نقي', 320, 'جم', 0.06],
      ['بديل ميرين حلال (عصير عنب أبيض مخفض)', 240, 'مللي', 0.14],
      ['زنجبيل طازج شرائح', 20, 'جم', 0.11],
    ]),
    steps: [
      'تُوضع جميع المكونات في قدر سميك القاع على نار متوسطة حتى يذوب السكر.',
      'تُخفف النار ويُترك المزيج يُختزل ببطء لمدة 22 دقيقة حتى ينخفض حجمه بمقدار الثلث ويصبح قوامه كالعسل الخفيف عند تبريده.',
    ],
  },
  {
    id: 'sauce-09-sweet-and-sour',
    nameZh: '天然鳳梨糖醋酸甜汁',
    nameAr: 'صوص سويت آند ساور بالأناناس الطبيعي',
    nameEn: 'Natural Pineapple & Hibiscus Sweet and Sour Sauce',
    sauceType: 'صوص ووك وطهي',
    yieldQuantityMl: 1000,
    servingsCount: 16,
    portionMl: 62,
    prepTimeMinutes: 10,
    cookTimeMinutes: 12,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '8 أيام مبرد',
    responsibleChef: 'الشيف التنفيذي للووك (الشيف محمد البنا)',
    tools: ['خلاط', 'مقلاة ستانلس', 'مصفاة'],
    usedInDishes: ['دجاج سويت آند ساور بالأناناس', 'أجنحة ومقبلات مقرمشة'],
    textureAndColor: 'صوص أحمر كهرماني طبيعي بدون ألوان صناعية وبحموضة متوازنة منعشة.',
    ingredients: makeSauceIng('sauce-09', [
      ['عصير أناناس طبيعي 100%', 380, 'مللي', 0.12],
      ['معجون طماطم وكاتشب حرفي', 260, 'جم', 0.11],
      ['خل أرز أبيض', 150, 'مللي', 0.12],
      ['سكر بني فاتح', 160, 'جم', 0.08],
      ['زنجبيل وثوم مبشور', 25, 'جم', 0.1],
      ['نشا ذرة للربط', 25, 'جم', 0.06],
    ]),
    steps: [
      'يُغلى عصير الأناناس مع معجون الطماطم وخل الأرز والسكر البني والزنجبيل 8 دقائق.',
      'يُربط بنشا الذرة المذاب حتى يصل للّمعان المطلوب ويُعبأ للاستخدام السريع في الووك أو كبسولات التوصيل المنفصلة.',
    ],
  },
  {
    id: 'sauce-10-orange-tso-citrus',
    nameZh: '陳皮香橙左宗棠醬',
    nameAr: 'صوص البرتقال الطازج والجنرال تسو بالزنجبيل',
    nameEn: 'Fresh Orange Peel & General Tso Citrus Glaze',
    sauceType: 'صوص ووك وطهي',
    yieldQuantityMl: 1000,
    servingsCount: 18,
    portionMl: 55,
    prepTimeMinutes: 12,
    cookTimeMinutes: 12,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '7 أيام مبرد',
    responsibleChef: 'الشيف التنفيذي للووك (الشيف محمد البنا)',
    tools: ['عصارة حمضيات', 'مبشرة قشر برتقال (Zester)', 'قدر صلصة'],
    usedInDishes: ['دجاج البرتقال المقرمش', 'دجاج جنرال تسو بالبروكلي', 'جمبري جينغ بالسمسم'],
    textureAndColor: 'تزجيج برتقالي ذهبي غني بعطر قشر البرتقال المحمص والزنجبيل الحار الخفيف.',
    ingredients: makeSauceIng('sauce-10', [
      ['عصير برتقال طازج معصور', 420, 'مللي', 0.07],
      ['بشر قشر برتقال طازج (بدون الجزء الأبيض)', 30, 'جم', 0.12],
      ['صويا صوص فاتح', 150, 'مللي', 0.16],
      ['عسل أبيض / سكر', 210, 'جم', 0.16],
      ['خل أرز أبيض', 110, 'مللي', 0.12],
      ['ثوم وزنجبيل وفلفل أحمر مجروش', 50, 'جم', 0.14],
      ['نشا ذرة', 30, 'جم', 0.06],
    ]),
    steps: [
      'يُشوح الثوم والزنجبيل وقشر البرتقال والفلفل المجروش في ملعقة زيت سمسم 30 ثانية.',
      'يُضاف عصير البرتقال الطازج والصويا والعسل وخل الأرز وتُترك الصلصة تتكثف ثم تُربط بالنشا.',
    ],
  },
  {
    id: 'sauce-11-black-pepper-steak',
    nameZh: '黑椒鐵板牛柳醬',
    nameAr: 'صوص الفلفل الأسود المجروش للووك واللحوم',
    nameEn: 'Crushed Tellicherry Black Pepper Wok Sauce',
    sauceType: 'صوص ووك وطهي',
    yieldQuantityMl: 1000,
    servingsCount: 20,
    portionMl: 50,
    prepTimeMinutes: 10,
    cookTimeMinutes: 14,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '10 أيام مبرد',
    responsibleChef: 'الشيف التنفيذي للووك (الشيف محمد البنا)',
    tools: ['هاون لجرش الفلفل طازجاً', 'مقلاة ووك'],
    usedInDishes: ['شرائح اللحم بالفلفل الأسود', 'اللحم المنغولي المكرمل', 'لحم بقري مقرمش حار'],
    textureAndColor: 'صلصة داكنة غنية بحبيبات الفلفل الأسود المجروش والزبدة العطرية.',
    ingredients: makeSauceIng('sauce-11', [
      ['مرق عظم بقري مركز', 380, 'مللي', 0.09],
      ['صلصة محار', 210, 'جم', 0.21],
      ['صويا صوص داكنة وفاتحة', 190, 'مللي', 0.17],
      ['فلفل أسود حب مجروش خشن طازجاً', 55, 'جم', 0.48],
      ['زبدة حيوانية ممتازة', 75, 'جم', 0.32],
      ['ثوم وبصل شالوت مفروم ناعم', 70, 'جم', 0.09],
      ['نشا ذرة', 20, 'جم', 0.06],
    ]),
    steps: [
      'يُذوب ثلث الزبدة ويُحمص فيه الفلفل الأسود المجروش والثوم والشالوت لمدة دقيقتين حتى يتصاعد العطر.',
      'يُضاف المرق البقري وصلصة المحار والصويا وتُغلى 8 دقائق ثم تُربط بالنشا وتُنهى ببقية الزبدة الباردة للّمعان.',
    ],
  },
  {
    id: 'sauce-12-imperial-plum',
    nameZh: '御膳酸甜梅子蘸醬',
    nameAr: 'صوص البرقوق والخوخ الحلو للمقرمشات',
    nameEn: 'Imperial Spiced Plum Dipping Sauce',
    sauceType: 'صوص سوشي ومقبلات',
    yieldQuantityMl: 1000,
    servingsCount: 25,
    portionMl: 40,
    prepTimeMinutes: 10,
    cookTimeMinutes: 20,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '15 يوماً مبرد',
    responsibleChef: 'شيف الصوصات والتجهيز المركزي (الشيف لي مين)',
    tools: ['خلاط طعام', 'كسرولة', 'كبسولات تغليف للصوص 40 مللي'],
    usedInDishes: ['سبرينغ رول البط المقرمش', 'توست الجمبري بالسمسم', 'دجاج كريسبي'],
    textureAndColor: 'صلصة عنبرية فاكهية ناعمة مثالية للتغميس مع المقرمشات والبط.',
    ingredients: makeSauceIng('sauce-12', [
      ['برقوق أحمر ناضج منزوع النوى', 450, 'جم', 0.11],
      ['سكر قصب بني فاتح', 240, 'جم', 0.08],
      ['خل أرز أبيض', 160, 'مللي', 0.12],
      ['زنجبيل طازج وينسون نجمي', 30, 'جم', 0.18],
      ['ماء مفلتر', 120, 'مللي', 0.01],
    ]),
    steps: [
      'يُطهى البرقوق مع الماء والسكر والخل والزنجبيل والينسون على نار متوسطة لمدة 18 دقيقة حتى ينهرس تماماً.',
      'يُزال الينسون النجمي ويُضرب الخليط بالخلاط حتى النعومة ثم يُصفى ويُعبأ في كبسولات الغمس المنفصلة.',
    ],
  },
  {
    id: 'sauce-13-sesame-black-vinegar',
    nameZh: '芝麻陳醋波奇沙拉汁',
    nameAr: 'تتبيلة السمسم المحمص وخل الأرز الأسود',
    nameEn: 'Toasted Sesame & Black Rice Vinegar Dressing',
    sauceType: 'تتبيلة سلطات',
    yieldQuantityMl: 1000,
    servingsCount: 25,
    portionMl: 40,
    prepTimeMinutes: 10,
    cookTimeMinutes: 0,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '10 أيام مبرد',
    responsibleChef: 'شيف الجارد مانجيه والسلطات (الشيف لي مين)',
    tools: ['خلاط مستحلب', 'زجاجة رجاجة لخلط التتبيلة'],
    usedInDishes: ['سلطة الخيار المهروس السيشوانية', 'سلطة الفطر الأسود', 'سلطة الدجاج بالسمسم', 'بوكي السلمون', 'سلطة الكينوا والأفوكادو'],
    textureAndColor: 'مستحلب حريري عطري يجمع حموضة الخل الأسود ونكهة السمسم المحمص.',
    ingredients: makeSauceIng('sauce-13', [
      ['زيت سمسم محمص فاخر', 240, 'مللي', 0.38],
      ['زيت نباتي خفيف للاستحلاب', 200, 'مللي', 0.09],
      ['خل أرز أسود صيني', 240, 'مللي', 0.15],
      ['صويا صوص فاتح', 160, 'مللي', 0.16],
      ['عسل أبيض', 95, 'جم', 0.19],
      ['زنجبيل وثوم مهروس ومبشور', 40, 'جم', 0.1],
      ['بذور سمسم أبيض محمص', 25, 'جم', 0.18],
    ]),
    steps: [
      'تُخفق جميع المكونات السائلة مع الزنجبيل والثوم والعسل في الخلاط على سرعة عالية حتى تتشكل تتبيلة مستحلبة متماسكة.',
      'تُضاف حبات السمسم المحمص وتُعبأ في كبسولات سلطات منفصلة لتضاف وقت التقديم.',
    ],
  },
  {
    id: 'sauce-14-wasabi-yuzu-mayo',
    nameZh: '山葵柚子香檸美乃滋',
    nameAr: 'صوص الواسابي مايونيز والليمون المنعش',
    nameEn: 'Wasabi Yuzu Citrus Mayo Dressing',
    sauceType: 'تتبيلة سلطات',
    yieldQuantityMl: 1000,
    servingsCount: 25,
    portionMl: 40,
    prepTimeMinutes: 10,
    cookTimeMinutes: 0,
    spiceBufferPercent: 5,
    storageTemp: '2°م – 4°م (مبرد)',
    shelfLife: '7 أيام مبرد',
    responsibleChef: 'شيف بار السوشي والسلطات (الشيف لي مين)',
    tools: ['مضرب سلك', 'ميزان حساس'],
    usedInDishes: ['سلطة الكراب بالمانجو والواسابي', 'رولات السوشي المقرمشة', 'سلطة النودلز الزجاجية بالجمبري'],
    textureAndColor: 'كريمي بلون أخضر باستيل ناعم مع دفعة واسابي منعشة وحموضة يوزو راقية.',
    ingredients: makeSauceIng('sauce-14', [
      ['مايونيز ياباني فاخر', 740, 'جم', 0.22],
      ['معجون واسابي ياباني أصلي', 65, 'جم', 0.45],
      ['عصير ليمون وحمضيات يوزو', 110, 'مللي', 0.14],
      ['عسل أبيض صافي', 55, 'جم', 0.19],
      ['صويا صوص خفيف', 30, 'مللي', 0.17],
    ]),
    steps: [
      'يُخفق معجون الواسابي مع عصير الليمون والعسل والصويا أولاً حتى يختفي أي تكتل للواسابي.',
      'يُدمج الخليط تدريجياً في المايونيز الياباني بمضرب يدوي حتى يصبح بلون أخضر باستيل متجانس.',
    ],
  },
];

export function exportSaucesToExcel(
  sauces: SauceRecipe[],
  projectInfo: ProjectInfo,
  filename = 'jing-ember-sauces-costing.xlsx'
) {
  const wb = XLSX.utils.book_new();
  wb.Workbook = { Views: [{ RTL: true }] };
  const supervisorsText = (projectInfo.supervisors || ['دكتور أحمد أنور', 'دكتور مساعد ياسين']).join(
    ' · '
  );

  const summaryRows: (string | number)[][] = [
    ['مطبخ جينغ وإمبر (JING & EMBER) — كشف تكاليف والوصفات القياسية للصوصات والتتبيلات'],
    [
      `تحت إشراف: ${supervisorsText} | ممثل المجموعة: ${projectInfo.representativeName} | فريق العمل: ${projectInfo.teamMembers.join(' · ')}`,
    ],
    [],
    [
      'م',
      'الصوص / التتبيلة (صيني)',
      'الصوص / التتبيلة (عربي)',
      'التصنيف',
      'إنتاجية الدفعة (مللي)',
      'عدد الحصص',
      'تكلفة الخامات (ج.م)',
      'الهالك 5% (ج.م)',
      'إجمالي تكلفة الدفعة (ج.م)',
      'تكلفة الحصة الواحدة (ج.م)',
      'تكلفة كل 100 مللي (ج.م)',
      'الأطباق المستخدم بها',
    ],
  ];

  sauces.forEach((sauce, idx) => {
    const c = calculateSauceCosting(sauce);
    summaryRows.push([
      idx + 1,
      sauce.nameZh,
      sauce.nameAr,
      sauce.sauceType,
      sauce.yieldQuantityMl,
      sauce.servingsCount,
      Number(c.ingredientsSubtotal.toFixed(2)),
      Number(c.bufferAmount.toFixed(2)),
      Number(c.totalBatchCost.toFixed(2)),
      Number(c.costPerServing.toFixed(2)),
      Number(c.costPer100Ml.toFixed(2)),
      sauce.usedInDishes.join('، '),
    ]);
  });

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 32 },
    { wch: 18 },
    { wch: 16 },
    { wch: 12 },
    { wch: 16 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 48 },
  ];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'ملخص تكاليف الصوصات');

  sauces.forEach((sauce, idx) => {
    const startRow = 7;
    const endRow = startRow + Math.max(sauce.ingredients.length - 1, 0);
    const totalRow = endRow + 1;
    const bufferRow = endRow + 2;
    const grandTotalRow = endRow + 3;
    const unitCostRow = endRow + 4;

    const aoa: (string | number | { f: string })[][] = [
      [`بطاقة تكلفة صوص / تتبيلة: ${sauce.nameAr} (${sauce.nameZh})`],
      [
        'التصنيف:',
        sauce.sauceType,
        'إنتاجية الدفعة (مللي):',
        sauce.yieldQuantityMl,
        'عدد الحصص:',
        sauce.servingsCount,
      ],
      ['الأطباق المستخدم بها:', sauce.usedInDishes.join(' · ')],
      ['الشيف المسؤول:', sauce.responsibleChef, 'فترة الصلاحية:', sauce.shelfLife],
      [],
      ['م', 'المكون', 'الكمية', 'الوحدة', 'تكلفة الوحدة (ج.م)', 'الإجمالي (ج.م)'],
    ];

    sauce.ingredients.forEach((ing, i) => {
      const r = startRow + i;
      aoa.push([
        i + 1,
        ing.name,
        Number(ing.quantity),
        ing.unit,
        Number(ing.unitCost),
        { f: `C${r}*E${r}` },
      ]);
    });

    aoa.push([
      '',
      'مجموع تكلفة المكونات الخام',
      '',
      '',
      '',
      { f: `SUM(F${startRow}:F${endRow})` },
    ]);
    aoa.push([
      '',
      `إضافة هالك وتوابل (${sauce.spiceBufferPercent}%)`,
      '',
      '',
      '',
      { f: `F${totalRow}*${sauce.spiceBufferPercent / 100}` },
    ]);
    aoa.push([
      '',
      'إجمالي تكلفة دفعة الصوص',
      '',
      '',
      '',
      { f: `F${totalRow}+F${bufferRow}` },
    ]);
    aoa.push([
      '',
      `تكلفة الحصة الواحدة (${sauce.portionMl} مللي)`,
      '',
      '',
      '',
      { f: `F${grandTotalRow}/${sauce.servingsCount}` },
    ]);
    aoa.push([
      '',
      'تكلفة كل 100 مللي',
      '',
      '',
      '',
      { f: `(F${grandTotalRow}/${sauce.yieldQuantityMl})*100` },
    ]);

    // Reference unused unitCostRow safely in case of future adjustment
    void unitCostRow;

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [
      { wch: 6 },
      { wch: 30 },
      { wch: 12 },
      { wch: 12 },
      { wch: 16 },
      { wch: 18 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, `صوص ${idx + 1}`);
  });

  XLSX.writeFile(wb, filename);
}

export function exportSaucesToWord(
  sauces: SauceRecipe[],
  projectInfo: ProjectInfo,
  filename = 'jing-ember-sauces-standard-recipes.doc'
) {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const supervisorsText = (projectInfo.supervisors || ['دكتور أحمد أنور', 'دكتور مساعد ياسين']).join(
    ' · '
  );

  const cardsHtml = sauces
    .map((sauce, idx) => {
      const c = calculateSauceCosting(sauce);
      const rows = sauce.ingredients
        .map(
          (ing, i) => `
          <tr>
            <td style="border:1px solid #64748b;padding:5px;text-align:center;">${i + 1}</td>
            <td style="border:1px solid #64748b;padding:5px;text-align:right;">${esc(ing.name)}</td>
            <td style="border:1px solid #64748b;padding:5px;text-align:center;">${formatNum(ing.quantity, 2)}</td>
            <td style="border:1px solid #64748b;padding:5px;text-align:center;">${esc(ing.unit)}</td>
            <td style="border:1px solid #64748b;padding:5px;text-align:center;">${formatNum(ing.unitCost, 3)}</td>
            <td style="border:1px solid #64748b;padding:5px;text-align:center;font-weight:bold;">${formatNum(ing.quantity * ing.unitCost, 2)}</td>
          </tr>`
        )
        .join('');

      const stepsHtml = sauce.steps
        .map((st, sIdx) => `<div style="margin-bottom:4px;"><strong>${sIdx + 1}.</strong> ${esc(st)}</div>`)
        .join('');

      return `
        <div style="margin-bottom:24px;page-break-inside:avoid;">
          <table style="width:100%;border-collapse:collapse;margin-bottom:8px;direction:rtl;">
            <tr>
              <td colspan="4" style="background-color:#9ab8b5;border:1px solid #64748b;padding:8px;text-align:center;font-weight:bold;font-size:13pt;">
                ${idx + 1}. وصفة قياسية وتكلفة: ${esc(sauce.nameAr)} (${esc(sauce.nameZh)})
              </td>
            </tr>
            <tr>
              <td style="border:1px solid #cbd5e1;padding:5px;font-weight:bold;width:20%;">التصنيف</td>
              <td style="border:1px solid #cbd5e1;padding:5px;width:30%;">${esc(sauce.sauceType)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;font-weight:bold;width:20%;">حجم الدفعة / الحصص</td>
              <td style="border:1px solid #cbd5e1;padding:5px;width:30%;">${sauce.yieldQuantityMl} مللي (${sauce.servingsCount} حصة × ${sauce.portionMl} مللي)</td>
            </tr>
            <tr>
              <td style="border:1px solid #cbd5e1;padding:5px;font-weight:bold;">الأطباق المستخدم بها</td>
              <td colspan="3" style="border:1px solid #cbd5e1;padding:5px;">${esc(sauce.usedInDishes.join(' · '))}</td>
            </tr>
            <tr>
              <td style="border:1px solid #cbd5e1;padding:5px;font-weight:bold;">الحفظ والصلاحية</td>
              <td style="border:1px solid #cbd5e1;padding:5px;">${esc(sauce.storageTemp)} · ${esc(sauce.shelfLife)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;font-weight:bold;">الشيف المسؤول</td>
              <td style="border:1px solid #cbd5e1;padding:5px;">${esc(sauce.responsibleChef)}</td>
            </tr>
          </table>

          <table style="width:100%;border-collapse:collapse;font-size:10pt;direction:rtl;margin-bottom:8px;">
            <thead>
              <tr style="background-color:#e2e8f0;font-weight:bold;">
                <th style="border:1px solid #64748b;padding:5px;">م</th>
                <th style="border:1px solid #64748b;padding:5px;">المكون</th>
                <th style="border:1px solid #64748b;padding:5px;">الكمية</th>
                <th style="border:1px solid #64748b;padding:5px;">الوحدة</th>
                <th style="border:1px solid #64748b;padding:5px;">سعر الوحدة (ج.م)</th>
                <th style="border:1px solid #64748b;padding:5px;">الإجمالي (ج.م)</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
              <tr style="background-color:#f8fafc;">
                <td colspan="5" style="border:1px solid #64748b;padding:5px;text-align:left;">إجمالي الدفعة بعد +${sauce.spiceBufferPercent}% هالك</td>
                <td style="border:1px solid #64748b;padding:5px;text-align:center;font-weight:bold;">${formatNum(c.totalBatchCost, 2)} ج.م</td>
              </tr>
              <tr style="background-color:#ecfdf5;font-weight:bold;">
                <td colspan="5" style="border:1px solid #64748b;padding:5px;text-align:left;">تكلفة الحصة الواحدة (${sauce.portionMl} مللي) / كل 100 مللي</td>
                <td style="border:1px solid #64748b;padding:5px;text-align:center;">${formatNum(c.costPerServing, 2)} ج.م للحصة · ${formatNum(c.costPer100Ml, 2)} ج.م / 100 مللي</td>
              </tr>
            </tbody>
          </table>

          <div style="border:1px solid #cbd5e1;padding:8px;font-size:9.5pt;line-height:1.6;">
            <strong>طريقة التحضير القياسية:</strong>
            <div style="margin-top:4px;">${stepsHtml}</div>
          </div>
        </div>
        ${idx < sauces.length - 1 ? '<br clear="all" style="page-break-before:always;" />' : ''}
      `;
    })
    .join('');

  const fullDoc = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>Standard Sauces & Marinades — JING & EMBER</title>
        <style>body { font-family: 'Tajawal', 'Cairo', 'Arial', sans-serif; direction: rtl; color: #0f172a; }</style>
      </head>
      <body dir="rtl">
        <div style="text-align:center;padding:20px;border:2px solid #9ab8b5;margin-bottom:20px;">
          <h1 style="color:#2d5d58;margin:0 0 6px 0;">ملف الوصفات القياسية والتكاليف للصوصات والتتبيلات — JING &amp; EMBER</h1>
          <p style="font-size:12pt;font-weight:bold;margin:4px 0;">${esc(projectInfo.restaurantNameAr)}</p>
          <p style="font-size:11pt;color:#991b1b;font-weight:bold;margin:4px 0;">تحت إشراف: ${esc(supervisorsText)}</p>
          <p style="font-size:10pt;color:#475569;margin:4px 0;">فريق العمل: ${esc(projectInfo.teamMembers.join(' · '))}</p>
        </div>
        <br clear="all" style="page-break-before:always;" />
        ${cardsHtml}
      </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF', fullDoc], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
