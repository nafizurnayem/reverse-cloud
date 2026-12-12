import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { uploadServiceImage, serviceImagePublicBase, ServiceImageUploadError } from "../src/lib/r2-service-images";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("R2 upload configuration diagnostics", () => {
  it("names the missing setting without attempting a network upload", async () => {
    vi.stubEnv("R2_ACCOUNT_ID", "");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await expect(uploadServiceImage(new Uint8Array(), "image/png", "png")).rejects.toThrow("Set R2_ACCOUNT_ID");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rejects non-public or path-based public URL settings with a safe message", () => {
    vi.stubEnv("R2_PUBLIC_URL", "https://example.com/image.jpg");
    expect(() => serviceImagePublicBase()).toThrow(ServiceImageUploadError);
  });
  it("reports rejected tokens without forwarding Cloudflare response content", async () => {
    vi.stubEnv("R2_ACCOUNT_ID", "example-account");
    vi.stubEnv("R2_BUCKET_NAME", "example-bucket");
    vi.stubEnv("R2_API_TOKEN", "test-secret");
    vi.stubEnv("R2_PUBLIC_URL", "https://images.example.com");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("private response", { status: 403 })));
    await expect(uploadServiceImage(new Uint8Array(), "image/png", "png")).rejects.toThrow("Cloudflare rejected the upload");
  });
});
