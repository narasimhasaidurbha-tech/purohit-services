# Published client demo — verified

- Public website: https://narasimhasaidurbha-tech.github.io/purohit-services/
- Repository: https://github.com/narasimhasaidurbha-tech/purohit-services
- Local website: http://127.0.0.1:8080/
- Artwork deployment: https://github.com/narasimhasaidurbha-tech/purohit-services/actions/runs/52243500417 — successful.
- Original supplied PNG installed unchanged at assets/images/ganesha-original.png. Local and public SHA-256: 5da986071d426f14e6d15617e6dceb080579740ce7646990e730ae0d4781497d.
- Latest tests: 35 Node tests, 27 local browser tests and 12 public smoke checks PASSED; no failures in the final runs.
- Live checks cover HTTPS, frontend assets, bilingual sections, original artwork integrity/position/aspect ratio, six viewport widths, WhatsApp draft destination/encoding and MediaRecorder controls with a synthetic microphone. Public screenshots/results are saved in public-screenshots/ and public-smoke-results.json.
- WhatsApp is manual click-to-chat. Customers press Send and attach downloaded audio themselves. Database and automatic Meta API delivery remain unconfigured. No real message was sent by automated tests. Physical-device and production backend/API checks remain BLOCKED.
- The first public smoke attempt found zero rendered services during a transient load. A diagnostic retry rendered all six services with no browser errors. The test now explicitly waits for script/image readiness; all 12 checks then passed.

This status supersedes the historical setup blockers and counts below.

---

# Latest client demo publication notes

GitHub CLI is now installed. Owner expressly authorized public GitHub/Pages publication with the temporary WhatsApp number and original artwork. Authentication is still pending. Complete the active device login or run `gh auth login --hostname github.com --git-protocol https --web`. No passwords/tokens need to be pasted into chat.

After login, run `gh api user --jq .login` and `gh repo view OWNER/purohit-services` using that actual account. Reuse an existing authorized repository or create a public repository named purohit-services only if absent. Commit reviewed source using an appropriate author identity, configure origin and push main. Enable Pages via GitHub Actions in repository Settings > Pages, or its authenticated REST equivalent. The workflow now runs npm ci before tests. Wait for the actual workflow and verify its actual output URL; do not substitute a guessed address.

The current demo works without Supabase/Meta credentials: Submit opens a manual WhatsApp draft, no permanent database record is created, and audio must be downloaded/attached manually. The original artwork is still missing and must be supplied unchanged before image verification can pass. Existing production backend instructions below remain available for later configuration.

---

# Deployment guide

## 1. Local review

Run `npm start` from the project folder. Actual verified local URL: http://127.0.0.1:8080/ . Keep the terminal running. Reopen this address in a browser. Stop with Ctrl+C. There is no frontend build or paid hosting requirement.

## 2. Original artwork

Copy the original supplied artwork, unchanged, to assets/images/ganesha-original.webp. If its real format differs, retain that format and update index.html. Verify its aspect ratio and compare the file checksum with the supplied original. The original was absent, so this step is not completed.

## 3. Supabase

Create a Supabase project and install the official Supabase CLI. From this folder:

```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

The migration creates private enquiry/notification/rate-limit tables and the private enquiry-voice-recordings bucket. There are no anonymous SELECT/INSERT/UPDATE policies. The Edge Function writes using a backend service-role key. Do not add public policies to make submission work.

Copy .env.example to an ignored .env file and fill in real values locally. Use random, distinct secrets of at least 32 characters for RATE_LIMIT_SALT, WORKER_SECRET and AUDIO_CONVERTER_TOKEN. Do not publish this file.

```sh
supabase secrets set --env-file .env
supabase functions deploy submit-enquiry
supabase functions deploy notification-worker
supabase functions deploy whatsapp-webhook
supabase functions deploy data-retention
```

Set ALLOWED_ORIGIN to `https://USERNAME.github.io` for Pages (origin has no repository path). For local tests, use `http://127.0.0.1:8080`. Multiple explicitly trusted origins may be comma-separated. Set js/config.js submitUrl to `https://YOUR_PROJECT_REF.supabase.co/functions/v1/submit-enquiry`. This URL is public; service-role keys and Meta credentials stay exclusively in backend secrets.

Public submission intentionally disables gateway JWT checks because visitors do not log in. It enforces application validation, bounded request bytes, honeypot and a database-backed five-attempts-per-hour limit per salted IP hash. Verify the platform's forwarded-IP handling before production. CORS is not bot authentication. A shared NAT may share this quota.

Using a trusted scheduler, POST to notification-worker every minute with `Authorization: Bearer WORKER_SECRET`. Store the secret in the scheduler's encrypted secret store, never in SQL or GitHub. An operator may use Supabase Cron with Vault after following the current Supabase documentation. No scheduler has been provisioned here. The worker claims at most ten rows, leases them for five minutes and backs off retries; maximum five automatic attempts. Inspect failed rows privately after exhaustion. Preserve successful notification_parts; do not blindly reset them. To resume rows after credentials are configured, privately change not_configured to pending. Do not expose an administration endpoint publicly.

## 4. Private media service

Supabase Edge Functions do not provide a native FFmpeg executable. The included services/audio-service/server.mjs performs real ffprobe inspection and FFmpeg MP3 conversion; it never changes an extension as a substitute for conversion.

On a separately controlled machine/container with Node 22+, ffmpeg and ffprobe installed:

```sh
node services/audio-service/server.mjs
```

Inject AUDIO_CONVERTER_TOKEN from your secret manager. The service binds to 127.0.0.1:8788 by default. Place it behind HTTPS with authenticated, restricted access; do not expose unencrypted public HTTP. For a container, configure BIND_ADDRESS=0.0.0.0 behind the trusted TLS ingress. Set these Supabase secrets to the private HTTPS service:

- AUDIO_INSPECTOR_URL: https://YOUR_PRIVATE_MEDIA_HOST/inspect
- AUDIO_CONVERTER_URL: https://YOUR_PRIVATE_MEDIA_HOST/convert
- AUDIO_CONVERTER_TOKEN: same strong service token

The service accepts bounded raw audio bodies, rejects non-audio streams and durations over 120 seconds, limits concurrency to two, imposes processing timeouts and deletes temporary files. Some WebM files lack usable duration metadata; these fail closed and users can record again/upload compatible audio/use text. Validate real Safari/Android files before launch. The service is additional hosting; a free allocation is not guaranteed. If unavailable, text enquiries can operate and voice submission returns an honest configuration error.

## 5. WhatsApp Business Cloud API

Create/configure a Meta business app and WhatsApp Business account, provision the sending business phone number, obtain appropriate token permissions and document the destination owner's opt-in. Set OWNER_WHATSAPP_NUMBER in international format, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, WHATSAPP_GRAPH_VERSION to a currently supported version, and OWNER_OPT_IN_CONFIRMED=true only after actual opt-in. No real destination number is included.

Set WHATSAPP_TEMPLATE_NAME and WHATSAPP_TEMPLATE_LANGUAGE to a genuinely approved notification template with exactly two body parameters: enquiry reference (with part index) and enquiry details. The worker splits details into parts of at most 2,800 UTF-16 code units and flattens whitespace in template parameters. Confirm actual template content, parameter lengths, utility classification and permitted private-link inclusion with Meta; approval is not assumed. Outside a valid messaging window, this approved template is required. If policy/approval does not permit the proposed content or link, keep notifications blocked and revise the approved template and worker together before launch.

For voice outside the messaging window, the template details contain a short-lived signed recording link (15 minutes). This is a bearer link: anyone possessing it can access the recording until expiry. The intended recipient is the opted-in owner. No permanent public recording URL is created. A new link requires an authorized backend/admin request; expired links do not renew automatically.

Free-form text and actual audio are sent only when OWNER_WINDOW_EXPIRES_AT is explicitly set to a verified owner-initiated messaging-window expiry, no more than 24 hours ahead. This setting is not automatically renewed. Do not extend it without an actual eligible owner message. Unsupported browser audio is sent through the real converter, uploaded via the official /media endpoint and then sent by media ID. Ogg is conservatively converted because generic Ogg does not prove mono Opus. Configure and test converter before enabling this flow.

Set META_APP_SECRET and WEBHOOK_VERIFY_TOKEN. Subscribe Meta message status webhooks to `https://YOUR_PROJECT_REF.supabase.co/functions/v1/whatsapp-webhook`. The handler verifies Meta's HMAC signature and tracks each text/audio part independently. Sent means API accepted; delivered requires a signed delivery/read webhook. The website only confirms database receipt.

Meta notifications can incur charges and require account/template approvals. Recheck current policy and pricing. In the absence of Meta credentials, secure database submission still works and whatsapp_status is not_configured. Optionally set js/config.js manualWhatsAppNumber to the approved owner number; after successful saving, a manual prefilled WhatsApp link appears. The customer must press Send. This link does not attach audio or send automatically.

## 6. Retention/deletion

Set RETENTION_DAYS (default 90) to the owner's reviewed retention period. Schedule an authenticated daily POST to data-retention using WORKER_SECRET. Each invocation deletes up to 100 expired enquiries, removing associated private audio before database rows. Repeat until deleted=0 for a large backlog. Notification records cascade; stale rate-limit hashes are pruned. For individual erasure, privately find the row, delete its storage object through the Storage API, then delete the database row. Never manipulate storage.objects directly. Include Supabase backups, signed-link expiry and any WhatsApp recipient copies in the owner's deletion procedure. Periodically audit orphan uploads from interrupted requests using authorized Storage tooling. Retention and backup deletion have not been live-tested.

## 7. GitHub Pages

Git was initialized locally. GitHub CLI/authentication was unavailable, so no remote repository or public deployment was created.

Create an empty GitHub repository named purohit-services under your own account. Replace USERNAME below with your actual username:

```sh
git add .
git commit -m "Build Purohit Services website"
git branch -M main
git remote add origin https://github.com/USERNAME/purohit-services.git
git push -u origin main
```

In GitHub repository Settings > Pages, choose GitHub Actions. The supplied deploy.yml tests the project and uploads only index.html, css, js and assets; backend files and reports are excluded from the deployed frontend. Wait for the workflow to succeed. Verify the resulting address `https://USERNAME.github.io/purohit-services/` on desktop and mobile and enforce HTTPS. This is a URL format, not an existing published address.

Do not put any real personal data, backend .env files or secrets in the repository. GitHub Pages hosts only the frontend; deploy Supabase and the optional media service separately. Supabase free tier is subject to quotas/availability; Meta messaging and separate media hosting may cost money.

## References checked during development

- [Supabase function secrets](https://supabase.com/docs/guides/functions/secrets)
- [Supabase function configuration](https://supabase.com/docs/guides/functions/function-configuration)
- [Meta official media types and upload API](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/media)

Meta currently lists AAC, AMR, MP3, MP4 audio and mono Opus Ogg with a 16 MB audio ceiling. This project limits original uploads to 8 MB and two minutes.
