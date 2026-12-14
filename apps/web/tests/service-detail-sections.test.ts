import { describe, expect, it } from "vitest";
import { deliverablesOrFallback, parseServiceDetailSections, processOrFallback } from "../src/lib/service-detail-sections";

describe("service detail sections", () => {
  it("keeps catalog content for unmigrated rows and honors an intentionally empty list", () => {
    expect(deliverablesOrFallback(null, ["Existing"])).toEqual(["Existing"]);
    expect(deliverablesOrFallback([], ["Existing"])).toEqual([]);
    expect(processOrFallback(null, [{ step: 1, title: "Existing", description: "Detail" }])).toHaveLength(1);
  });

  it("parses repeatable bilingual entries and numbers methodology steps in order", () => {
    expect(parseServiceDetailSections(JSON.stringify({
      deliverables: [{ en: " First ", bn: " প্রথম " }, { en: "Second", bn: "" }],
      process: [{ titleEn: " Plan ", titleBn: "", descriptionEn: " Describe ", descriptionBn: "" }, { titleEn: "Build", titleBn: "নির্মাণ", descriptionEn: "Deliver", descriptionBn: "বিবরণ" }],
    }))).toEqual({
      deliverables_en: ["First", "Second"], deliverables_bn: ["প্রথম", "Second"],
      process_en: [{ step: 1, title: "Plan", description: "Describe" }, { step: 2, title: "Build", description: "Deliver" }],
      process_bn: [{ step: 1, title: "Plan", description: "Describe" }, { step: 2, title: "নির্মাণ", description: "বিবরণ" }],
    });
  });

  it("rejects partial or malformed entries", () => {
    expect(parseServiceDetailSections("not json")).toBeNull();
    expect(parseServiceDetailSections(JSON.stringify({ deliverables: [{ en: "", bn: "" }], process: [] }))).toBeNull();
    expect(parseServiceDetailSections(JSON.stringify({ deliverables: [], process: [{ titleEn: "Plan", titleBn: "", descriptionEn: "", descriptionBn: "" }] }))).toBeNull();
  });
});
