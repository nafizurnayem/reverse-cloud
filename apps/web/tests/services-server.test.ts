import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  getPublicSupabaseEnv: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/supabase/env", () => ({ getPublicSupabaseEnv: mocks.getPublicSupabaseEnv }));

import { getPublishedServices, getHomepageServices, getPublishedServiceGroups, getServiceBySlug } from "../src/lib/services-server";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getPublicSupabaseEnv.mockReturnValue({ url: "https://example.supabase.co", key: "public" });
});

describe("published services", () => {
  it("filters homepage selection without changing the full published list or its order", async () => {
    const rows = [
      { id: "first", slug: "first", name_en: "First", show_on_home: true, sort_order: 1 },
      { id: "second", slug: "second", name_en: "Second", show_on_home: false, sort_order: 2 },
      { id: "third", slug: "third", name_en: "Third", show_on_home: true, sort_order: 3 },
      { id: "legacy", slug: "legacy", name_en: "Legacy", sort_order: 4 },
    ];
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), is: vi.fn().mockReturnThis(), order: vi.fn().mockResolvedValue({ data: rows, error: null }) };
    mocks.createClient.mockResolvedValue({ from: vi.fn().mockReturnValue(query) });
    expect((await getHomepageServices()).map((service) => service.slug)).toEqual(["first", "third"]);
    expect((await getPublishedServices()).map((service) => service.slug)).toEqual(["first", "second", "third", "legacy"]);
    expect(query.eq).toHaveBeenCalledWith("is_published", true);
    expect(query.is).toHaveBeenCalledWith("archived_at", null);
    expect(query.order).toHaveBeenCalledWith("sort_order");
  });
  it("never falls back to showing unselected services on the homepage", async () => {
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), is: vi.fn().mockReturnThis(), order: vi.fn().mockResolvedValue({ data: [{ slug: "unselected", name_en: "Unselected", show_on_home: false }], error: null }) };
    mocks.createClient.mockResolvedValue({ from: vi.fn().mockReturnValue(query) });
    expect(await getHomepageServices()).toEqual([]);
    mocks.getPublicSupabaseEnv.mockReturnValue(null);
    expect(await getHomepageServices()).toEqual([]);
  });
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
        detail_image_urls: ["https://images.example.com/Services_Page_Images/admin/detail.jpg"],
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
      detail_image_urls: ["https://images.example.com/Services_Page_Images/admin/detail.jpg"],
    });
  });

  it("uses saved detail sections for a service while retaining catalog sections for older rows", async () => {
    const rows = [
      { slug: "website-development", name_en: "Website Development", deliverables_en: ["Custom delivery"], deliverables_bn: ["কাস্টম ডেলিভারি"], process_en: [{ title: "Plan", description: "Scope" }], process_bn: [{ title: "পরিকল্পনা", description: "পরিধি" }] },
      { slug: "ai-automation", name_en: "AI Automation", deliverables_en: null, process_en: null },
    ];
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), is: vi.fn().mockReturnThis(), order: vi.fn().mockResolvedValue({ data: rows, error: null }) };
    mocks.createClient.mockResolvedValue({ from: vi.fn().mockReturnValue(query) });
    const services = await getPublishedServices();
    expect(services[0].deliverables_en).toEqual(["Custom delivery"]);
    expect(services[0].process_en).toEqual([{ step: 1, title: "Plan", description: "Scope" }]);
    expect(services[1].deliverables_en.length).toBeGreaterThan(0);
    expect(services[1].process_en.length).toBeGreaterThan(0);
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
