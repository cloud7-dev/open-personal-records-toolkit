# Feature Review

This document captures what could be added beyond the first implementation, and which items should stay out until the core local-first ledger feels reliable.

## Strong Next Features

1. **PWA install mode**
   - Add a manifest, service worker, offline cache, and phone-friendly capture flow.
   - This fits the product because homeowners often capture repair photos on mobile and clean up records later on desktop.

2. **QR labels for assets and rooms**
   - Generate printable QR labels for HVAC, water heater, appliances, breaker panel, and storage areas.
   - Scanning a QR code should open the linked asset timeline.

3. **Recurring maintenance reminders**
   - Add local recurring tasks for filters, smoke detector batteries, gutter cleaning, annual HVAC inspection, and warranty deadlines.
   - Keep reminders local first; do not require a cloud scheduler.

4. **Structured imports**
   - CSV import for appliances, contractor lists, and maintenance logs.
   - HomeBox/Paperless-ngx import helpers could become a strong open-source wedge.

5. **Attachment storage upgrade**
   - The browser-only MVP can store small files as data URLs, but a production version should support OPFS or a desktop wrapper for durable local file storage.

6. **Report templates**
   - Add templates for insurance claim, home sale, rental turnover, warranty claim, and contractor visit.
   - The PDF/report surface is the star-worthy differentiator.

7. **Optional local OCR or AI extraction**
   - Extract model numbers, serial numbers, and dates from receipts or warranty images.
   - This must remain optional and privacy-respecting, with clear disclosure if any network model is used.

8. **Paperless-ngx and Home Assistant links**
   - Paperless-ngx for document references.
   - Home Assistant for equipment/device context.
   - Position this as integration, not replacement.

## Features to Delay

- User accounts.
- Cloud sync.
- Payments.
- Multi-user collaboration.
- Full AI appliance identification as a default feature.
- Native mobile app before the PWA workflow is proven.

## Current Implementation Additions Beyond the Research MVP

- JSON backup export and import.
- Downloadable report HTML in addition to browser print/save PDF.
- Local file attachment preview using data URLs.
- Watch-list, missing-data, and expiring-warranty filters.
- Demo data with appliances, repairs, warranties, construction photo, receipts, and contractors.
