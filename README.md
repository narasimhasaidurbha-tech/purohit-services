# Purohit Services

Approved English/Telugu devotional website built with HTML, CSS and vanilla JavaScript. Current focus: client demonstration with manual WhatsApp drafts; backend source is preserved for later production setup.

## Local review

Run `npm start` in this project folder and open http://127.0.0.1:8080/ . No build step is needed. The local server was left running. Microphone access requires localhost or HTTPS and explicit permission.

## Client demo

The temporary destination is configured once as manualWhatsAppNumber in js/config.js. After form validation and consent, Submit opens an encoded WhatsApp draft. Customers must review it and press Send. When submitUrl is blank, enquiries are **not saved to a database**. Text and personal details stay in the form for editing.

Voice recordings can be started, stopped, played, deleted and recorded again. Download original audio preserves the original bytes and format. Open WhatsApp and attach it manually; click-to-chat cannot attach audio. Keep this page open until you download/share; recordings are not permanent browser storage.

## Original artwork

The owner-supplied original PNG is included unchanged at assets/images/ganesha-original.png. Source and deployed checksums match. The image is centered between the Telugu blessing and main heading, with its original aspect ratio and no crop or recolouring.

## Tests

```sh
npm ci
npx playwright install chromium
npm test
npm run test:browser
```

Start the HTTP server before browser tests. All test records are synthetic; browser microphone input is synthetic. Real WhatsApp navigation is intercepted, and no messages are sent by tests.

## Deployment

- Public demo: https://narasimhasaidurbha-tech.github.io/purohit-services/
- Repository: https://github.com/narasimhasaidurbha-tech/purohit-services

GitHub Pages is enabled with HTTPS and Actions deployment. Owner approved public publication of the temporary WhatsApp number and original artwork. Deployment and 12 public smoke checks passed. Run `node tests/public-smoke.mjs` to repeat public checks without sending messages. See reports/public-smoke-results.json and reports/DEVELOPMENT_REPORT.md.

Existing Supabase SQL, private Storage, Edge Functions, official Meta notification worker and optional FFmpeg service remain available for production setup. Never put backend credentials in js/config.js; only its submitUrl is public. See reports/PENDING_CONFIGURATION.md.
