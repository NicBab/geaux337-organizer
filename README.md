# Geaux337 Organizer — Authentication Batch 02

Independent Next.js App Router project using the existing Novaris frontend standard and the consumer app's approved brand palette. This is an organizer workspace with Clerk and server-enforced organizer activation. Event persistence and payments remain deferred.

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

- Dashboard: publication status, upcoming listings, illustrative engagement metrics and shortcuts.
- Events: searchable/sortable table, draft creation, editing, review-state preview, cancellation and draft removal.
- Calendar: monthly calendar and day-specific event list using America/Chicago.
- Analytics: sample event views, saves, and ticket-link clicks by event; clicks are not sales.
- Team and Settings: UI foundation for organization roles, contact profile, account security and future Stripe Connect payouts.
- Login/register: Clerk verifies the existing consumer identity. Register routes to the consumer organizer application; only activated organizers may access the workspace.

### Ticketing at launch

The event editor has three modes: no ticket required, external ticket link, and future native Geaux337 ticketing. External URLs must be HTTPS. Native ticketing supports preview price and capacity configuration, but native events cannot advance to review; Stripe Connect and inventory handling are deferred.

## Preview behavior

The development catalog uses the approved development-only fixture structure. Sample events and metrics are fictional. Local edits last only for the current client-side navigation session and reset on a full reload. No real events are published, no invitations are sent, no account is authenticated, and no payments are processed. In production, the catalog is unavailable until the backend is integrated, and mutation controls are disabled. Images in dev/fixtures/images are the same sample images used in the approved client preview (Unsplash source IDs are listed in the client README). File selection is a local preview; it does not upload to storage.

## Quality gates

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build
```

Use npm run dev:clean to remove the Next.js cache.

See AGENTS.md for the unmodified Novaris standard. See UI-BATCH-01.md for the full manifest and verification.
