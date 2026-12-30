"use client";

import { useState, type ReactNode, type ChangeEvent } from "react";
import Image from "next/image";
import { MAX_SERVICE_IMAGE_BYTES } from "@/lib/service-image";

export function AdminServiceImageForm({ action, locale, currentImage, currentDetailImages = [], children }: {
  action: (data: FormData) => void | Promise<void>;
  locale: string;
  currentImage?: string | null;
  currentDetailImages?: string[];
  children: ReactNode;
}) {
  const isBn = locale === "bn";
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [detailImages, setDetailImages] = useState<string[]>(currentDetailImages);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [detailError, setDetailError] = useState("");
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

  async function uploadDetails(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setDetailError("");
    if (detailImages.length + files.length > 20) {
      setDetailError(isBn ? "সর্বোচ্চ ২০টি বিস্তারিত ছবি যোগ করা যাবে।" : "Add up to 20 detail images per service.");
      event.target.value = "";
      return;
    }
    setBusy(true);
    try {
      for (const file of files) {
        if (file.size > MAX_SERVICE_IMAGE_BYTES || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          setDetailError(isBn ? "প্রতিটি ছবি JPEG, PNG বা WebP এবং সর্বোচ্চ ৫ MB হতে হবে।" : "Each image must be JPEG, PNG or WebP and no larger than 5 MB.");
          break;
        }
        const response = await fetch(`/api/admin/service-images?locale=${locale}`, { method: "POST", body: file, redirect: "error" });
        const result = await response.json();
        if (!response.ok || typeof result.imageUrl !== "string") {
          setDetailError(typeof result.error === "string" ? result.error : (isBn ? "বিস্তারিত ছবি আপলোড ব্যর্থ হয়েছে।" : "Detail image upload failed. Try again."));
          break;
        }
        setDetailImages((images) => [...images, result.imageUrl]);
      }
    } catch {
      setDetailError(isBn ? "বিস্তারিত ছবি আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।" : "Detail image upload failed. Try again.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  return (
    <form action={action} onSubmit={(event) => { if (busy || error || detailError) event.preventDefault(); }}>
      <div className="content-field content-field-wide mb-6">
        <label htmlFor="service-artwork" className="font-semibold">{isBn ? "সার্ভিসের ছবি" : "Service image"}</label>
        <p className="text-sm text-muted-foreground">{isBn ? "JPEG, PNG বা WebP, সর্বোচ্চ ৫ MB। চওড়া ছবি ব্যবহার করুন।" : "JPEG, PNG or WebP, up to 5 MB. A wide landscape image works best."}</p>
        {preview && <Image src={preview} alt={isBn ? "সার্ভিসের ছবির প্রিভিউ" : "Service image preview"} width={320} height={180} unoptimized className="my-3 aspect-video w-full max-w-xs rounded-xl object-cover" />}
        <input id="service-artwork" type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={busy} aria-describedby="service-image-status" />
        <input type="hidden" name="uploaded_image_url" value={uploadedUrl} />
        <p id="service-image-status" role="status" className="text-sm">{busy ? (isBn ? "আপলোড হচ্ছে…" : "Uploading image…") : error || (uploadedUrl ? (isBn ? "ছবি প্রস্তুত। প্রয়োগ করতে সার্ভিস সেভ করুন।" : "Image ready. Save the service to apply it.") : (isBn ? "ছবি না দিলে বর্তমান ছবি থাকবে।" : "Leave empty to keep the current image."))}</p>
        {(error || uploadedUrl) && !busy && <button type="button" className="content-secondary-button" onClick={() => { setUploadedUrl(""); setError(""); const input = document.getElementById("service-artwork") as HTMLInputElement | null; if (input) input.value = ""; }}>{isBn ? "ছবি নির্বাচন বাতিল" : "Cancel image selection"}</button>}
      </div>
      <div className="content-field content-field-wide mb-6">
        <label htmlFor="service-detail-artwork" className="font-semibold">{isBn ? "সার্ভিস পাতার হেডারের পটভূমির ছবি" : "Service page header background images"}</label>
        <p className="text-sm text-muted-foreground">{isBn ? "সর্বোচ্চ ২০টি ছবি; প্রতিটি JPEG, PNG বা WebP, ৫ MB পর্যন্ত। একাধিক ছবি থাকলে হেডারের পটভূমিতে একটির পর একটি স্লাইড হবে। ছবি যোগ বা সরানোর পর সার্ভিস সেভ করুন।" : "Add up to 20 JPEG, PNG or WebP images, up to 5 MB each. Multiple images slide through the service header in upload order. Save the service after adding or removing images."}</p>
        <div className="my-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {detailImages.map((url, index) => <div key={url} className="rounded-xl border border-border bg-card p-2">
            <Image src={url} alt={isBn ? `বিস্তারিত ছবির প্রিভিউ ${index + 1}` : `Detail image preview ${index + 1}`} width={320} height={180} unoptimized className="aspect-video w-full rounded-lg object-cover" />
            <button type="button" className="content-secondary-button mt-2" disabled={busy} onClick={() => setDetailImages((images) => images.filter((image) => image !== url))}>{isBn ? "সরান" : "Remove"}</button>
          </div>)}
        </div>
        <input id="service-detail-artwork" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={uploadDetails} disabled={busy || detailImages.length >= 20} aria-describedby="service-detail-image-status" />
        <input type="hidden" name="detail_image_urls" value={JSON.stringify(detailImages)} />
        <p id="service-detail-image-status" role="status" className="text-sm">{detailError || (busy ? (isBn ? "ছবি আপলোড হচ্ছে…" : "Uploading images…") : `${detailImages.length}/20`)}</p>
        {detailError && <button type="button" className="content-secondary-button mt-2" onClick={() => setDetailError("")}>{isBn ? "ত্রুটি সরান" : "Dismiss error"}</button>}
      </div>
      <fieldset disabled={busy || Boolean(error) || Boolean(detailError)} className="content-form min-w-0 border-0 p-0">
        {children}
      </fieldset>
    </form>
  );
}
