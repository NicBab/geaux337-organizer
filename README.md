# Geaux337 Organizer

Independent Next.js App Router project using the existing Novaris frontend standard and the consumer app's approved brand palette. This is an organizer workspace with Clerk and server-enforced organizer activation. Events are persisted through the authenticated server API; payments remain deferred.

## Start locally

Use Node.js 22 or 24 and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3002.

## Authentication setup

Copy `.env.example` to `.env.local` only when missing. Use the same Clerk instance and origins as the consumer and admin apps. With Clerk disabled, signed out, or without active organizer authorization, the workspace is inaccessible. Production cross-origin Clerk session behavior must be verified with actual deployment domains.

## UI modules

- Dashboard: publication status, upcoming listings, live engagement metrics and shortcuts.
- Events: searchable/sortable table, draft creation, editing, publication, cancellation and retained draft history.
- Calendar: monthly calendar and day-specific event list using America/Chicago.
- Analytics: live event views, saves, and ticket-link clicks by event; clicks are not sales.
- Team and Settings: UI foundation for organization roles, contact profile, account security and future Stripe Connect payouts.
- Login/register: Clerk verifies the existing consumer identity. Register routes to the consumer organizer application; only activated organizers may access the workspace.

### Ticketing at launch

The event editor has three modes: no ticket required, external ticket link, and future native Geaux337 ticketing. External URLs must be HTTPS. Native ticketing supports preview price and capacity configuration, but native events cannot advance to review; Stripe Connect and inventory handling are deferred.

## Events — live in Batch 18B

The organizer event catalog loads active owner memberships and events from PostgreSQL through the existing Clerk session. If more than one owner organization is available, select the organization for a new event; an existing listing cannot change its organization. Approved owners publish directly and can edit draft/published listings or cancel eligible events. Canceled drafts remain in history. Rejected, unpublished, passed and archived listings are read-only. The server verifies all permissions and versions.

External ticket and business website links and cover images accept public HTTPS URLs. Local file uploads, native purchases, and paid promotion activation are deferred. No sample event fallback is used. Team invitations remain live; other unfinished features may retain their clearly marked development-only fixtures.

## Quality gates

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build
```

Use npm run dev:clean to remove the Next.js cache.

See AGENTS.md for the unmodified Novaris standard. See UI-BATCH-01.md for the full manifest and verification.

## Event analytics — Batch 21

Dashboard, analytics, event table and event details display actual all-time public engagement counts from the same management API. Only events owned by currently accessible owner organizations are included; staff responses do not expose management metrics. Archived and moderated events retain historical totals. Event saves count successful save actions, not distinct users; external ticket clicks are not sales. Refresh the dashboard or analytics page to fetch current totals.

## Promotion requests — Batch 22

Choose a free standard listing or one of the existing priority plans in the event editor and save/publish. Choosing a non-standard plan is a request only; no charge or activation occurs. The event table and editor show the latest authorized complimentary grant status/window, if granted by the platform administrator. Refresh the catalog to see administrator decisions. Checkout and paid activation remain disabled until Stripe integration.

## Location services — Batch 23

Set `NEXT_PUBLIC_GEOAPIFY_API_KEY` in the existing private .env.local with the browser map key. Choose the city, type the street address and select a matching result. The optional map pin can be adjusted by tapping the map or removed. Editing the address or city clears any prior coordinates. An unlocated event may still be saved or published, but will be absent from the consumer map. Address search uses the authenticated server endpoint; the browser key is used only for map tiles. Install updated lockfile with npm ci. No database migration.

## Event covers — Batch 23A

The event form accepts an uploaded single-frame JPEG, PNG or WebP (up to 10 MiB) or an external HTTPS image URL. Uploads are authenticated against the event API; the server optimizes them and returns a private thumbnail preview. Save and publish are disabled during upload. Selecting another organization clears an uploaded image in the organizer form. Existing managed images can be previewed on reopened events; replacing/removing a cover or entering a URL changes the selection when the event is saved. No storage credentials belong in this repository. Apply the server migration and R2 configuration first.
