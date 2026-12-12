# Admin service images

## Setup

1. Apply `supabase/migrations/0040_service_images.sql` using the normal database deployment process. It adds a nullable `services.image_url` column without changing existing rows or policies.
2. Configure these server-only variables in `apps/web/.env.local` for development, or `ops/hosting/secrets/web.env` on the Docker host:
   - `R2_ACCOUNT_ID`: Cloudflare account owning the existing bucket.
   - `R2_BUCKET_NAME`: the existing service image bucket name.
   - `R2_API_TOKEN`: a Cloudflare API bearer token authorized to upload objects in that bucket. This is a Cloudflare REST API token, **not** an R2 S3 access key or secret. The endpoint accepts `Workers R2 Storage Bucket Item Write` permission.
   - `R2_PUBLIC_URL`: the bucket's public HTTPS origin (the existing r2.dev origin or a custom domain), without a path, query, or fragment.
3. Restart the web service after configuring its environment. Do not expose these variables through `NEXT_PUBLIC_` names.

The bucket must already allow public reads through the configured origin. Uploads run through the web server, so browser-to-R2 CORS configuration is not needed. No new packages or bucket-policy changes are required.

Cloudflare endpoint reference: https://developers.cloudflare.com/api/r2/objects/methods/put/

## Admin workflow

Open Admin → Content → Services. Create or edit a service, choose its **Service image**, wait for the upload preview, and save the service. JPEG, PNG and WebP are accepted up to 5 MiB. The server checks size, declared format and file signature, and enforces the existing `content.manage` permission. This field is separate from the icon/logo picker.

Saving without a new image preserves the stored image URL. Existing services without an image URL continue to use the manually maintained slug-to-image map in `services-stitch.tsx`. The English services page displays this artwork. The Bangla page still uses its existing legacy layout, which does not render service artwork. Draft/archived publication rules are unchanged.

Uploaded objects use unique keys under `Services_Page_Images/admin/`. Uploading does not overwrite or delete any existing objects. Images are uploaded before the service form is saved; cancelling an edit or a failed save can leave an unused object. Old and unused images are deliberately retained so an edit cannot delete shared artwork. Review references before any manual cleanup.

## Verification after configuration

- Sign in with content management permission and create a draft service with an image. Verify that its preview loads and its `image_url` is saved.
- Publish the service and open `/services` in English. Verify its artwork appears with the existing hover treatment. Verify that the Bangla service listing still works in its existing layout.
- Edit the service without selecting an image; verify the URL stays the same. Replace its image and verify a new unique object appears while the previous object remains.
- Confirm legacy services still show their original images, and that invalid/oversized files and unauthorized uploads are rejected.

Live R2 uploads require real configuration. Local mocked checks do not prove bucket permissions, public read configuration or deployment credentials.
