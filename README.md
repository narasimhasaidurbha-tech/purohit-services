# Purohit Services

Approved English/Telugu devotional website built with HTML, CSS and vanilla JavaScript. Current focus: client demonstration with manual WhatsApp drafts; backend source is preserved for later production setup.

## Local review

Run `npm start` in this project folder and open http://127.0.0.1:8080/ . No build step is needed. The local server was left running. Microphone access requires localhost or HTTPS and explicit permission.

## Client demo

The temporary destination is configured once as manualWhatsAppNumber in js/config.js. After form validation and consent, Submit opens an encoded WhatsApp draft. Customers must review it and press Send. When submitUrl is blank, enquiries are **not saved to a database**. Text and personal details stay in the form for editing.

Voice recordings can be started, stopped, played, deleted and recorded again. Download original audio preserves the original bytes and format. Open WhatsApp and attach it manually; click-to-chat cannot attach audio. Keep this page open until you download/share; recordings are not permanent browser storage.

## Original artwork

The expected original image is missing. Supply it unchanged under assets/images/. Preserve its actual file format and update only the relative src if different. No replacement has been used. See reports/CLIENT_DEMO_CORRECTIONS.md for the 404 diagnosis.

## Tests

```sh
npm ci
npx playwright install chromium
npm test
npm run test:browser
```

Start the HTTP server before browser tests. All test records are synthetic; browser microphone input is synthetic. Real WhatsApp navigation is intercepted, and no messages are sent by tests.

## Deployment

Owner approved public demo publication including the temporary number and original artwork. GitHub CLI is installed but requires owner sign-in; no repository/public Pages URL exists yet. The Pages workflow and deployment guide are ready. See reports/DEPLOYMENT_GUIDE.md. No paid frontend hosting is needed.

Existing Supabase SQL, private Storage, Edge Functions, official Meta notification worker and optional FFmpeg service remain available. Never put backend credentials in js/config.js; only its submitUrl is public. See reports/PENDING_CONFIGURATION.md for production setup.
