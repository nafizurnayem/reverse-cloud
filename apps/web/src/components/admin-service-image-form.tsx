"use client";

import { useState, type ReactNode, type ChangeEvent } from "react";
import Image from "next/image";
import { MAX_SERVICE_IMAGE_BYTES } from "@/lib/service-image";

export function AdminServiceImageForm({ action, locale, currentImage, children }: {
  action: (data: FormData) => void | Promise<void>;
  locale: string;
  currentImage?: string | null;
  children: ReactNode;
}) {
  const isBn = locale === "bn";
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const preview = uploadedUrl || currentImage;

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    if (file.size > MAX_SERVICE_IMAGE_BYTES || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError(isBn ? "JPEG, PNG বা WebP ছবি দিন, সর্বোচ্চ ৫ MB।" : "Choose a JPEG, PNG or WebP image, up to 5 MB.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/service-images?locale=${locale}`, { method: "POST", body: file, redirect: "error" });
      const result = await response.json();
      if (!response.ok || typeof result.imageUrl !== "string") {
        setError(typeof result.error === "string" ? result.error : (isBn ? "ছবি আপলোড হয়নি। আবার চেষ্টা করুন।" : "Image upload failed. Try again."));
        return;
      }
      setUploadedUrl(result.imageUrl);
    } catch {
      setError(isBn ? "ছবি আপলোড হয়নি। আবার চেষ্টা করুন বা নির্বাচন বাতিল করুন।" : "Image upload failed. Try again or cancel the image selection.");
    } finally { setBusy(false); }
  }

  return (
    <form action={action} onSubmit={(event) => { if (busy || error) event.preventDefault(); }}>
      <div className="content-field content-field-wide mb-6">
        <label htmlFor="service-artwork" className="font-semibold">{isBn ? "সার্ভিসের ছবি" : "Service image"}</label>
        <p className="text-sm text-muted-foreground">{isBn ? "JPEG, PNG বা WebP, সর্বোচ্চ ৫ MB। চওড়া ছবি ব্যবহার করুন।" : "JPEG, PNG or WebP, up to 5 MB. A wide landscape image works best."}</p>
        {preview && <Image src={preview} alt={isBn ? "সার্ভিসের ছবির প্রিভিউ" : "Service image preview"} width={320} height={180} unoptimized className="my-3 max-h-44 w-full max-w-xs rounded-xl object-cover" />}
        <input id="service-artwork" type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={busy} aria-describedby="service-image-status" />
        <input type="hidden" name="uploaded_image_url" value={uploadedUrl} />
        <p id="service-image-status" role="status" className="text-sm">{busy ? (isBn ? "আপলোড হচ্ছে…" : "Uploading image…") : error || (uploadedUrl ? (isBn ? "ছবি প্রস্তুত। প্রয়োগ করতে সার্ভিস সেভ করুন।" : "Image ready. Save the service to apply it.") : (isBn ? "ছবি না দিলে বর্তমান ছবি থাকবে।" : "Leave empty to keep the current image."))}</p>
        {(error || uploadedUrl) && !busy && <button type="button" className="content-secondary-button" onClick={() => { setUploadedUrl(""); setError(""); const input = document.getElementById("service-artwork") as HTMLInputElement | null; if (input) input.value = ""; }}>{isBn ? "ছবি নির্বাচন বাতিল" : "Cancel image selection"}</button>}
      </div>
      <fieldset disabled={busy || Boolean(error)} className="content-form min-w-0 border-0 p-0">
        {children}
      </fieldset>
    </form>
  );
}
