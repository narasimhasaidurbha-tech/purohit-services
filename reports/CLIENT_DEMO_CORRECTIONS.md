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

# Client demo corrections

The approved design, colours, typography, service content and form layout are preserved. Only the requested demo behaviour and voice sharing controls changed.

## Current delivery status

| Item | Status | Actual result |
|---|---|---|
| Local website | PASSED | http://127.0.0.1:8080/ |
| Original Ganesha image | BLOCKED | assets/images contains only README.md. The expected image URL returns HTTP 404; browser console confirms missing resource. Original file must be attached by owner. No replacement was generated/downloaded. |
| Temporary WhatsApp integration | PASSED | Destination is stored once in js/config.js. Validated, consented enquiries open an official wa.me draft with all requested fields and URL-encoded Telugu/special characters. |
| Manual-send disclosure | PASSED | Demo notice states no database save, no automatic sending, and manual Send required. |
| Voice controls | PASSED | Actual Chromium MediaRecorder with synthetic microphone tested: start, timer, stop, playback, delete and record again. |
| Original audio download | PASSED | Download uses the same original Blob URL as playback, with the correct extension; no conversion or transcription. Recording survives returning to WhatsApp and submitting the demo. |
| Database | BLOCKED | submitUrl is empty. No demo details are permanently stored. Existing Supabase/official API code retained. |
| GitHub repository | BLOCKED | Local Git exists, no remote/commits. GitHub CLI installed; authentication requires owner device sign-in. No actual remote URL available. |
| GitHub Pages URL | BLOCKED | No authenticated repository/deployment yet. No public URL claimed. |
| Artwork/number publication approval | PASSED | Owner explicitly approved publishing both for the client demo. |

## Image diagnosis

index.html refers to the correct relative intended path assets/images/ganesha-original.webp. CSS already uses object-fit:contain, max-width/max-height and no frame. JavaScript reveals the image after a successful load. The actual failure is the absent file, not a crop, colour, CSS or relative-path problem. The browser returned 404 for that exact URL. Existing hero space and source are preserved. When the original arrives, inspect it, preserve bytes/format, update only the relative src if necessary, and retest local and deployed mobile/desktop views.

## Test evidence

34 Node checks PASSED; 26 Chromium browser checks PASSED; 1 image test BLOCKED (reported by Playwright as skipped with the blocker reason). No failed executed tests. Browser tests include all six requested widths, bilingual content/fields, validation/consent, encoded WhatsApp draft, duplicate-click prevention, actual popup navigation intercepted before any real WhatsApp request, zero demo POST requests, no localStorage customer data, GitHub project-subpath scripts/styles, actual synthetic-microphone encoding/playback/download and voice fallback/cleanup.

Recorded checks do not include real WhatsApp delivery, public Pages access, deployed-image loading, physical device microphones or configured database/API calls. Those are BLOCKED by missing account setup/artwork/devices and have not passed. Raw test output is in unit-test-results.txt and browser-results.json; responsive screenshots are in screenshots/.

## Deployment correction

Added npm ci before npm test in the Pages workflow. The existing workflow previously lacked dependency installation and would fail on a clean runner. It publishes only frontend files; no customer voice recordings, .env credentials or test artifacts are in the Pages artifact. Audio extensions and environment files are ignored by Git. Publication itself is pending GitHub device authorization.

## Required owner actions

1. Attach the exact original first Ganesha watercolor image, unchanged.
2. Complete GitHub CLI device sign-in using the current code supplied in chat, or run gh auth login if it expires. Do not send passwords or access tokens in chat.
3. After sign-in, repository lookup/creation, push, Pages activation and actual public verification can proceed using the existing publication approval.

Production Supabase/Meta/media-service configuration remains optional for the client UI demo; it is required before claiming permanent storage or automatic notifications. A wa.me draft never attaches audio. For voice demonstration, download the original file, open WhatsApp, attach that file and press Send manually.
