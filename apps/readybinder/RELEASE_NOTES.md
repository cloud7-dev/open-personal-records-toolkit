# ReadyBinder v1.2.0 Release Notes

ReadyBinder v1.2.0 improves first-run setup and readiness follow-through without changing schema v3 or the local-first vault model.

## Highlights

- Adds guided setup quick actions for the five core emergency binder categories.
- Adds readiness actions for missing categories, stale or expired records, overdue review reminders, and duplicate attachment groups.
- Adds filter reset support for empty record search/filter results.
- Adds a `Next backup action` line to the backup check panel.
- Adds readiness action summaries to the recovery worksheet without exposing trusted or secret field details.
- Bumps package version to `1.2.0` and service worker cache to `family-emergency-binder-v12`.

## Security Status

ReadyBinder v1.2.0 is not externally security audited. It uses browser WebCrypto with PBKDF2-SHA256 and AES-GCM, keeps data local by default, and stores small attachments inside the encrypted vault file. Do not store raw passwords, seed phrases, private keys, or catastrophic secrets.

## Demo Scenario

1. Create an empty vault and use guided setup to choose a first category.
2. Load demo data and review readiness actions for missing, expired, duplicate, and reminder states.
3. Add and edit a structured record with a small attachment.
4. Preview and download the attachment while unlocked.
5. Reset empty search/filter results.
6. Save/download and verify an encrypted backup.
7. Export the redacted emergency packet and recovery worksheet.
