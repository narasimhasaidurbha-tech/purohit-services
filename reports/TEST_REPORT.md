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

# Latest correction regression results

**Latest executed scope: 34 Node tests PASSED, 26 browser tests PASSED, 0 FAILED.** One original-image browser test is BLOCKED (Playwright skip) because the original file is absent. Public Pages, real WhatsApp delivery, physical devices and live backend integration are BLOCKED and unexecuted. No unrelated production checks were rerun. See CLIENT_DEMO_CORRECTIONS.md and the latest raw result files.

New checks cover all requested WhatsApp fields/encoding, configured destination, consent, popup navigation (network intercepted), no database POST or localStorage in demo mode, preserved form values, original voice download/manual sharing and relative frontend assets under /purohit-services/. Six viewport screenshots were regenerated.

The historical report below describes the initial build; its counts are not the latest revision totals.

---

# Test report

Final catalog: **66 cases: 47 PASSED, 0 FAILED, 19 BLOCKED, 0 NOT RUN**. The 47 executed cases comprise 27 Node tests and 20 Chromium browser tests. Blocked release checks are catalogued separately below and were not executed. Counts represent final verification, not cumulative reruns.

Commands: `npm test` and `npm run test:browser` with a local HTTP server. Node v24.13.0. Chromium headless via Playwright. Final results are in unit-test-results.txt and browser-results.json.

## Executed Node cases

All 27 PASSED. Cases: four TypeScript syntax checks (submit, worker, webhook, retention); static RLS/private bucket; frontend configuration secret patterns; valid Telugu/optional village; empty name; invalid age; fractional age; invalid phone; missing city; empty requirement; 2,001-character requirement; missing consent; invalid requirement type; oversized village; oversized additional information; Indian number normalization; invalid country/prefix; empty voice bytes; valid voice validation; oversized voice; invalid MIME; over-120-second duration; text notification formatting; voice notification formatting.

The valid-voice unit test uses a synthetic Blob to exercise validation, not a valid encoded recording. Syntax/static SQL checks do not prove a running backend. All records are synthetic.

## Executed browser cases

| Case | Status | Evidence |
|---|---|---|
| responsive 375px | PASSED | Chromium browser automation |
| responsive 390px | PASSED | Chromium browser automation |
| responsive 430px | PASSED | Chromium browser automation |
| responsive 768px | PASSED | Chromium browser automation |
| responsive 1280px | PASSED | Chromium browser automation |
| responsive 1440px | PASSED | Chromium browser automation |
| scroll arrow reaches introduction | PASSED | Chromium browser automation |
| mode switching preserves details and text | PASSED | Chromium browser automation |
| invalid form and no false success while unconfigured | PASSED | Chromium browser automation |
| mock submission success, XSS rendered as text, double click blocked | PASSED | Explicit mock; not live backend/hardware |
| unsupported recorder offers text and upload fallback | PASSED | Chromium browser automation |
| permission denied handled | PASSED | Chromium browser automation |
| mock MediaRecorder records, previews, deletes, cleans tracks | PASSED | Explicit mock; not live backend/hardware |
| audio upload rejects invalid MIME | PASSED | Chromium browser automation |
| actual Chromium MediaRecorder with synthetic microphone | PASSED | Actual MediaRecorder encoding and playback; synthetic browser audio source |
| two minute timer automatically stops mock recording | PASSED | Explicit mock; not live backend/hardware |
| actual WAV upload fallback can be previewed and deleted | PASSED | Actual generated one-second silent WAV metadata/preview controls |
| microphone missing handled | PASSED | Chromium browser automation |
| switching mode while permission pending cancels microphone activation | PASSED | Chromium browser automation |
| empty recording is rejected and microphone cleaned | PASSED | Chromium browser automation |

Responsive screenshots cover 375, 390, 430, 768, 1280 and 1440 pixels. Checks cover exactly three sections, six services, image-space centering and no horizontal overflow. Mobile screenshot was inspected visually; a wrapped age/mobile label exposed uneven input alignment and the grid alignment was corrected before final screenshots. Missing artwork remains visibly reserved space. These are browser viewport tests, not actual devices.

## Blocked release cases

| ID | Test | Status | Reason |
|---|---|---|---|
| B01 | Original artwork checksum, unchanged image and final hero visual review | BLOCKED | Original file was not supplied. |
| B02 | Physical Android/iPhone/Mac Safari/Windows microphone and layout tests | BLOCKED | No physical device/browser matrix. |
| B03 | Real text enquiry insertion | BLOCKED | No configured Supabase project. |
| B04 | Real voice upload and enquiry insertion | BLOCKED | No Supabase/media service credentials. |
| B05 | Live SQL invalid-data constraints | BLOCKED | No database runtime. |
| B06 | Concurrent server duplicate prevention and unique references | BLOCKED | No database runtime. |
| B07 | Unauthorized database read/update rejection | BLOCKED | No deployed RLS target. |
| B08 | Unauthorized storage download and signed-link expiry | BLOCKED | No private Storage target. |
| B09 | Real upload failure and orphan cleanup | BLOCKED | No deployed Storage target. |
| B10 | Live spam/rate-limit behaviour | BLOCKED | No deployed Edge/database target. |
| B11 | Meta API authentication, text template acceptance and full text delivery | BLOCKED | No business account/token/approved template. |
| B12 | Real converted audio upload and WhatsApp delivery | BLOCKED | No FFmpeg binaries, converter host or Meta credentials. |
| B13 | Real signed delivery/read webhook transitions | BLOCKED | No Meta webhook configuration. |
| B14 | Live notification failure/retry and partial-delivery recovery | BLOCKED | No deployed worker/provider. |
| B15 | Retention and individual deletion execution | BLOCKED | No stored test data or database runtime. |
| B16 | GitHub Pages deployment and public HTTPS verification | BLOCKED | No GitHub CLI/authenticated repository. |
| B17 | Full Deno type/runtime and deployed function tests | BLOCKED | No Deno/Supabase CLI. |
| B18 | Actual ffprobe duration and malformed media rejection | BLOCKED | No ffmpeg/ffprobe executables. |
| B19 | Human screen-reader and full assistive-technology audit | BLOCKED | No assistive-technology session performed. |

## Defects fixed and retested

- Generated newline escaping broke notification formatter/worker syntax. Corrected and verified by format tests and TypeScript syntax tests. The first unit run failed before this fix; final runs pass.
- Permission-pending mode change could activate the microphone after the user returned to text. Added cancellation generation invalidation and a regression test; PASSED.
- Wrapped bilingual form labels made side-by-side inputs uneven. Aligned grid items at their lower edge and regenerated screenshots; responsive checks PASSED.
- Browser-provided voice duration alone was not trustworthy. Added mandatory authenticated server-side inspection; voice submission fails closed until configured. Live inspector test remains BLOCKED.

No known failing case remains in the executed scope. Release blockers above are unresolved. No claim of production readiness or live notification delivery is made.
