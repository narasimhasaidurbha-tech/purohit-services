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

# Latest demo revision

Added manual WhatsApp draft behaviour with explicit consent, exact URL encoding, one configurable temporary contact, honest no-database/no-automatic-send notices and original audio download. No backend secrets were added. The owner authorized public display of the supplied temporary number and artwork. Demo tests confirm no database POST/localStorage writes; test WhatsApp navigation is intercepted and no real messages are sent. Original audio remains an in-memory Blob and is never committed or uploaded by the demo flow. Added audio extensions to .gitignore. GitHub source publication is pending authentication, and no external security check is claimed as passed.

The source-level backend controls and remaining production risks described below still apply.

---

# Security report

## Implemented controls

- Shared client/server field validation, explicit field-type checks, whitelisted insert fields, Indian phone normalization and SQL constraints.
- No direct anonymous database operations; RLS enabled on all three public tables with anonymous/authenticated privileges revoked. Private Storage bucket with no public access policies.
- Public Edge submission endpoint validates origin when present, limits actual streamed body bytes, limits audio to 8 MB, checks MIME and magic bytes and requires trusted server-side media-duration inspection for voice.
- Atomic database-backed rate quota (five attempts/hour per salted IP hash), honeypot, UUID request key, content fingerprint and unique constraint. A reused request key cannot change the stored request.
- Browser submit lock; recordings require explicit microphone activation, stop all tracks, revoke object URLs and use no persistent browser customer database.
- Private audio; only short-lived signed owner-access URLs outside supported audio delivery. Backend secrets stay out of the frontend. Minimal no-store JSON replies and privacy-conscious generic errors.
- Frontend CSP and no-referrer policy, textContent for server/user-derived output and no customer HTML rendering. Service icons use constant developer-controlled SVG strings.
- Worker secret authentication, atomic job leasing, bounded retry count and exponential backoff. Separate text/audio status records; delivery only from signature-verified webhook events.
- Optional FFmpeg service uses authenticated bounded raw-byte requests, concurrency/process timeouts, shell-free subprocess arguments and temporary-file cleanup.
- Configurable retention endpoint with backend authentication, audio-first deletion and cascading notification removal.

## Verification performed

PASSED: frontend validation/notification tests; TypeScript parsing for four function entry points; static RLS/private-bucket checks; public configuration secret-pattern check; browser XSS rendering check; duplicate-click prevention; permission denial, missing microphone and microphone cancellation/cleanup checks. The actual Chromium MediaRecorder test uses a synthetic microphone and real browser encoding/playback. These do not prove deployed backend security.

## Remaining risks and limits

- BLOCKED: actual RLS/Storage unauthorized-access probes, SQL constraint execution, Edge runtime/type checks, concurrent duplicate submissions, live rate-limiting, retries, webhook signatures against real Meta events and retention execution.
- No Deno/Supabase CLI, database project or Docker test stack was configured. TypeScript transpilation checks syntax only; it is not a full Deno type check.
- Original artwork absent; its integrity cannot be verified.
- Rate limiting depends on trustworthy platform client-IP forwarding. CORS and honeypots do not authenticate humans. A botnet can bypass per-IP quotas and shared networks can hit the same quota. Load-test and monitor privately before launch.
- Cross-service Storage/database operations are not one transaction. Failed inserts trigger best-effort audio cleanup; interrupted requests can leave orphans. Audit and prune with authorized tooling. Do not remove an audio object from a saved enquiry.
- WhatsApp delivery is at-least-once. A provider acceptance followed by a process/database failure can cause a duplicate notification on retry; Meta does not provide an application-wide exactly-once guarantee here. Successful persisted parts are skipped on retry. Database enquiry uniqueness remains enforced.
- A webhook arriving before the message ID is persisted can be missed; reconcile provider status privately. Expired signed links need an authorized replacement. Signed URLs are bearer capabilities; sharing them grants temporary access.
- Long text is split across tracked message parts; exact approved template compatibility and content limits must be verified. Notifications fail rather than bypass messaging-window policy.
- The FFmpeg service has source-level syntax verification only. Its decoders must be patched and isolated on a controlled host. Media with missing/unreadable duration metadata is rejected. No audio conversion or real server-side duration inspection was executed here.
- Google Fonts requests expose normal network metadata to the font provider. Locally hosting licensed fonts is an optional privacy/performance improvement.
- No real customer data or secrets were used in tests. Screenshots contain blank forms. This report is not a certification or a production security sign-off.
