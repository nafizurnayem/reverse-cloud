import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ permission: vi.fn(), from: vi.fn(), insert: vi.fn(), update: vi.fn(), eq: vi.fn(), revalidate: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/guards", () => ({ requirePermission: mocks.permission }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidate }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(`redirect:${url}`); } }));
import { saveService } from "../src/app/[locale]/admin/content/actions";

function form(values: Record<string, string> = {}) {
  const data = new FormData();
  Object.entries({ locale: "en", name_en: "Existing service", slug: "existing-service", category: "software", icon: "Globe", ...values }).forEach(([key, value]) => data.set(key, value));
  return data;
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("R2_PUBLIC_URL", "https://images.example.com");
  mocks.permission.mockResolvedValue({ access: { roles: [{ key: "admin", name: "Admin" }] }, supabase: { from: mocks.from } });
  mocks.from.mockReturnValue({ insert: mocks.insert, update: mocks.update });
  mocks.insert.mockResolvedValue({ error: null });
  mocks.update.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockResolvedValue({ error: null });
});

describe("service image save isolation", () => {
  it("does not overwrite an existing image when editing without an upload", async () => {
    const id = "00000000-0000-4000-8000-000000000001";
    await expect(saveService(form({ id }))).rejects.toThrow("redirect:/admin/content/services?saved=1");
    expect(mocks.update.mock.calls[0][0]).not.toHaveProperty("image_url");
    expect(mocks.update.mock.calls[0][0]).not.toHaveProperty("detail_image_urls");
    expect(mocks.update.mock.calls[0][0]).toMatchObject({ icon: "Globe", slug: "existing-service" });
    expect(mocks.eq).toHaveBeenCalledWith("id", id);
    expect(mocks.from).toHaveBeenCalledTimes(1);
    expect(mocks.from).toHaveBeenCalledWith("services");
  });
  it("keeps creating services without artwork working", async () => {
    await expect(saveService(form())).rejects.toThrow("redirect:/admin/content/services?saved=1");
    expect(mocks.insert.mock.calls[0][0]).not.toHaveProperty("image_url");
  });
  it("saves only the explicitly selected managed image URL", async () => {
    const image = "https://images.example.com/Services_Page_Images/admin/00000000-0000-4000-8000-000000000001.png";
    await expect(saveService(form({ uploaded_image_url: image }))).rejects.toThrow("redirect:/admin/content/services?saved=1");
    expect(mocks.insert.mock.calls[0][0]).toMatchObject({ image_url: image, icon: "Globe" });
    expect(mocks.revalidate).toHaveBeenCalledWith("/services");
  });
  it("rejects an unrelated image URL without touching the database", async () => {
    await expect(saveService(form({ uploaded_image_url: "https://unrelated.example/image.png" }))).rejects.toThrow("error=invalidInput");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("does not retry an image-column error as a category change", async () => {
    mocks.insert.mockResolvedValue({ error: { code: "PGRST204", message: "Could not find the 'image_url' column of 'services'" } });
    const image = "https://images.example.com/Services_Page_Images/admin/00000000-0000-4000-8000-000000000001.png";
    await expect(saveService(form({ uploaded_image_url: image, category: "hardware" }))).rejects.toThrow("error=serviceImageColumnMissing");
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect(mocks.insert.mock.calls[0][0]).toMatchObject({ category: "hardware" });
  });
  it("saves repeatable detail sections only when the form supplies them", async () => {
    const details = JSON.stringify({ deliverables: [{ en: "Secure API", bn: "" }], process: [{ titleEn: "Design", titleBn: "", descriptionEn: "Plan the work", descriptionBn: "" }] });
    await expect(saveService(form({ service_details: details }))).rejects.toThrow("saved=1");
    expect(mocks.insert.mock.calls[0][0]).toMatchObject({
      deliverables_en: ["Secure API"], deliverables_bn: ["Secure API"],
      process_en: [{ step: 1, title: "Design", description: "Plan the work" }],
    });
  });
  it("does not update a service for invalid detail entries", async () => {
    await expect(saveService(form({ service_details: '{"deliverables":[{"en":"","bn":""}],"process":[]}' }))).rejects.toThrow("error=invalidInput");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("explains when the detail columns are missing instead of retrying another payload", async () => {
    mocks.insert.mockResolvedValue({ error: { code: "PGRST204", message: "Could not find the 'deliverables_en' column of 'services'" } });
    await expect(saveService(form({ service_details: '{"deliverables":[],"process":[]}' }))).rejects.toThrow("error=serviceDetailsColumnMissing");
    expect(mocks.insert).toHaveBeenCalledTimes(1);
  });
  it("saves detail gallery separately from the listing image and permits removal", async () => {
    const first = "https://images.example.com/Services_Page_Images/admin/00000000-0000-4000-8000-000000000001.png";
    const second = "https://images.example.com/Services_Page_Images/admin/00000000-0000-4000-8000-000000000002.webp";
    await expect(saveService(form({ detail_image_urls: JSON.stringify([first, second]) }))).rejects.toThrow("saved=1");
    expect(mocks.insert.mock.calls[0][0]).toMatchObject({ detail_image_urls: [first, second] });
    expect(mocks.insert.mock.calls[0][0]).not.toHaveProperty("image_url");
    await expect(saveService(form({ id: "00000000-0000-4000-8000-000000000001", detail_image_urls: "[]" }))).rejects.toThrow("saved=1");
    expect(mocks.update.mock.calls[0][0].detail_image_urls).toEqual([]);
  });
  it("rejects untrusted or malformed gallery URLs without saving", async () => {
    await expect(saveService(form({ detail_image_urls: '["https://unrelated.example/image.png"]' }))).rejects.toThrow("error=invalidInput");
    await expect(saveService(form({ detail_image_urls: "not json" }))).rejects.toThrow("error=invalidInput");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("reports the gallery migration when its column is missing", async () => {
    mocks.insert.mockResolvedValue({ error: { code: "PGRST204", message: "Could not find the 'detail_image_urls' column of 'services'" } });
    await expect(saveService(form({ detail_image_urls: "[]" }))).rejects.toThrow("error=serviceDetailImagesColumnMissing");
  });
});
