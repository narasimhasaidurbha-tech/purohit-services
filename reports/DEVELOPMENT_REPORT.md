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

# Latest client demo correction status

See [CLIENT_DEMO_CORRECTIONS.md](CLIENT_DEMO_CORRECTIONS.md) for the current revision: approved design preserved, temporary manual WhatsApp demo enabled, original voice download added, Pages dependency-install defect corrected. Latest automated run: 34 Node and 26 browser checks PASSED; original-artwork browser check BLOCKED. Original artwork remains missing, database URL remains unset and GitHub device authorization is pending. Local URL: http://127.0.0.1:8080/ . No public repository or Pages URL yet. Owner explicitly approved publication of the artwork and demo number.

The report below records the earlier initial build; its test totals describe that earlier revision only.

---

# Development report

## Outcome

Implemented the actual single-page English/Telugu Purohit Services project in this workspace using HTML5, CSS3 and vanilla JavaScript. The application runs locally at **http://127.0.0.1:8080/**. Git repository initialized; no remote repository or public deployment exists. This is a client-review build with critical external configuration still pending, not production-ready.

## Phase completion

1. UI: three sections, required bilingual content, six golden line-icon services, responsive two-column fields, consent/privacy/footer and accessible native controls implemented. Original artwork is missing; its space is reserved without replacement, alteration or generated artwork. Final artwork-dependent visual approval is BLOCKED.
2. Frontend: smooth scrolling, validation, preserved details across text/voice modes, 2,000-character text, real MediaRecorder, timer, two-minute limit, playback/delete/re-record, file fallback, microphone errors/cancellation/cleanup, submit lock and honest loading/success/error states implemented. Chromium tests passed; physical-device checks BLOCKED.
3. Backend: complete SQL migration, constraints, RLS, private bucket, bounded validated submission endpoint, atomic rate-limit function, idempotency fingerprint/unique key, unique references and private media paths implemented in source. Live database/deployment verification BLOCKED.
4. WhatsApp: official API worker source, opt-in/window gates, approved-template path, split full-message parts, real audio conversion adapter and included FFmpeg service, separate delivery records, signed webhook, bounded retries and optional manual fallback implemented. All live provider tests BLOCKED. Sent is never represented as delivered without a verified delivery/read event.
5. QA/deployment: 47 automated checks PASSED; six responsive screenshots produced; defects corrected and affected tests rerun. GitHub Pages workflow and exact manual instructions provided. External deployment is BLOCKED.

## Actual test totals

66 catalogued cases: 47 PASSED, 0 FAILED, 19 BLOCKED, 0 NOT RUN. Executed: 27 Node validation/format/static/syntax checks and 20 Chromium browser cases. Mock submissions and mock recorder tests are identified explicitly. One test uses actual browser MediaRecorder encoding and playback with a synthetic microphone, and another uses actual generated WAV metadata and preview controls. No real customer information was used. See TEST_REPORT.md and raw result files.

## Screenshots

Screenshots contain blank forms and the reserved artwork space because the original image was not supplied.

- [Mobile 390px](screenshots/viewport-390.png)
- [Desktop 1440px](screenshots/viewport-1440.png)
- Additional screenshots at 375, 430, 768 and 1280px are in screenshots/.

## Security and limitations

Private records/storage, server validation, request bounds, audio validation, rate quota, idempotency, worker authorization, signed webhooks and retention procedures are present in source. Static tests do not replace live RLS/Storage/Edge verification. SQL and Deno runtime were not available. No Supabase or Meta credentials were provided. Native FFmpeg tools were not available, so real server media conversion/inspection was not executed. Review SECURITY_REPORT.md for provider retry duplication, orphan cleanup and signed-link limits.

## Reopen locally

The development server was left running at http://127.0.0.1:8080/ . If it stops, open a terminal in this project folder and run `npm start`, then open the same address. No build step is needed. Microphone access works on localhost or HTTPS; user permission is required. Test browser media was synthetic; no system microphone was captured.

## Remaining owner configuration

Supply the unchanged original artwork; configure Supabase, media service and backend secrets; configure Meta sender, destination, opt-in, approved template and delivery webhook; provision worker/retention schedules; create/authenticate the GitHub repository and activate Pages; execute live integration and physical-device release tests. See PENDING_CONFIGURATION.md and DEPLOYMENT_GUIDE.md.

Expected repository/public URL formats are documented using USERNAME placeholders only. No actual username or deployment address was invented. Frontend GitHub Pages can be free; Supabase free-tier quotas apply, while Meta messaging and separate FFmpeg hosting may require approval or payment.
