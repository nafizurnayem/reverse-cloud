import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ permission: vi.fn(), upload: vi.fn() }));
vi.mock("@/lib/auth/guards", () => ({ requirePermission: mocks.permission }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/r2-service-images", async (importOriginal) => ({
  ...await importOriginal<typeof import("../src/lib/r2-service-images")>(),
  uploadServiceImage: mocks.upload,
}));
import { ServiceImageUploadError } from "../src/lib/r2-service-images";
import { POST } from "../src/app/api/admin/service-images/route";

function request(bytes = new Uint8Array([255, 216, 255]), headers = {}) {
  return new Request("https://example.com/api/admin/service-images?locale=en", {
    method: "POST", body: bytes,
    headers: { origin: "https://example.com", "content-type": "image/jpeg", ...headers },
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.com");
  mocks.permission.mockResolvedValue({});
  mocks.upload.mockResolvedValue("https://images.example.com/new.jpg");
});

describe("admin service image upload", () => {
  it("rejects cross-origin uploads before storage", async () => {
    const response = await POST(request(undefined, { origin: "https://other.com" }));
    expect(response.status).toBe(403);
    expect(mocks.upload).not.toHaveBeenCalled();
  });
  it("requires content management permission before uploading", async () => {
    mocks.permission.mockRejectedValue(new Error("Forbidden"));
    await expect(POST(request())).rejects.toThrow("Forbidden");
    expect(mocks.permission).toHaveBeenCalledWith("en", "content.manage");
    expect(mocks.upload).not.toHaveBeenCalled();
  });
  it("rejects a spoofed image signature", async () => {
    const response = await POST(request(new TextEncoder().encode("<svg />")));
    expect(response.status).toBe(400);
    expect(mocks.upload).not.toHaveBeenCalled();
  });
  it("bounds actual body size even without content-length", async () => {
    const response = await POST(request(new Uint8Array(5 * 1024 * 1024 + 1)));
    expect(response.status).toBe(413);
    expect(mocks.upload).not.toHaveBeenCalled();
  });
  it("returns a public URL after an authorized successful upload", async () => {
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ imageUrl: "https://images.example.com/new.jpg" });
    expect(mocks.upload).toHaveBeenCalledWith(new Uint8Array([255, 216, 255]), "image/jpeg", "jpg");
  });
  it("does not expose storage errors or credentials", async () => {
    mocks.upload.mockRejectedValue(new Error("secret credential"));
    const response = await POST(request());
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain("secret credential");
  });
  it("returns a safe actionable configuration error", async () => {
    mocks.upload.mockRejectedValue(new ServiceImageUploadError("Set R2_ACCOUNT_ID in the web server environment."));
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Set R2_ACCOUNT_ID in the web server environment." });
  });
});
