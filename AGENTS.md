# Novaris Technologies — Frontend Engineering Instructions

Status: Interim mandatory standard. Applies to all Novaris Next.js frontend repositories (client, admin, employee, customer, organizer, marketing). Do not invent architecture to fill gaps in this document. Obtain explicit owner approval for deviations or unresolved conventions.

## 1. Authority and scope

- Read this file, applicable nested instructions, repository documentation, package.json, tsconfig.json, ESLint configuration and affected source before editing. Inspect the current repository, not remembered or stale copies.
- Existing code is implementation evidence, not automatic permission to repeat architectural drift. Approved Novaris standards take precedence over incidental patterns. Escalate contradictions before implementing affected changes.
- Approved Base44 exports and screenshots govern visual and functional behavior, not production architecture. Preserve approved styling, layout, responsive behavior, themes, controls, accessibility and functionality. Do not redesign during migration or refactoring.
- Use the installed Next.js version, App Router, strict TypeScript and TSX. No legacy Base44 JSX, SDK, runtime, or generated prototype dependencies. Do not weaken TypeScript, lint, security or architecture checks to make a batch pass.

## 2. Canonical placement

Use existing approved directories; create only those needed. This is a placement reference, not a requirement to scaffold empty directories.

```text
src/
  app/                         # Next.js routes, layouts, page composition
  components/
    ui/                        # domain-independent UI primitives
    layout/                    # shells, navigation, shared layout composition
  config/                      # application configuration
  features/
    <domain>/
      components/              # domain-owned UI
      hooks/                   # domain-owned React hooks
      api/                     # existing approved non-RTK API operations only
      <domain>.types.ts        # domain contracts
  lib/                         # shared non-UI infrastructure and utilities
  store/                       # where Redux is already approved
    api/                       # base API and domain RTK Query endpoints
    slices/                    # client-state slices
    hooks.ts                   # typed Redux hooks
    store.ts                   # store configuration
public/                        # public static assets
```

- `app/` owns routing and composition, not reusable business implementations. Keep pages and route layouts focused. Preserve framework-required file names and route group conventions.
- `components/ui/` contains reusable presentation primitives only; no business API calls, domain-specific workflow or feature imports. `components/layout/` owns shells, topbars, sidebars and navigation composition; do not place these in UI primitives.
- Features represent cohesive business capabilities (e.g. employees, customers, projects, work-orders, timesheets, daily-labor-reports, safety, notifications). A portal is an access surface, not a catch-all domain. Do not create or expand catch-all `employee-portal`, `customer-portal`, `common`, `misc`, or arbitrary `revisions` structures. Existing portal-specific access/authentication integrations may remain where approved; do not relocate them blindly.
- Place revision workflows with the entity being revised; notification presentation belongs to notifications. A mixed-domain screen belongs in route or approved layout composition and consumes domain-owned components. Determine ownership by behavior, not screen title.
- Shared pure utilities belong in `src/lib/`. Keep domain-only logic with its owning domain, in the existing approved role-specific file or hook. Do not create new feature-level `utils/`, `helpers/`, `shared/`, `preview/`, or generic nested folders. If a standalone domain helper, schema, constant or fixture has no approved placement, request a placement decision rather than dumping it into `lib/` or inventing a folder. Do not move existing helpers merely to satisfy naming.
- Application configuration belongs in `config/`; domain constants remain with their owner using an established convention. Do not put business rules in configuration or scatter duplicate constants.
- Development fixtures must be isolated from production imports and bundles. Use existing approved test/development fixture locations. If none exists, request approval before creating one. No fake production data, simulated API success, or silent fallback to preview data.
- Marketing/admin repositories use only applicable layers. Do not introduce Redux, providers, directories or dependencies simply to mirror another repository.

## 3. Naming and modularity

- New domain folders use kebab-case and established domain vocabulary. React component files and exported components use PascalCase; hooks use `useSomething.ts`; domain type files use `<domain>.types.ts`. Follow existing approved role-specific naming for API files (e.g. `timesheetsApi.ts` for RTK Query). Framework files retain required names.
- For new shared non-component utility files use the established local convention; where absent, use descriptive kebab-case as an interim default. Do not perform unrelated mass renames. Avoid vague names such as `helpers.ts`, `common.ts`, `data.ts` and `utils.ts` for new mixed-responsibility files.
- One cohesive responsibility per module/component. Extract independently meaningful responsibilities when a file combines unrelated UI, state, data fetching, validation or business workflows. Do not split files solely to meet a line count; no universal numerical limit is currently approved.
- Reuse existing primitives, dialogs, tables, forms, pagination, filters, topbars and layouts. No duplicated controls, unnecessary wrappers, barrel files, abstraction layers, or speculative reusable components. Preserve existing approved entry points.
- Use explicit types; avoid `any`, unsafe assertions, ignored diagnostics and duplicated API contracts. Do not suppress errors instead of fixing their causes.

## 4. Dependencies, state and API

- Routes/layout composition may consume features and shared UI. Features may consume approved shared UI, infrastructure, configuration and state/API interfaces. Shared UI and generic utilities must not import features or routes. Features must not import `app/`. No circular dependencies, including alias-based cycles.
- Cross-domain access must use an existing approved integration boundary; do not import another domain's private implementation or duplicate its business logic. If none exists, resolve ownership before implementation. Type-only imports do not excuse invalid ownership.
- Use existing path aliases and module resolution; avoid introducing alternate import conventions.
- Where Redux/RTK Query is established, use the existing store, typed hooks, base API, endpoint injection and cache invalidation patterns. Do not create parallel API clients or duplicate server state in Redux slices/local state. Use local state for local UI behavior. Keep API transport infrastructure domain-independent; do not import feature components into store/API code.
- Existing approved non-RTK auth/API integrations and admin/marketing clients may remain. Do not migrate state or transport architecture without approval. No direct ad hoc fetch calls in UI when an approved API integration exists.
- Preserve existing providers and their ordering. Do not create competing session, organization, location or theme providers. Keep Next.js server/client boundaries explicit; use `use client` only where required. Never expose server secrets to browser code.
- Reuse domain behavior across standalone and embedded portals. Compose the same domain capabilities within the appropriate access surface. Within a repository, share implementations rather than copy them. Across repositories, preserve approved contracts and parity; do not invent a shared package or introduce cross-repository filesystem imports without approval.

## 5. Security and functional integrity

- Preserve existing authentication, universal login where implemented, OAuth, MFA, cookie/session behavior, role routing, platform-admin separation, tenant and location context. Never bypass guards or weaken security to make UI work.
- UI visibility is not authorization. The server remains authoritative. Never treat client-supplied organization/location IDs, roles or cached permissions as proof of access.
- Use approved credentialed API transport and existing CSRF protections. Do not move session secrets/tokens into localStorage or expose them in logs, URLs or public environment variables.
- Preserve loading, error, empty and permission-denied states. Invalidate or reset scoped cached data on identity, organization or location changes as required by existing architecture. Do not leak another tenant's data through stale UI state.
- Preserve existing environment variable names, ports, API base URLs and deployment contracts unless the task explicitly authorizes changes.

## 6. Mandatory development protocol

1. Inspect current source and Git status where available. Identify affected domains, existing reusable implementations, dependencies and security implications. Preserve unrelated user changes.
2. Before coding, establish a file manifest: exact repository-relative path, create/modify/delete/move, responsibility and owner. Routine compliant changes need no separate approval; unresolved placement, new architecture or deviations do.
3. Implement the smallest complete solution within approved boundaries. Do not perform unrelated refactors, redesigns, dependency upgrades or feature additions. Do not continue expanding known noncompliant structures; resolve the affected boundary first.
4. Review the resulting diff, imports, domain ownership, naming, modularity, duplicate logic and approved visual behavior. Run architecture validation if available; otherwise perform and disclose manual review. Never alter rules to pass a feature batch.
5. Prettier-format every changed source file using the repository configuration. Run applicable lint, type checking, production build and affected-module regression tests. Use actual scripts from package.json; if no typecheck script exists, use the installed TypeScript compiler with `--noEmit` where appropriate. Run browser acceptance for affected UI/auth/routing behavior when available.
6. Run full regression after significant combined batches, major security/cross-cutting changes and release validation, not every minor correction. Do not skip required checks because a build passes.
7. Report exact commands and actual results (PASS, FAIL, NOT RUN, NOT AVAILABLE), blockers and remaining risks. Never claim browser, build, test or architecture verification that was not executed. A passing architecture checker does not prove semantic compliance.

## 7. Delivery and change control

- For 1–3 affected files, provide complete copyable replacement files when delivering through chat. For larger batches, provide repository-relative ZIPs containing only intended changes. For moves/deletions, include a Git patch or explicit removal instructions. Direct repository edits follow the same manifest and verification requirements.
- Latest supplied source archives are the baseline for archive-based work; never patch an obsolete copy. Do not include secrets, `.env`, node_modules, build outputs or unrelated files in delivery archives.
- All delivered source must be Prettier-formatted; disclose if formatting could not be executed. Do not require the owner to clean up generated formatting.
- Do not commit, push, deploy, discard user changes or modify engineering rules without authorization. Do not create architecture exceptions or disable checks to unblock delivery.
- Stop the affected work and request explicit approval when an architectural decision cannot be resolved from approved standards. Do not turn routine implementation into a broad architecture redesign.

<!-- BEGIN:nextjs-agent-rules -->
## Installed Next.js documentation

For versions providing bundled documentation, read the relevant guide in `node_modules/next/dist/docs/` before writing framework-specific code. Follow the installed version's APIs and deprecation notices. Preserve any framework-generated agent instruction block; if this block is regenerated by Next.js, retain the generated content alongside the Novaris instructions.
<!-- END:nextjs-agent-rules -->
