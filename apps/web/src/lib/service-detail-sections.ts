export type ProcessStep = { step: number; title: string; description: string };

export function deliverablesOrFallback(value: unknown, fallback: string[]): string[] {
  if (value === null || value === undefined) return fallback;
  return Array.isArray(value) && value.every((item) => typeof item === "string") ? value : fallback;
}

export function processOrFallback(value: unknown, fallback: ProcessStep[]): ProcessStep[] {
  if (value === null || value === undefined) return fallback;
  if (!Array.isArray(value) || !value.every((item) => item && typeof item.title === "string" && typeof item.description === "string")) return fallback;
  return value.map((item, index) => ({ step: index + 1, title: item.title, description: item.description }));
}

export function parseServiceDetailSections(value: string): {
  deliverables_en: string[];
  deliverables_bn: string[];
  process_en: ProcessStep[];
  process_bn: ProcessStep[];
} | null {
  let parsed: unknown;
  try { parsed = JSON.parse(value); } catch { return null; }
  if (!parsed || typeof parsed !== "object") return null;
  const input = parsed as Record<string, unknown>;
  if (!Array.isArray(input.deliverables) || !Array.isArray(input.process) || input.deliverables.length > 100 || input.process.length > 100) return null;
  const deliverablesEn: string[] = [];
  const deliverablesBn: string[] = [];
  for (const entry of input.deliverables) {
    if (!entry || typeof entry.en !== "string" || typeof entry.bn !== "string") return null;
    const en = entry.en.trim();
    const bn = entry.bn.trim();
    if (!en || en.length > 1000 || bn.length > 1000) return null;
    deliverablesEn.push(en);
    deliverablesBn.push(bn || en);
  }
  const processEn: ProcessStep[] = [];
  const processBn: ProcessStep[] = [];
  for (const [index, entry] of input.process.entries()) {
    if (!entry || !["titleEn", "titleBn", "descriptionEn", "descriptionBn"].every((key) => typeof entry[key] === "string")) return null;
    const titleEn = entry.titleEn.trim();
    const titleBn = entry.titleBn.trim();
    const descriptionEn = entry.descriptionEn.trim();
    const descriptionBn = entry.descriptionBn.trim();
    if (!titleEn || !descriptionEn || [titleEn, titleBn].some((text) => text.length > 200) || [descriptionEn, descriptionBn].some((text) => text.length > 2000)) return null;
    processEn.push({ step: index + 1, title: titleEn, description: descriptionEn });
    processBn.push({ step: index + 1, title: titleBn || titleEn, description: descriptionBn || descriptionEn });
  }
  return { deliverables_en: deliverablesEn, deliverables_bn: deliverablesBn, process_en: processEn, process_bn: processBn };
}
