import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  getPublicSupabaseEnv: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/supabase/env", () => ({ getPublicSupabaseEnv: mocks.getPublicSupabaseEnv }));

import { getPublishedServices, getPublishedServiceGroups, getServiceBySlug } from "../src/lib/services-server";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getPublicSupabaseEnv.mockReturnValue({ url: "https://example.supabase.co", key: "public" });
});

describe("published services", () => {
  it("does not restore catalog services when the database has no published services", async () => {
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: [], error: null }),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    };
    mocks.createClient.mockResolvedValue({ from: vi.fn().mockReturnValue(query) });

    expect(await getPublishedServices()).toEqual([]);
    expect(await getServiceBySlug("website-development")).toBeNull();
  });

  it("does not show catalog content when a configured database query fails", async () => {
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: null, error: { message: "unavailable" } }),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: { message: "unavailable" } }),
    };
    mocks.createClient.mockResolvedValue({ from: vi.fn().mockReturnValue(query) });

    expect(await getPublishedServices()).toEqual([]);
    expect(await getServiceBySlug("website-development")).toBeNull();
  });

  it("includes a newly published database service", async () => {
    const order = vi.fn().mockResolvedValue({
      data: [{
        id: "00000000-0000-4000-8000-000000000001",
        slug: "new-admin-service",
        image_url: "https://images.example.com/Services_Page_Images/admin/service.jpg",
        name_en: "New Admin Service",
        name_bn: null,
        summary_en: "Created from the admin page.",
        summary_bn: null,
        body_en: "Service details.",
        body_bn: null,
        icon: null,
        pricing_model: "custom",
        starting_from_usd: null,
        sort_order: 50,
      }],
      error: null,
    });
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      order,
    };
    mocks.createClient.mockResolvedValue({ from: vi.fn().mockReturnValue(query) });

    const services = await getPublishedServices();

    expect(services.map((service) => service.slug)).toContain("new-admin-service");
    expect(services[0]).toMatchObject({
      name_bn: "New Admin Service",
      summary_bn: "Created from the admin page.",
      icon: "Globe",
      image_url: "https://images.example.com/Services_Page_Images/admin/service.jpg",
    });
  });

  it("only includes published group members with the matching category", async () => {
    const groups = [{ id: "hardware-group", slug: "devices", name_en: "Devices", sort_order: 1, category: "hardware" }];
    const members = [
      { group_id: "hardware-group", sort_order: 1, services: { slug: "pcb", name_en: "PCB", name_bn: null, icon: null, category: "hardware", is_published: true, archived_at: null } },
      { group_id: "hardware-group", sort_order: 2, services: { slug: "web", name_en: "Web", name_bn: null, icon: null, category: "software", is_published: true, archived_at: null } },
      { group_id: "hardware-group", sort_order: 3, services: { slug: "draft", name_en: "Draft", name_bn: null, icon: null, category: "hardware", is_published: false, archived_at: null } },
    ];
    const query = (data: unknown) => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data, error: null }),
    });
    const groupQuery = query(groups);
    const memberQuery = query(members);
    mocks.createClient.mockResolvedValue({ from: vi.fn()
      .mockReturnValueOnce(groupQuery)
      .mockReturnValueOnce(memberQuery) });

    const result = await getPublishedServiceGroups("en");

    expect(result[0].services.map((service) => service.slug)).toEqual(["pcb"]);
  });
});
