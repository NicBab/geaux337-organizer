# Organizer UI-01 — file manifest

All listed files are new within the independent organizer repository. The approved Novaris frontend instructions are copied unchanged from the delivered client. No existing client files are modified.

| File(s)                                                                                                                                                            | Domain / responsibility                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| AGENTS.md, README.md, UI-BATCH-01.md                                                                                                                               | Engineering policy, setup, delivery/verification                                       |
| package.json, package-lock.json, tsconfig.json, next.config.ts, postcss.config.mjs, eslint.config.mjs, .gitignore, .prettierignore                                 | Framework and tooling                                                                  |
| src/app/layout.tsx, globals.css, not-found.tsx                                                                                                                     | Next root, shared tokens, not found                                                    |
| src/app/(workspace)/layout.tsx                                                                                                                                     | Workspace, catalog composition                                                         |
| src/app/(workspace)/page.tsx, events/page.tsx, events/new/page.tsx, events/[eventId]/page.tsx                                                                      | Dashboard, event listing, create, detail/edit route composition                        |
| src/app/(workspace)/calendar/page.tsx, analytics/page.tsx                                                                                                          | Calendar and analytics routing                                                         |
| src/app/(workspace)/team/page.tsx, settings/page.tsx                                                                                                               | Organizer organization routing                                                         |
| src/app/login/page.tsx, register/page.tsx                                                                                                                          | Deferred Clerk entry routes                                                            |
| src/components/layout/AppProviders.tsx, WorkspaceShell.tsx, Sidebar.tsx, Topbar.tsx, PageHeading.tsx, ThemeMenu.tsx                                                | Shared workspace and appearance                                                        |
| src/components/ui/Button.tsx, Input.tsx, Textarea.tsx, Label.tsx, Select.tsx, MediaImage.tsx, DropdownMenu.tsx, Card.tsx                                           | Generic presentation primitives                                                        |
| src/lib/class-names.ts, dates.ts                                                                                                                                   | Shared pure utilities                                                                  |
| src/features/events/events.types.ts, event-categories.ts, api/event-catalog.ts                                                                                     | Event domain contract, categories and server-only development catalog boundary         |
| src/features/events/components/EventCatalogProvider.tsx, hooks/useEventCatalog.ts, hooks/useEventForm.ts                                                           | Event preview state and form behavior                                                  |
| src/features/events/components/DashboardPage.tsx, EventListPage.tsx, EventTable.tsx, EventStatusBadge.tsx, EventMetrics.tsx, EventCalendar.tsx, EventAnalytics.tsx | Organizer event discovery, management, and reporting                                   |
| src/features/events/components/EventEditor.tsx, EventDetailsFields.tsx, EventScheduleFields.tsx, EventImageField.tsx, TicketModeFields.tsx                         | Event editing and ticket choice; local preview operations only                         |
| src/features/organization/components/TeamPage.tsx, SettingsPage.tsx                                                                                                | Organization UI and deferred invitation/settings flows                                 |
| src/features/auth/components/AuthEntry.tsx, GoogleIcon.tsx                                                                                                         | Clerk-ready entry screens                                                              |
| dev/fixtures/events.json, dev/fixtures/images/preview-acoustic.jpg, preview-art.jpg, preview-market.jpg, preview-family.jpg, preview-nightlife.jpg                 | Isolated development-only fixtures following the previously approved client convention |

All writes are local development preview state only. No server API, authenticated session, live publishing, user invitation, payment, ticket issuance, or Stripe action is simulated.

## Verification

- PASS — `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build` (11 generated static pages; dynamic event details route).
- PASS — target browser smoke test (Chromium): desktop dashboard, event list search and filter, required-field and external URL validation, local review transition, native capacity/price draft and review gating, calendar navigation, analytics selector, deferred team/settings operations, appearance switch, 390px mobile navigation and no document-level horizontal overflow. Zero uncaught browser errors in tested flow.
- PASS — production smoke test: dashboard, events, new event, calendar, analytics, team, settings, login and register respond; backend-unavailable state shown; sample event records and fixture file traces absent.
- PASS — targeted import boundary and dependency cycle review of 51 TS/TSX source files; no Base44 imports or cross-domain violations found. AGENTS.md identical to approved client copy. No dedicated architecture checker available in this new repo.
- NOT RUN — end-to-end server, Clerk, Stripe or real publishing tests; integrations deliberately deferred. Browser smoke checks are targeted, not an exhaustive accessibility or cross-browser audit.

Organizer design is a new desktop-first workspace using the approved Geaux337 design language, with responsive navigation and scrollable data tables on smaller screens. It is not a pixel-match to an approved organizer-specific prototype.
