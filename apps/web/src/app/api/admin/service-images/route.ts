import { requirePermission } from "@/lib/auth/guards";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { MAX_SERVICE_IMAGE_BYTES, serviceImageExtension } from "@/lib/service-image";
import { ServiceImageUploadError, uploadServiceImage } from "@/lib/r2-service-images";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale");
  // Browser-only, same-origin upload. Match the configured public origin behind the tunnel.
  const expectedOrigin = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin : url.origin;
  if (request.headers.get("origin") !== expectedOrigin || request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ error: "Upload blocked: the page origin does not match the web server's NEXT_PUBLIC_SITE_URL. Check that setting and restart the web server." }, { status: 403 });
  }
  await requirePermission(hasLocale(routing.locales, locale) ? locale : routing.defaultLocale, "content.manage");
  const type = request.headers.get("content-type") ?? "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(type)) return Response.json({ error: "Use a JPEG, PNG or WebP image." }, { status: 400 });
  if (Number(request.headers.get("content-length")) > MAX_SERVICE_IMAGE_BYTES) return Response.json({ error: "Image must be 5 MB or smaller." }, { status: 413 });
  if (!request.body) return Response.json({ error: "Image is required." }, { status: 400 });
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_SERVICE_IMAGE_BYTES) {
        await reader.cancel();
        return Response.json({ error: "Image must be 5 MB or smaller." }, { status: 413 });
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    const extension = serviceImageExtension(bytes, type);
    if (!extension) return Response.json({ error: "Invalid image file." }, { status: 400 });
    const imageUrl = await uploadServiceImage(bytes, type, extension);
    return Response.json({ imageUrl }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ServiceImageUploadError) return Response.json({ error: error.message }, { status: error.status, headers: { "Cache-Control": "no-store" } });
    return Response.json({ error: "Image upload failed. Check the R2 configuration or try again." }, { status: 502 });
  }
}
