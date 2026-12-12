import "server-only";

const prefix = "Services_Page_Images/admin/";

export class ServiceImageUploadError extends Error {
  constructor(message: string, public readonly status = 503) {
    super(message);
    this.name = "ServiceImageUploadError";
  }
}

function requiredSetting(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new ServiceImageUploadError(`Image uploads are not configured. Set ${name} in the web server environment and restart the web server.`);
  return value;
}

export function serviceImagePublicBase() {
  const value = requiredSetting("R2_PUBLIC_URL");
  let url: URL;
  try { url = new URL(value); } catch { throw new ServiceImageUploadError("R2_PUBLIC_URL must be the public HTTPS bucket origin, without an object path."); }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") throw new ServiceImageUploadError("R2_PUBLIC_URL must be the public HTTPS bucket origin, without an object path.");
  return `${url.origin}/${prefix}`;
}

export function isManagedServiceImageUrl(value: string) {
  try {
    const base = serviceImagePublicBase();
    return value.startsWith(base) && /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(value.slice(base.length));
  } catch {
    return false;
  }
}

export async function uploadServiceImage(bytes: Uint8Array, type: string, extension: string) {
  const account = requiredSetting("R2_ACCOUNT_ID");
  const bucket = requiredSetting("R2_BUCKET_NAME");
  const token = requiredSetting("R2_API_TOKEN");
  const base = serviceImagePublicBase();
  const filename = `${crypto.randomUUID()}.${extension}`;
  // Unique keys ensure replacement uploads never overwrite manually maintained images.
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/r2/buckets/${encodeURIComponent(bucket)}/objects/${prefix}${filename}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": type },
    body: new Blob([new Uint8Array(bytes)], { type }),
    signal: AbortSignal.timeout(30_000),
    cache: "no-store",
  });
  if (response.status === 401 || response.status === 403) throw new ServiceImageUploadError("Cloudflare rejected the upload. Check that R2_API_TOKEN is a Cloudflare REST API token with write access to this bucket.", 502);
  if (response.status === 404) throw new ServiceImageUploadError("Cloudflare could not find the bucket. Check R2_ACCOUNT_ID and R2_BUCKET_NAME.", 502);
  if (!response.ok) throw new ServiceImageUploadError("Cloudflare could not accept the image. Try again shortly.", 502);
  const result = await response.json() as { success?: boolean };
  if (!result.success) throw new Error("R2 image upload failed");
  return `${base}${filename}`;
}
