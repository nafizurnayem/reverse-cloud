import { describe, expect, it } from "vitest";
import { serviceImageExtension, MAX_SERVICE_IMAGE_BYTES } from "../src/lib/service-image";

describe("service image validation", () => {
  it("rejects a MIME type that does not match the signature", () => {
    expect(serviceImageExtension(new Uint8Array([255, 216, 255]), "image/png")).toBeNull();
    expect(serviceImageExtension(new TextEncoder().encode("<svg></svg>"), "image/jpeg")).toBeNull();
    expect(serviceImageExtension(new Uint8Array(), "image/webp")).toBeNull();
  });
  it("recognizes supported raster signatures", () => {
    expect(serviceImageExtension(new Uint8Array([255, 216, 255]), "image/jpeg")).toBe("jpg");
    expect(serviceImageExtension(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), "image/png")).toBe("png");
    expect(serviceImageExtension(new TextEncoder().encode("RIFF0000WEBP"), "image/webp")).toBe("webp");
    expect(MAX_SERVICE_IMAGE_BYTES).toBe(5 * 1024 * 1024);
  });
});
