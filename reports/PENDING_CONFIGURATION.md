# Client demo publication pending

Owner has approved public publication of the temporary destination number and original artwork. The temporary number is now configured for manual click-to-chat demo use. Automatic API delivery is not configured or claimed. Database remains unconfigured, with a clear demo-only notice. Voice download/manual sharing is implemented and tested.

Immediate blockers: attach the unchanged original image and complete GitHub CLI device sign-in. GitHub CLI is installed; no authenticated account, remote repository or public Pages URL has been established. After authorization, reuse the existing publication approval to finish repository/Pages deployment and live verification.

The production integration checklist below remains applicable; its earlier statement that the temporary demo contact was absent is superseded above.

---

# Pending owner configuration

The project is a working local review build, not a live production service.

1. **Original Ganesha artwork**: not supplied. Provide the exact first artwork file. The reserved hero space intentionally has no substitute.
2. **Supabase project**: project URL, backend service-role secret, database migration, private bucket, function deployment and ALLOWED_ORIGIN. Add the public submit URL to js/config.js.
3. **Voice inspection/conversion hosting**: Node/FFmpeg service, private HTTPS endpoint and secret. Needed for trustworthy duration validation and real WhatsApp-compatible conversion. Native ffmpeg/ffprobe were unavailable here.
4. **WhatsApp owner destination**: set OWNER_WHATSAPP_NUMBER privately. Optional manual fallback also needs the approved public contact number in js/config.js.
5. **Meta setup**: business account, sender phone number ID, access token, supported Graph version, owner opt-in, approved matching template, language, app secret, webhook verification token and subscribed status webhooks. Check applicable charges and approval requirements.
6. **Schedules**: securely authenticated worker and retention invocations. No external scheduler is configured.
7. **Retention decision**: confirm RETENTION_DAYS, deletion procedure, access controls and backup policy.
8. **GitHub**: create the repository, authenticate, push and activate Pages. Local Git exists; no remote or deployment exists.
9. **Release validation**: run live SQL/RLS/storage, concurrent duplicate, upload failure, rate-limit, notification retry/delivery and retention tests; real Android/iPhone/Safari/Windows microphone/browser checks; original-image checksum and visual review; keyboard/screen-reader/contrast review.

No secrets, personal destination numbers or real customer records are included. Account credentials are not needed for local UI review. Text and voice notifications remain unverified until configured and exercised against the real services.
