import * as XLSX from 'xlsx';
import {
  CATEGORY_STANDARDS,
  ProjectInfo,
  Recipe,
  calculateRecipeCosting,
  formatNum,
} from '../types/recipe';
import {
  CLOUD_KITCHEN_ZONES,
  JOB_DESCRIPTIONS,
  MENU_SECTIONS_EXPLANATION,
} from '../data/kitchenOperations';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function resolveEmbeddedImageDataUrl(src: string): Promise<string> {
  if (!src) return '';
  if (src.startsWith('data:image/')) return src;
  try {
    const absUrl = src.startsWith('http')
      ? src
      : `${window.location.origin}${src.startsWith('/') ? '' : '/'}${src}`;
    const res = await fetch(absUrl);
    if (!res.ok) return absUrl;
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });
      const targetW = 220;
      const targetH = Math.max(120, Math.round((img.height / Math.max(1, img.width)) * targetW));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return absUrl;
      ctx.drawImage(img, 0, 0, targetW, targetH);
      return canvas.toDataURL('image/jpeg', 0.82);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return src.startsWith('http')
      ? src
      : `${window.location.origin}${src.startsWith('/') ? '' : '/'}${src}`;
  }
}

/**
 * Exports all (or selected) recipes as a Word-compatible .doc file
 * embedding each dish image right alongside its Standard Recipe + Costing Sheet.
 */
export async function exportStandardRecipesToWord(
  recipes: Recipe[],
  projectInfo: ProjectInfo,
  includeCostingSheet = true,
  filename = 'jing-ember-standard-recipes.doc'
): Promise<void> {
  const uniqueUrls = Array.from(new Set(recipes.map((r) => r.imageUrl).filter(Boolean)));
  const imageCache = new Map<string, string>();
  await Promise.all(
    uniqueUrls.map(async (url) => {
      const dataUrl = await resolveEmbeddedImageDataUrl(url);
      imageCache.set(url, dataUrl);
    })
  );

  const supervisorsText = (projectInfo.supervisors || ['دكتور أحمد أنور', 'دكتور مساعد ياسين']).join(
    ' · '
  );

  const sectionsHtml = recipes
    .map((recipe, idx) => {
      const costing = calculateRecipeCosting(recipe);
      const cat = CATEGORY_STANDARDS[recipe.category];
      const rowCount = Math.max(recipe.ingredients.length, 1);
      const embeddedImg = imageCache.get(recipe.imageUrl) || '';
      const imgTagHtml = embeddedImg
        ? `<img src="${embeddedImg}" alt="${escapeHtml(recipe.nameAr)}" width="175" height="130" style="width:175px;height:130px;object-fit:cover;border:1px solid #64748b;border-radius:6px;display:block;margin:0 auto;" />`
        : '<div style="width:175px;height:130px;border:1px dashed #94a3b8;line-height:130px;text-align:center;color:#64748b;">صورة الطبق</div>';

      const standardRows = Array.from({ length: rowCount })
        .map((_, i) => {
          const ing = recipe.ingredients[i];
          const stepsCell =
            i === 0
              ? `<td rowspan="${rowCount}" style="border:1px solid #64748b;padding:8px;vertical-align:top;text-align:right;line-height:1.6;">
                  ${recipe.steps
                    .map(
                      (st, sIdx) =>
                        `<div style="margin-bottom:4px;"><strong>${sIdx + 1}.</strong> ${escapeHtml(st)}</div>`
                    )
                    .join('')}
                 </td>`
              : '';
          return `
            <tr>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${i + 1}</td>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${ing ? escapeHtml(ing.name) : '—'}</td>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${ing ? formatNum(ing.quantity, 3) : '—'}</td>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${ing ? escapeHtml(ing.unit) : '—'}</td>
              ${stepsCell}
            </tr>
          `;
        })
        .join('');

      const costingRows = recipe.ingredients
        .map((ing, i) => {
          const rowTotal = (Number(ing.quantity) || 0) * (Number(ing.unitCost) || 0);
          return `
            <tr>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${i + 1}</td>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${escapeHtml(ing.name)}</td>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${formatNum(ing.quantity, 3)}</td>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${escapeHtml(ing.unit)}</td>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${formatNum(ing.unitCost, 4)}</td>
              <td style="border:1px solid #64748b;padding:6px;text-align:center;">${formatNum(rowTotal, 4)}</td>
            </tr>
          `;
        })
        .join('');

      const costingTableHtml = includeCostingSheet
        ? `
          <h3 style="text-align:center;color:#3f7a74;margin:18px 0 10px 0;font-size:15pt;">Costing Sheet — ورقة التكاليف (${idx + 1} / ${recipes.length})</h3>
          <table style="width:100%;border-collapse:collapse;margin-bottom:8px;font-size:9.5pt;direction:rtl;">
            <tr>
              <td style="border:1px solid #cbd5e1;padding:6px;text-align:right;vertical-align:middle;width:72%;">
                <div style="font-weight:bold;color:#92400e;">${escapeHtml(recipe.nameZh)}</div>
                <div style="font-weight:bold;font-size:11pt;">${escapeHtml(recipe.nameAr)} — <span dir="ltr">${escapeHtml(recipe.nameEn)}</span></div>
                <div style="color:#475569;margin-top:3px;">عدد الأطباق: <strong>${recipe.servings}</strong> · وزن الحصة: <strong>${formatNum(recipe.portionWeightGrams, 1)} جم</strong> · نسبة F.C: <strong>${formatNum(costing.effectiveFoodCostPercent, 1)}%</strong></div>
              </td>
              <td style="border:1px solid #cbd5e1;padding:4px;text-align:center;vertical-align:middle;width:28%;">
                ${imgTagHtml}
              </td>
            </tr>
          </table>
          <table style="width:100%;border-collapse:collapse;font-size:10pt;direction:rtl;">
            <thead>
              <tr style="background-color:#9ab8b5;font-weight:bold;">
                <th style="border:1px solid #64748b;padding:6px;text-align:center;">م</th>
                <th style="border:1px solid #64748b;padding:6px;text-align:center;">المكونات</th>
                <th style="border:1px solid #64748b;padding:6px;text-align:center;">الكمية</th>
                <th style="border:1px solid #64748b;padding:6px;text-align:center;">الوحدة</th>
                <th style="border:1px solid #64748b;padding:6px;text-align:center;">تكلفة الوحدة</th>
                <th style="border:1px solid #64748b;padding:6px;text-align:center;">التكلفة الإجمالية</th>
              </tr>
            </thead>
            <tbody>
              ${costingRows}
              <tr style="background-color:#f8fafc;font-weight:bold;">
                <td colspan="5" style="border:1px solid #64748b;padding:6px;text-align:center;">الإجمالي</td>
                <td style="border:1px solid #64748b;padding:6px;text-align:center;">${formatNum(costing.ingredientsSubtotal, 4)} ${escapeHtml(recipe.currency)}</td>
              </tr>
              <tr>
                <td colspan="2" style="border:1px solid #64748b;padding:6px;text-align:center;font-weight:bold;background-color:#e7efee;">إجمالي تكلفة الأطباق (+${recipe.spiceBufferPercent}%) =</td>
                <td colspan="4" style="border:1px solid #64748b;padding:6px;text-align:center;">
                  <strong>${formatNum(costing.totalBatchCost, 4)} ${escapeHtml(recipe.currency)}</strong>
                </td>
              </tr>
              <tr>
                <td colspan="2" style="border:1px solid #64748b;padding:6px;text-align:center;font-weight:bold;background-color:#e7efee;">تكلفة الطبق (خامات + تشغيل ${formatNum(costing.operatingCostPerPlate, 1)}) =</td>
                <td colspan="4" style="border:1px solid #64748b;padding:6px;text-align:center;">
                  خامات: <strong>${formatNum(costing.costPerPlate, 3)}</strong> + تشغيل: <strong>${formatNum(costing.operatingCostPerPlate, 1)}</strong> = <strong>${formatNum(costing.totalUnitCostWithOps, 3)} ${escapeHtml(recipe.currency)}</strong>
                </td>
              </tr>
              <tr>
                <td colspan="2" style="border:1px solid #64748b;padding:6px;text-align:center;font-weight:bold;background-color:#e7efee;">سعر بيع الطبق وصافي الربح =</td>
                <td colspan="4" style="border:1px solid #64748b;padding:6px;text-align:center;">
                  السعر: <strong>${formatNum(costing.sellingPrice, 2)} ${escapeHtml(recipe.currency)}</strong> | F.C: <strong>${formatNum(costing.effectiveFoodCostPercent, 1)}%</strong> | صافي الربح: <strong>${formatNum(costing.netProfitPerPlate, 2)} ${escapeHtml(recipe.currency)} (${formatNum(costing.netMarginPercent, 1)}%)</strong>
                </td>
              </tr>
            </tbody>
          </table>
        `
        : '';

      const pageBreak = idx < recipes.length - 1 ? '<br clear="all" style="page-break-before:always;" />' : '';

      return `
        <div style="margin-bottom:24px;">
          <h2 style="text-align:center;color:#3f7a74;margin:0 0 8px 0;font-size:16pt;">Standard Recipe (${idx + 1} / ${recipes.length})</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:10px;font-size:10pt;direction:rtl;">
            <tr>
              <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;width:18%;font-weight:bold;">اسم الصنف</td>
              <td colspan="2" style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:bold;width:54%;">
                <div style="color:#92400e;font-size:10.5pt;">${escapeHtml(recipe.nameZh)}</div>
                <div>${escapeHtml(recipe.nameAr)} — <span dir="ltr">${escapeHtml(recipe.nameEn)}</span></div>
              </td>
              <td rowspan="3" style="border:1px solid #cbd5e1;padding:6px;text-align:center;vertical-align:middle;width:28%;">
                ${imgTagHtml}
              </td>
            </tr>
            <tr>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;font-weight:bold;">القسم والحصة</td>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${escapeHtml(cat.nameAr)} (${escapeHtml(cat.nameEn)})</td>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${recipe.servings} أطباق (${formatNum(recipe.portionWeightGrams, 1)} جم)</td>
            </tr>
            <tr>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;font-weight:bold;">الوقت والشيف</td>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">تحضير ${recipe.prepTimeMinutes} د / طهي ${recipe.cookTimeMinutes} د</td>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${escapeHtml(recipe.responsibleChef || '')}</td>
            </tr>
            <tr>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;font-weight:bold;">المعدات والأدوات</td>
              <td colspan="3" style="border:1px solid #cbd5e1;padding:5px;text-align:right;">${escapeHtml(recipe.tools.join('، '))}</td>
            </tr>
            <tr>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;font-weight:bold;">الشكل النهائي للتقديم</td>
              <td colspan="3" style="border:1px solid #cbd5e1;padding:5px;text-align:right;">${escapeHtml(recipe.platingAppearance || '')}</td>
            </tr>
            <tr>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;font-weight:bold;">قوام الطبق</td>
              <td colspan="3" style="border:1px solid #cbd5e1;padding:5px;text-align:right;">${escapeHtml(recipe.texture || '')}</td>
            </tr>
          </table>

          <table style="width:100%;border-collapse:collapse;font-size:10pt;direction:rtl;">
            <thead>
              <tr style="background-color:#9ab8b5;font-weight:bold;">
                <th style="border:1px solid #64748b;padding:6px;text-align:center;width:6%;">م</th>
                <th style="border:1px solid #64748b;padding:6px;text-align:center;width:20%;">المكونات</th>
                <th style="border:1px solid #64748b;padding:6px;text-align:center;width:10%;">الكمية</th>
                <th style="border:1px solid #64748b;padding:6px;text-align:center;width:10%;">الوحدة</th>
                <th style="border:1px solid #64748b;padding:6px;text-align:center;">طريقة التحضير</th>
              </tr>
            </thead>
            <tbody>
              ${standardRows}
            </tbody>
          </table>

          ${costingTableHtml}
        </div>
        ${pageBreak}
      `;
    })
    .join('');

  const sectionsExplainHtml = MENU_SECTIONS_EXPLANATION.map(
    (s) => `
      <tr>
        <td style="border:1px solid #64748b;padding:6px;text-align:center;font-weight:bold;">${escapeHtml(s.num)}</td>
        <td style="border:1px solid #64748b;padding:6px;font-weight:bold;">${escapeHtml(s.titleAr)}</td>
        <td style="border:1px solid #64748b;padding:6px;text-align:center;">${escapeHtml(s.dishCountLabel)}</td>
        <td style="border:1px solid #64748b;padding:6px;text-align:center;">${escapeHtml(s.targetFcRange)}</td>
        <td style="border:1px solid #64748b;padding:6px;text-align:right;">${escapeHtml(s.descriptionAr)}</td>
      </tr>`
  ).join('');

  const zonesExplainHtml = CLOUD_KITCHEN_ZONES.map(
    (z) => `
      <tr>
        <td style="border:1px solid #64748b;padding:6px;text-align:center;font-weight:bold;">${escapeHtml(z.code)}</td>
        <td style="border:1px solid #64748b;padding:6px;font-weight:bold;">${escapeHtml(z.zoneAr)}</td>
        <td style="border:1px solid #64748b;padding:6px;">${escapeHtml(z.tempAndSpecs)}</td>
        <td style="border:1px solid #64748b;padding:6px;text-align:right;">${escapeHtml(z.roleAr)}</td>
      </tr>`
  ).join('');

  const jobsExplainHtml = JOB_DESCRIPTIONS.map((job, idx) => {
    const assignee = projectInfo.teamMembers[idx] || job.assignedMemberDefault;
    return `
      <tr>
        <td style="border:1px solid #64748b;padding:6px;text-align:center;font-weight:bold;">${idx + 1}</td>
        <td style="border:1px solid #64748b;padding:6px;font-weight:bold;">${escapeHtml(job.titleAr)}<br/><span style="font-weight:normal;color:#991b1b;">المسؤول: ${escapeHtml(assignee)}</span></td>
        <td style="border:1px solid #64748b;padding:6px;">${escapeHtml(job.station)}</td>
        <td style="border:1px solid #64748b;padding:6px;text-align:right;">
          <div>${escapeHtml(job.summaryAr)}</div>
          <ul style="margin:4px 0 0 0;padding-right:16px;">
            ${job.responsibilities.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
          </ul>
          <div style="margin-top:4px;color:#065f46;font-weight:bold;">KPIs: ${escapeHtml(job.kpis)}</div>
        </td>
      </tr>`;
  }).join('');

  const coverHtml = `
    <div style="text-align:center;padding:24px;border:2px solid #9ab8b5;margin-bottom:24px;direction:rtl;">
      <h1 style="color:#2d5d58;margin:0 0 8px 0;">ملف الوصفات القياسية وأوراق التكاليف — JING &amp; EMBER</h1>
      <p style="font-size:13pt;font-weight:bold;margin:4px 0;">${escapeHtml(projectInfo.restaurantNameAr)}</p>
      <p style="font-size:11pt;margin:4px 0;">نوع المطبخ المستخدم: ${escapeHtml(projectInfo.kitchenType)}</p>
      <p style="font-size:11pt;margin:6px 0;color:#991b1b;font-weight:bold;">تحت إشراف: ${escapeHtml(supervisorsText)}</p>
      <p style="font-size:10.5pt;color:#475569;margin:6px 0;">فريق العمل: ${escapeHtml(projectInfo.teamMembers.join(' · '))}</p>
      <p style="font-size:10.5pt;color:#475569;margin:4px 0;">إجمالي الوصفات القياسية والصور المرفقة: ${recipes.length} وصفة قياسية</p>
    </div>

    <div style="direction:rtl;margin-bottom:18px;">
      <h2 style="color:#2d5d58;margin:0 0 8px 0;">أولاً: شرح أقسام المطعم الستة ونطاقات التكلفة (Menu Sections)</h2>
      <table style="width:100%;border-collapse:collapse;font-size:9.5pt;margin-bottom:16px;">
        <thead>
          <tr style="background-color:#9ab8b5;font-weight:bold;">
            <th style="border:1px solid #64748b;padding:6px;">#</th>
            <th style="border:1px solid #64748b;padding:6px;">القسم</th>
            <th style="border:1px solid #64748b;padding:6px;">عدد الأصناف</th>
            <th style="border:1px solid #64748b;padding:6px;">معيار F.C</th>
            <th style="border:1px solid #64748b;padding:6px;">الشرح التشغيلي والتسويقي</th>
          </tr>
        </thead>
        <tbody>${sectionsExplainHtml}</tbody>
      </table>

      <h2 style="color:#2d5d58;margin:12px 0 8px 0;">ثانياً: المحطات التشغيلية داخل المطبخ السحابي الذكي</h2>
      <table style="width:100%;border-collapse:collapse;font-size:9.5pt;margin-bottom:16px;">
        <thead>
          <tr style="background-color:#9ab8b5;font-weight:bold;">
            <th style="border:1px solid #64748b;padding:6px;">الكود</th>
            <th style="border:1px solid #64748b;padding:6px;">المحطة</th>
            <th style="border:1px solid #64748b;padding:6px;">المواصفات والحرارة</th>
            <th style="border:1px solid #64748b;padding:6px;">الدور التشغيلي</th>
          </tr>
        </thead>
        <tbody>${zonesExplainHtml}</tbody>
      </table>

      <br clear="all" style="page-break-before:always;" />

      <h2 style="color:#2d5d58;margin:0 0 8px 0;">ثالثاً: الوصف الوظيفي التفصيلي لكل بوزيشن بفريق العمل (Job Descriptions)</h2>
      <table style="width:100%;border-collapse:collapse;font-size:9.5pt;">
        <thead>
          <tr style="background-color:#9ab8b5;font-weight:bold;">
            <th style="border:1px solid #64748b;padding:6px;">م</th>
            <th style="border:1px solid #64748b;padding:6px;">المسمى الوظيفي والمسؤول</th>
            <th style="border:1px solid #64748b;padding:6px;">المحطة</th>
            <th style="border:1px solid #64748b;padding:6px;">المهام والمسؤوليات ومؤشرات الأداء (KPIs)</th>
          </tr>
        </thead>
        <tbody>${jobsExplainHtml}</tbody>
      </table>
    </div>
    <br clear="all" style="page-break-before:always;" />
  `;

  const fullDoc = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>Standard Recipes — JING & EMBER</title>
        <style>
          body { font-family: 'Tajawal', 'Cairo', 'Arial', sans-serif; direction: rtl; color: #0f172a; }
          table { border-collapse: collapse; }
        </style>
      </head>
      <body dir="rtl">
        ${recipes.length > 1 ? coverHtml : ''}
        ${sectionsHtml}
      </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF', fullDoc], {
    type: 'application/msword;charset=utf-8',
  });
  triggerDownload(blob, filename);
}

/**
 * Exports an Excel workbook (.xlsx) containing:
 * 1) Master Menu Costing & Engineering Matrix sheet for all 60 dishes (with photo references)
 * 2) Individual Costing Sheet tabs for every recipe with real Excel formulas including Operating Cost & Net Profit
 */
export function exportCostingWorkbookToExcel(
  recipes: Recipe[],
  projectInfo: ProjectInfo,
  filename = 'jing-ember-costing-workbook.xlsx'
) {
  const wb = XLSX.utils.book_new();
  wb.Workbook = { Views: [{ RTL: true }] };
  const supervisorsText = (projectInfo.supervisors || ['دكتور أحمد أنور', 'دكتور مساعد ياسين']).join(
    ' · '
  );

  const summaryRows: (string | number)[][] = [
    ['ملخص أوراق التكاليف وهندسة المنيو — JING & EMBER', projectInfo.restaurantNameAr, projectInfo.kitchenType],
    ['تحت إشراف', supervisorsText, `فريق العمل: ${projectInfo.teamMembers.join(' · ')}`],
    [],
    [
      'م',
      'اسم الصنف (صيني)',
      'اسم الصنف (عربي)',
      'اسم الصنف (إنجليزي)',
      'القسم',
      'التصنيف الهندسي',
      'عدد الأطباق',
      'تكلفة المكونات',
      'إجمالي الدفعة (+5%)',
      'تكلفة الطبق (خامات)',
      'تكلفة التشغيل للطبق',
      'إجمالي تكلفة الطبق',
      'نسبة F.C %',
      'سعر البيع',
      'صافي ربح الطبق',
      'هامش الربح %',
      'العملة',
      'ملف صورة الطبق',
    ],
  ];

  recipes.forEach((recipe, index) => {
    const c = calculateRecipeCosting(recipe);
    const cat = CATEGORY_STANDARDS[recipe.category];
    summaryRows.push([
      index + 1,
      recipe.nameZh,
      recipe.nameAr,
      recipe.nameEn,
      cat.nameAr,
      recipe.menuEngineeringClass.toUpperCase(),
      recipe.servings,
      Number(c.ingredientsSubtotal.toFixed(3)),
      Number(c.totalBatchCost.toFixed(4)),
      Number(c.costPerPlate.toFixed(3)),
      Number(c.operatingCostPerPlate.toFixed(2)),
      Number(c.totalUnitCostWithOps.toFixed(3)),
      Number(c.effectiveFoodCostPercent.toFixed(2)),
      Number(c.sellingPrice.toFixed(2)),
      Number(c.netProfitPerPlate.toFixed(2)),
      Number(c.netMarginPercent.toFixed(1)),
      recipe.currency,
      recipe.imageUrl,
    ]);
  });

  const summaryWs = XLSX.utils.aoa_to_sheet(summaryRows);
  summaryWs['!cols'] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 32 },
    { wch: 28 },
    { wch: 16 },
    { wch: 14 },
    { wch: 10 },
    { wch: 14 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 11 },
    { wch: 13 },
    { wch: 14 },
    { wch: 12 },
    { wch: 8 },
  ];
  summaryWs['!views'] = [{ rightToLeft: true }];
  XLSX.utils.book_append_sheet(wb, summaryWs, 'ملخص الـ 60 صنف');

  const usedNames = new Set<string>(['ملخص الـ 60 صنف']);

  recipes.forEach((recipe, idx) => {
    const costing = calculateRecipeCosting(recipe);
    const cat = CATEGORY_STANDARDS[recipe.category];

    const cleanBase = `${idx + 1}-${recipe.nameAr.replace(/[\\/?*[\]:]/g, '').trim()}`.slice(0, 31);
    let sheetName = cleanBase || `Recipe-${idx + 1}`;
    let counter = 2;
    while (usedNames.has(sheetName)) {
      sheetName = `${cleanBase.slice(0, 27)}-${counter++}`;
    }
    usedNames.add(sheetName);

    const aoa: (string | number | { f: string; t?: string })[][] = [
      ['Costing Sheet — ورقة التكاليف القياسية (JING & EMBER)'],
      ['اسم الصنف (عربي)', recipe.nameAr, 'اسم الصنف (إنجليزي)', recipe.nameEn],
      ['القسم', cat.nameAr, 'العملة', recipe.currency],
      ['وقت التحضير (دقيقة)', recipe.prepTimeMinutes, 'وقت الطهي (دقيقة)', recipe.cookTimeMinutes],
      ['عدد الأطباق', recipe.servings, 'وزن الطبق (جم)', recipe.portionWeightGrams],
      ['الأدوات المستخدمة', recipe.tools.join('، '), 'صورة الطبق', recipe.imageUrl],
      [],
      ['المكونات', 'الكمية', 'الوحدة', 'تكلفة الوحدة', 'التكلفة الإجمالية'],
    ];

    const firstIngRow = 9;
    recipe.ingredients.forEach((ing, i) => {
      const excelRow = firstIngRow + i;
      aoa.push([
        ing.name,
        Number(ing.quantity) || 0,
        ing.unit,
        Number(ing.unitCost) || 0,
        { f: `B${excelRow}*D${excelRow}`, t: 'n' },
      ]);
    });

    const lastIngRow = firstIngRow + Math.max(recipe.ingredients.length - 1, 0);
    const subtotalRow = lastIngRow + 1;
    const bufferRow = subtotalRow + 1;
    const plateCostRow = subtotalRow + 2;
    const opsCostRow = subtotalRow + 3;
    const totalUnitCostRow = subtotalRow + 4;
    const sellingPriceRow = subtotalRow + 5;
    const netProfitRow = subtotalRow + 6;

    if (recipe.ingredients.length === 0) {
      aoa.push(['—', 0, 'جم', 0, 0]);
    }

    aoa.push([
      'الإجمالي (تكلفة المكونات)',
      '',
      '',
      '',
      { f: `SUM(E${firstIngRow}:E${lastIngRow})`, t: 'n' },
    ]);

    const bufferDecimal = (recipe.spiceBufferPercent || 0) / 100;
    aoa.push([
      `إجمالي تكلفة الأطباق (+${recipe.spiceBufferPercent}%)`,
      '',
      '',
      '',
      { f: `E${subtotalRow}+(E${subtotalRow}*${bufferDecimal})`, t: 'n' },
    ]);

    aoa.push([
      'تكلفة الطبق الواحد (خامات)',
      '',
      '',
      '',
      { f: `E${bufferRow}/B5`, t: 'n' },
    ]);

    aoa.push([
      'تكلفة التشغيل للطبق الواحد',
      '',
      '',
      '',
      Number(recipe.operatingCostPerPlate || 0),
    ]);

    aoa.push([
      'إجمالي تكلفة الطبق (خامات + تشغيل)',
      '',
      '',
      '',
      { f: `E${plateCostRow}+E${opsCostRow}`, t: 'n' },
    ]);

    const fcDecimal = costing.effectiveFoodCostPercent / 100;
    aoa.push([
      `سعر بيع الطبق (F.C ${formatNum(costing.effectiveFoodCostPercent, 2)}%)`,
      '',
      '',
      '',
      { f: `E${plateCostRow}/${fcDecimal}`, t: 'n' },
    ]);

    aoa.push([
      'صافي ربح الطبق الواحد',
      '',
      '',
      '',
      { f: `E${sellingPriceRow}-E${totalUnitCostRow}`, t: 'n' },
    ]);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [
      { wch: 32 },
      { wch: 14 },
      { wch: 12 },
      { wch: 16 },
      { wch: 22 },
    ];
    ws['!views'] = [{ rightToLeft: true }];
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  });

  const wbOut = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbOut], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, filename);
}
