import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ permission: vi.fn(), rpc: vi.fn(), revalidate: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/guards", () => ({ requirePermission: mocks.permission }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidate }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(`redirect:${url}`); } }));
import { saveHomepageServices } from "../src/app/[locale]/admin/homepage-services/actions";
import { visibleAdminSections } from "../src/lib/auth/admin-sections";

const first = "00000000-0000-4000-8000-000000000001";
const second = "00000000-0000-4000-8000-000000000002";
function form(selected: string[] = [first]) {
  const data = new FormData();
  data.set("locale", "en");
  [first, second].forEach((id) => data.append("listed_ids", id));
  selected.forEach((id) => data.append("selected_ids", id));
  return data;
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.permission.mockResolvedValue({ access: { roles: [{ key: "admin", name: "Admin" }] }, supabase: { rpc: mocks.rpc } });
  mocks.rpc.mockResolvedValue({ error: null });
});
describe("dedicated homepage service selection", () => {
  it("exposes its own module only with content management permission", () => {
    expect(visibleAdminSections(["content.manage"]).map((item) => item.slug)).toContain("homepage-services");
    expect(visibleAdminSections(["reviews.moderate"]).map((item) => item.slug)).not.toContain("homepage-services");
  });
  it("submits one atomic save of the displayed list and revalidates both homepages", async () => {
    await expect(saveHomepageServices(form())).rejects.toThrow("redirect:/admin/homepage-services?saved=1");
    expect(mocks.permission).toHaveBeenCalledWith("en", "content.manage");
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("set_homepage_services", { p_listed_ids: [first, second], p_selected_ids: [first] });
    expect(mocks.revalidate).toHaveBeenCalledWith("/en");
    expect(mocks.revalidate).toHaveBeenCalledWith("/bn");
  });
  it("allows unchecking every service", async () => {
    await expect(saveHomepageServices(form([]))).rejects.toThrow("saved=1");
    expect(mocks.rpc.mock.calls[0][1].p_selected_ids).toEqual([]);
  });
  it("rejects selections outside the displayed list", async () => {
    await expect(saveHomepageServices(form(["00000000-0000-4000-8000-000000000003"]))).rejects.toThrow("error=invalidSelection");
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("does not save when permission is denied", async () => {
    mocks.permission.mockRejectedValue(new Error("Forbidden"));
    await expect(saveHomepageServices(form())).rejects.toThrow("Forbidden");
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("provides an actionable error when the database save function is missing", async () => {
    mocks.rpc.mockResolvedValue({ error: { code: "PGRST202" } });
    await expect(saveHomepageServices(form())).rejects.toThrow("error=setupRequired");
    expect(mocks.revalidate).not.toHaveBeenCalled();
  });
});
