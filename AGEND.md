# AGEND.md — working notes and to-do list

Purpose: working notes for this project — decisions, session history, current state and open tasks. This is **not** agent configuration; the scaffold instructions live in `AGENTS.md`, and the pattern guide carried over from the previous project lives in `previewsfile.md`.

## Project snapshot

- **Name:** AAUJAR BY AJITA — premium Nepali fashion design academy site.
- **Stack:** Vite 8 + React 19 + react-router 8 + Tailwind CSS v4, TypeScript 5.9, oxfmt formatter.
- **Shape:** pnpm workspace with two app folders under the parent `aaujar (Community)`: `FrontEnd/` (Vite SPA, 16 pages, organized into `app/`, `client/`, `admin/`, `shared/`, API-backed admin with localStorage cache, Unsplash imagery) and `BackEnd/` (Node/Express + MongoDB Atlas API). Root `package.json` forwards scripts so Figma Make still works.
- **Path note:** session items 1–37 use pre-reorg paths; item 38 onward uses `FrontEnd/src/app/`, `client/`, `admin/` and `shared/`.
- **Design:** ivory/champagne/brown/charcoal/burgundy palette, Playfair Display + DM Sans + Dancing Script, editorial asymmetric layouts, dark customer/admin theme variants.
- **Location:** Pokhara, Nepal is the canonical location. The original briefs said Kathmandu, but the site consistently says Pokhara; decision made to keep Pokhara.

## Session history (22 Nov 2026)

1. Read the project: `src/App.tsx`, `src/routes.tsx`, `src/index.css`, `src/data.ts`, page/component/data modules, and both original design briefs.
2. Audited every file for references. Unused files found: `CLAUDE.md`, `src/imports/431185270_*.jpg`, and two design briefs in `src/imports/pasted_text/`.
3. Deleted those four files at the user's request; kept `previewsfile.md`. The now-empty `src/imports/` directory was removed later.
4. Clarified that `previewsfile.md` is a handoff from a **different** project (Crystal Digital) and should be used as a pattern guide, not a description of this repo. Rewrote it to map each guide section to the current state and the target for this project.
5. Installed dependencies with `npx pnpm@10.34.3 install` (pnpm is not on PATH; version pinned in `.mise.toml`). Lockfile `pnpm-lock.yaml` was already up to date.
6. First `npm run build` failed with `vite: command not found` because dependencies were missing.
7. After install, `pnpm run build` passed but `npx tsc --noEmit` found four `TS17001` duplicate-attribute errors.
8. Fixed the duplicate JSX props by merging them:
   - `src/pages/About.tsx:162` — two `className` → `img-zoom hidden lg:block`
   - `src/pages/Home.tsx:138` — two `className` → `reveal grid-courses`
   - `src/pages/Shop.tsx:251` — two `style` → merged into one
   - `src/pages/StudentWork.tsx:78` — two `style` → merged into one, keeping the padding transition
9. Re-verified: build passes (126 modules, `dist/` generated) and `tsc --noEmit` passes cleanly. Updated `previewsfile.md` status accordingly.
10. Discussed the two-app split. Confirmed we want `FrontEnd/` + `BackEnd/`, but Figma Make hard-codes `/src` and root `index.html`, so a full move now would break the preview. Decision: keep the site at the root for now, create `BackEnd/` now, move the site into `FrontEnd/` when we leave Figma Make.
11. Created `BackEnd/` with its own `package.json`, `pnpm-lock.yaml`, `.env.example`, `.gitignore`, `index.js`, `src/utils/db.js`, `src/public/route.js` and `src/admin/route.js`. Installed its dependencies (Express 5, Mongoose 9, JWT, bcryptjs, multer, Cloudinary, nodemailer, cors, dotenv, nodemon). All backend JS files pass `node --check`.
12. Removed the empty `src/imports/` directory.
13. Built the products slice: `BackEnd/src/admin/products/{model,controller,route}.js` with CRUD, validation, search/pagination and the standard response envelope. Mounted admin CRUD at `/admin/products` and public read at `/api/products`. Syntax checks pass; runtime testing needs MongoDB and a `.env`.
14. Reorganized `BackEnd/` strictly by responsibility: `src/public/controller.js` holds public read handlers, `src/middleware/errorHandler.js` formats failures, `src/utils/{ids,search}.js` hold shared helpers, and each admin feature keeps its own `model/controller/route` folder.
15. Added the categories feature (`src/admin/categories/{model,controller,route}.js`) with PRODUCT/GALLERY types, CRUD at `/admin/categories` and a public name list at `/api/categories?type=PRODUCT|GALLERY`. All backend modules load cleanly in Node.
16. User confirmed the final layout: two child folders, `FrontEnd/` and `BackEnd/`, under the parent `aaujar (Community)`. Moved `src/`, `index.html`, `vite.config.ts`, `tsconfig.json`, `package.json` and `node_modules/` into `FrontEnd/`. Root now has a thin workspace `package.json`, `pnpm-workspace.yaml` and a root lockfile covering both apps. Updated `FrontEnd/vite.config.ts` (`site.json` import path, `outDir: '../dist'`, `emptyOutDir`, `import.meta.dirname`, JSON import attributes) and verified build, typecheck and a dev-server smoke test (HTTP 200 on port 8444). Updated `AGENTS.md` paths.
17. User created a MongoDB Atlas project and cluster, then supplied a connection URI. Saved it to `BackEnd/.env` with database `Aaujar`, started the API on port 3001 and smoke-tested it against the real database: health/products/categories reads passed, a product was created and deleted, and settings were seeded from the frontend defaults. Test records were cleaned up.
18. Added a shared `src/admin/crud.js` factory and three more feature folders: gallery, student works and settings. Public reads are `/api/gallery`, `/api/student-works`, `/api/student-works/:slug` and `/api/settings`; admin routes are `/admin/gallery`, `/admin/student-works` and `/admin/settings`. Restarted the API and verified all endpoints; fixed the helper's import path and replaced deprecated `new: true` with `returnDocument: "after"`.
19. Added staff, product inquiries, general inquiries and subscribers features with public POSTs (`/api/inquiries/product`, `/api/inquiries/general`, `/api/subscribers`) and admin CRUD at `/admin/staff`, `/admin/product-inquiries`, `/admin/general-inquiries`, `/admin/subscribers`. Verified create/read/delete flows and cleaned up test records.
20. Implemented JWT auth: `AdminUser` model, bcrypt hashing, `/api/auth/login`, `/api/auth/register` (guarded by `ADMIN_REGISTER_SECRET`), `/api/auth/me`, a `protect` middleware on all `/admin` routes, and a `seed:admin` script. Generated secrets and admin credentials into `BackEnd/.env` without printing them. Verified 401 without token, successful login, and 200 with token.
21. Wired the frontend to the API: `src/api.ts` fetch helpers, `src/sync.ts` hydration on app start, cache-backed data modules with create/update/delete sync, async form submissions, string IDs matching MongoDB `_id`, and API-based admin login via `setToken`. Removed hardcoded demo credentials. `tsc --noEmit`, `pnpm build`, backend module loading and HTTP 200 checks all pass.
22. Merged staff and auth into one identity source: `AdminUser` now holds login plus profile fields (`phone`, `jobTitle`, `avatar`, `role`, `status`, `mustChangePassword`). `/admin/staff` is backed by AdminUser; creating staff generates a temporary password shown once in the admin modal. Added `migrate:staff` for any legacy `staffs` collection records and deleted the old Staff feature folder. Verified staff create/login/delete, last-admin deletion protection, typecheck and build.
23. Dropped the empty legacy `staffs` collection. Removed `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` from `BackEnd/.env` after seeding; login, `/api/auth/me` and `/admin/staff` still work from the database hash. `MONGO_DB_URI`, `ACCESS_TOKEN_SECRET` and `ADMIN_REGISTER_SECRET` remain.
24. Added `PATCH /api/auth/password` (`changePassword` in `BackEnd/src/admin/auth/controller.js`, protected route in `auth/route.js`) and a change-password form in the admin settings view. Verified with a temporary staff account: wrong current password rejected, new password works, old password stops working, account cleaned up. Typecheck and build pass.
25. Added central 401 handling in `FrontEnd/src/api.ts`: any 401 from `/admin/` clears the saved token and redirects to `/admin/login`. Login errors and public API calls are unaffected.
26. Added login rate limiting with `express-rate-limit` in `BackEnd/src/middleware/rateLimit.js` (10 failed attempts / 15 min / IP+email, successful logins don't count). Applied to `POST /api/auth/login`. Verified limiter returns 429 after 10 failures and normal login still works.
27. Replaced generic Figma site metadata with AAUJAR title/description, real favicon and skip link. Production builds allow indexing; `--mode development` preview builds keep `noindex, nofollow` and a disallow-all `robots.txt`.
28. Replaced the fake localStorage-only forgot-password page with a real reset flow: `POST /api/auth/forgot-password` stores a SHA-256-hashed, 30-minute token and sends a link via Nodemailer when SMTP is configured; `POST /api/auth/reset-password` validates the token and sets a new bcrypt hash. Added `FrontEnd/src/pages/AdminResetPassword.tsx` and route. Verified reset, single-use token, new/old password login and cleanup with a temporary staff account. Email delivery itself still needs SMTP credentials.
29. Recreated the admin account with a fresh generated password: old record deleted, profile copied, new bcrypt hash stored. Credentials are in gitignored `BackEnd/.local-admin-credentials.txt`; login verified as Admin.
30. Added Cloudinary upload plumbing: `BackEnd/src/utils/cloudinary.js`, `BackEnd/src/middleware/upload.js`, protected `POST /admin/uploads/image`, and `FrontEnd/src/api.ts` `uploadImage()`. Admin image pickers now try the upload endpoint and fall back to data URLs when Cloudinary is not configured. Verified 401 without token, 503 without credentials and 400 for non-images.
31. Filled Cloudinary credentials in `BackEnd/.env` and fixed ESM env load order with `BackEnd/src/utils/env.js` imported first in `index.js`. Live upload now returns 200 with an HTTPS CDN URL and `publicId`; the test asset was deleted after verification.
32. Added `FrontEnd/src/components/SmartImage.tsx` with an inline AAUJAR SVG fallback and used it for all API-managed images (products, gallery, student work, logo, avatars) in admin and public pages. Typecheck/build/frontend health pass.
33. Lazy-loaded every route page with `React.lazy`, added `FrontEnd/src/components/PageLoader.tsx` and a single `Suspense` boundary around `Outlet` in `Root.tsx`. Build now emits per-page chunks; the main bundle dropped to `257.74 kB` and the 500 kB warning is gone.
34. Added SMTP placeholders to `BackEnd/.env` and `pnpm test:email` (`BackEnd/scripts/test-email.js`) which verifies the SMTP connection and sends a test email to `OWNER_EMAIL`.
35. User supplied Gmail SMTP credentials; `pnpm test:email` returned "SMTP verified. Test email sent." API restarted and `/api/auth/forgot-password` for the admin returned success with a stored 30-minute reset token.
36. The originally planned domain had no MX/A DNS records, so mail to its admin address bounced. Changed the admin login email to `anmolankit00@gmail.com`, updated the local credentials file, cleared the stale reset token, and triggered a new forgot-password request that delivered to Gmail. Login placeholders changed to generic `admin@example.com`.
37. User completed the real end-to-end password reset: received the Gmail reset link, set a new password, and signed in successfully at `/admin-login`. Password reset is fully functional.
38. Reorganized `FrontEnd/src` into `app/`, `client/{pages,components}`, `admin/{pages,components}`, `shared/{components,data,utils}`, `layouts/` and `assets/`. Rewrote all relative TS/TSX imports to `@/` aliases using the existing `@` → `src` config. Typecheck, build and frontend/admin/API health checks pass.
39. Do not run `pnpm format` as currently configured: bare `oxfmt` scans `node_modules` and its TS/TSX output broke type literals and JSX assertions; the affected source lines were restored manually. Use `npx --yes pnpm@10.34.3 -C FrontEnd exec tsc --noEmit` and `npx --yes pnpm@10.34.3 run build` until the formatter is scoped/configured safely.
40. Frontend-only refactor: added `shared/context/SiteDataContext.tsx` (site content, categories, `refreshSiteData`) and `admin/context/AdminContext.tsx` (all admin operational state, derived values, handlers and effects). Split the 3,629-line `admin/pages/Admin.tsx` into a thin shell plus `admin/components/AdminSidebar.tsx`, `AdminHeader.tsx`, `admin/views/*View.tsx` (8 views) and `admin/components/modals/*Modal.tsx` (5 modals). Providers are keyed by the existing `syncFromApi()` version in `app/App.tsx` so post-sync remount behavior is preserved. `Nav`, `Footer`, `Gallery`, `Shop`, `StudentWork`, `ProjectDetail` and `Contact` now read site content through `useSiteData()` instead of importing storage modules directly; API action imports (inquiry/subscriber submissions) remain. Behavior, labels, classNames and API calls preserved; typecheck/build/health checks pass.
41. UX/a11y pass: added `shared/hooks/useAsyncAction.ts`, `shared/hooks/useModalA11y.ts`, `shared/components/InlineStatus.tsx` and `shared/components/FieldError.tsx`. Submit/action buttons now show busy labels and are disabled; user-initiated storage syncs are awaited; all admin lists use `EmptyState`; dialogs have roles, focus trap/focus restore, `aria-labelledby`, aria-live status and field-level errors. Public newsletter/contact/admission/product-inquiry forms also have busy and inline success/error states. Typecheck/build/health checks pass. Honeypots were not added.
42. Per-route SEO: corrected `.figma/make/site.json` to describe AAUJAR BY AJITA as a premium Nepali fashion design academy in Pokhara and added a production `siteUrl` (now `https://aaujarbyajita.com.np`). `useRouteMeta()` in `Root.tsx` sets per-route title/description/Open Graph/canonical metadata, resolves course/student-work/journal detail pages from data or context, and noindexes `/admin*` without removing dev/preview noindex. Added `sitemap.xml`, `llms.txt` and a static CSP in `FrontEnd/index.html`; Figma slots and dev/preview behavior are preserved.
43. Added a frontend-only honeypot (`HoneypotField.tsx` plus `.honeypot-field` CSS) to the newsletter, contact, admission and product-quote forms. A filled hidden field short-circuits to the existing success state without calling the API; admin auth forms were untouched. Typecheck, build and all public HTTP smoke checks pass. `BackEnd/.local-admin-credentials.txt` is stale because the real admin password was changed through the reset flow, so the authenticated admin check used a temporary throwaway `AdminUser` that was deleted immediately afterward: login 200, `/admin/products` 200.
44. Added deployment configuration groundwork without committing or deploying. `FrontEnd/src/shared/utils/api.ts` now uses `VITE_API_BASE` with a localhost fallback; `FrontEnd/vite.config.ts` injects `__API_ORIGIN__` and `__SITE_URL__` into the HTML shell, so the CSP and canonical link follow the configured API/site URLs; `BackEnd/index.js` now restricts CORS to localhost, Figma domains and `CLIENT_URL`/`CORS_ORIGINS` instead of allowing every origin. `BackEnd/.env.example` documents `CLIENT_URL` and `CORS_ORIGINS`. Final deployment still needs a chosen host/domain plus `VITE_API_BASE` in the frontend environment. Verified on 23 Nov 2026: `tsc --noEmit`, `pnpm run build`, API endpoints (health/products/categories/gallery/student-works/settings), frontend routes, and built HTML placeholders/canonical all pass with the localhost fallback.
45. Confirmed the deployment direction: real business site, zero-cost backend. Chose Cloudflare Pages for the static frontend (Vercel Hobby is non-commercial only) and Render free for the Express API, accepting ~1 min cold starts. Added `FrontEnd/public/_redirects` for SPA fallback, `.github/workflows/keep-alive.yml` to ping `/api/health` every 10 minutes via the `API_HEALTH_URL` repository variable, and switched email to Resend's HTTP API (`RESEND_API_KEY`, `EMAIL_FROM`) with SMTP kept as a local fallback. Updated `test-email.js` and `.env.example`. Typecheck, build, backend syntax and workflow YAML validation pass.
46. Deployed the site. Resend uses the test sender `onboarding@resend.dev` with the admin Gmail as the signup address, so no DNS verification was needed; local `pnpm test:email` succeeded. Render free API is live at `https://aaujar-api.onrender.com` (all six public endpoints 200); Cloudflare Pages site is live at `https://aaujar.pages.dev` (SPA routes 200, built HTML points to the Render origin). Set `API_HEALTH_URL` in GitHub and manually ran the keep-alive workflow successfully. After adding `SITE_URL`/`CLIENT_URL`/`CORS_ORIGINS` = `https://aaujar.pages.dev` in Render, CORS is correct (GET 200, preflight 204, invalid login 401 with the right Allow-Origin). Canonical now points to `https://aaujarbyajita.com.np` from `.figma/make/site.json`; Cloudflare custom-domain setup is still pending.
47. Restored demo content via `fc0d1b5`: `BackEnd/scripts/demo-data.json` plus `seed-demo-data.js` and a `pnpm seed:demo` script.
48. Added double opt-in subscriptions (`e5060d2`): new subscribers start `Pending` with hashed confirm/unsubscribe tokens in MongoDB, confirmation and unsubscribe emails via Resend/SMTP, `formLimiter` on public POSTs, and frontend/admin status messaging.
49. Added double opt-in product/general enquiries (`ac2098e`): public POSTs now send a signed 30-minute confirmation JWT instead of saving immediately; `/api/inquiries/confirm` creates the record and redirects to the source page with `?inquiry=confirmed|invalid`, and all three enquiry forms show a check-your-inbox state.
50. Restarted the local API and verified both opt-in flows with email providers disabled: confirmation emails were not sent, records were only created after confirmation, redirects/replay/expiry/subscription/rate-limit all passed. Replaced the in-memory replay `Set` with a durable `tokenJti` field on both inquiry models and a database replay check. Added `BackEnd/scripts/smoke-test.js` and `pnpm test:smoke` (13 HTTP checks) plus `--deep` (28 checks including DB-backed opt-in flows with cleanup); all pass.
51. Checked the custom domain: the originally planned domain still used Spaceship nameservers with no A/CNAME and did not answer HTTPS. The real domain is now `aaujarbyajita.com.np`; connecting it still needs user DNS/host action.
52. Committed and pushed `07b6542` (durable inquiry replay protection + smoke tests); Render auto-deployed within ~15s and the live `pnpm test:smoke` passed 13/13. Working tree was clean.
53. Flagged a real blocker: Resend's `onboarding@resend.dev` sender only delivers to the account owner, so confirmation emails to real visitors would 403. Needs a verified Resend domain plus `EMAIL_FROM` in Render.
54. Implemented the agreed "honest cache" frontend approach: `DEMO_DATA_ENABLED` (`MODE !== "production"` or `VITE_DEMO_DATA=1`) gates all hardcoded demo defaults, `aaujar-cache-saved-at` timestamps successful syncs, `SyncStatusContext` plus `DataStatusBanner` show stale/empty states when the API fails, and admin writes now hit the API before updating localStorage (settings, staff, inquiry/subscriber status and deletes now throw on failure). Verified the production bundle contains no sample products while a `development`-mode build still does; typecheck/build/dev-server checks pass.
55. Added branded email infrastructure and lifecycle notifications. `BackEnd/src/utils/emailTemplate.js` renders inline-CSS AAUJAR-styled HTML plus plain text for every existing email. Confirmed enquiries now notify `OWNER_EMAIL`; admin status changes to Reviewed/Completed/Cancelled email the customer. Content events are recorded when products, gallery images or student-work images are added, and `POST /api/digest/send` sends one daily digest to active confirmed subscribers with a signed unsubscribe link. GitHub Action `.github/workflows/content-digest.yml` calls it daily; requires `DIGEST_SECRET` in Render and GitHub Actions. Contributor-inboxes are capped by `MAX_DIGEST_RECIPIENTS` (default 80) to stay under Resend's 100/day account-wide limit. `source` is now stored on inquiry records for owner-email labels.
56. User chose admin-managed Courses + Journal as the final task of the next section; plan recorded in the to-do list below. Client pages must look unchanged — only the data source changes.

## Session history (24 Nov 2026)

57. User confirmed the real production domain is `aaujarbyajita.com.np`. Replaced every old domain reference in `.figma/make/site.json`, Vite's canonical fallback, `sitemap.xml`, `llms.txt`, backend email/digest defaults, demo email addresses and working notes. Typecheck, production build, backend syntax checks and a full repository grep pass; no old-domain references remain, and the built canonical/SEO files use the new domain. Brand text ("AAUJAR BY AJITA") and the API host are unchanged. Cloudflare DNS/Pages custom-domain setup and the deployed `SITE_URL`/`CLIENT_URL`/`CORS_ORIGINS` values still need to be updated to the new public origin.
58. Fixed admin logout: it now calls `clearToken()` so the real JWT is removed and `AdminLogin` no longer bounces straight back to `/admin` (previously only the auth flag was cleared). "VIEW WEBSITE" and the admin sidebar logo now open `/` in a new tab with `noopener,noreferrer`, leaving the admin page open. Also corrected the 401 redirect guard/path from `/admin/login` to `/admin-login`. Typecheck and build pass.

## Deployment plan (chosen 23 Nov 2026)

- **Frontend:** Cloudflare Pages, Node 22 (`.mise.toml`), build command `npx pnpm@10.34.3 install --frozen-lockfile && npx pnpm@10.34.3 run build` from the repo root, output directory `dist`. SPA fallback is handled by `FrontEnd/public/_redirects` (`/* /index.html 200`). Set the Pages environment variable `VITE_API_BASE` to the Render API origin so the CSP, API calls and canonical link are correct.
- **Backend:** Render free web service with `rootDir` `BackEnd`, build `npx pnpm@10.34.3 install --frozen-lockfile`, start `npx pnpm@10.34.3 start`, and `PORT` supplied by Render. It sleeps after 15 idle minutes and wakes in ~1 minute; the GitHub Actions keep-alive ping prevents that. Set `MONGO_DB_URI`, auth secrets, Cloudinary keys, `RESEND_API_KEY`, `EMAIL_FROM`, `SITE_URL` (frontend URL), `CLIENT_URL` and `CORS_ORIGINS` (frontend URL) in Render.
- **Email:** Render free blocks outbound SMTP ports 465/587, so password reset uses Resend's `POST https://api.resend.com/emails` (free: 3,000/mo, 100/day). For now `EMAIL_FROM=onboarding@resend.dev` works only because the Resend signup address equals the single admin email; sending to other admins later requires a verified domain. Local development still uses Gmail SMTP when Resend is unset.
- **Deployed:** `https://aaujar.pages.dev` (frontend) and `https://aaujar-api.onrender.com` (API). Real domain: `https://aaujarbyajita.com.np`; `siteUrl` and static SEO files already use it. Remaining: connect it in Cloudflare and update the deployed `SITE_URL`/`CLIENT_URL`/`CORS_ORIGINS` values to match it.

## Current state (verified)

- Dependencies installed; `node_modules/` present.
- `npx pnpm@10.34.3 run build` — passes.
- `npx pnpm@10.34.3 -C FrontEnd exec tsc --noEmit` — passes, no errors.
- No lint script in `package.json`; use `npx tsc --noEmit` for type checking.
- `BackEnd/` dependencies installed; backend JS syntax checks and module loading pass.
- `BackEnd/.env` contains the user's MongoDB Atlas URI (database `Aaujar`) and is gitignored. The API runs on port 3001; frontend dev server runs on port 8444.
- Working API endpoints: `/api/health`, `/api/products`, `/api/categories`, `/api/gallery`, `/api/student-works`, `/api/student-works/:slug`, `/api/settings`, public POSTs for inquiries/subscribers, auth endpoints, plus admin CRUD for products, categories, gallery, student works, settings, staff, inquiries and subscribers.
- Frontend uses the API through `FrontEnd/src/shared/utils/api.ts` and `FrontEnd/src/shared/utils/sync.ts`; localStorage is now a timestamped cache. All `/admin` routes require a Bearer token; admin login uses the API.
- Production builds do not contain the hardcoded demo products/gallery/staff/category defaults; they load only in dev/preview (`VITE_DEMO_DATA=1` can force them). When the API fails, `DataStatusBanner` tells users whether they are seeing dated cached content or no live content. Admin saves update the cache only after the API confirms them.
- Deployment config: frontend reads `VITE_API_BASE` (fallback `http://localhost:3001`), backend reads `CLIENT_URL`/`CORS_ORIGINS`, and the HTML CSP/canonical are injected from `VITE_API_BASE` plus `.figma/make/site.json`. Chosen hosts: Cloudflare Pages (frontend), Render free (API), Resend (email); see Deployment plan above.
- Auth and staff directory are merged into `AdminUser`; `Staff` collection is gone. New staff accounts get a generated temporary password shown once in the admin UI.
- Bootstrap admin credentials were removed from `.env`; the password exists only as a bcrypt hash in `AdminUser`. Add them back temporarily to rerun `seed:admin`.
- Git initialized on `main`; baseline commit `798563b` pushed to the private repo `https://github.com/AnkitAleMgr/aaujar-community`. Secrets are excluded by `.gitignore`.
- Live deployment: frontend `https://aaujar.pages.dev`, API `https://aaujar-api.onrender.com`. CORS allows the Pages origin; keep-alive pings `/api/health` every 10 minutes via GitHub Actions. Real domain is `https://aaujarbyajita.com.np` in the repo; custom-domain DNS/Pages setup and deployed env values are not updated yet.
- `pnpm test:smoke` runs 13 HTTP checks; `pnpm test:smoke -- --deep` runs 28 checks including DB-backed opt-in flows and cleans up its records. For local runs start the API with `PORT=3001` (the `.env` default is `3000`); disable `RESEND_API_KEY`/SMTP to avoid sending test email.
- Both public enquiry types are double opt-in: POST sends a 30-minute signed confirmation link, `/api/inquiries/confirm` writes the record, and `tokenJti` prevents replay across restarts. Subscriptions also remain Pending until confirmed.
- All outbound email uses one inline-CSS AAUJAR template with a plain-text fallback. Enquiry confirmations trigger owner alerts after the customer confirms; admin status changes to Reviewed/Completed/Cancelled email the customer; `POST /api/digest/send` sends a capped daily content digest to active subscribers and accepts both old hashed and new signed unsubscribe tokens.

## Commands

- `npx pnpm@10.34.3 install` — install both workspace apps from the root (pnpm binary not on PATH).
- `npx pnpm@10.34.3 run build` — forwards to `FrontEnd`, outputs to root `dist/`.
- `npx pnpm@10.34.3 run dev` — forwards to `FrontEnd` (normally already running in Figma Make).
- `npx pnpm@10.34.3 -C FrontEnd exec tsc --noEmit` — typecheck.
- Do not run `npx pnpm@10.34.3 run format` until oxfmt is scoped; bare oxfmt scans `node_modules` and its TS/TSX output has broken syntax before.
- Backend (from `BackEnd/`): `npx pnpm@10.34.3 run dev`, `npx pnpm@10.34.3 start`, `npx pnpm@10.34.3 run seed:admin`, `npx pnpm@10.34.3 run seed:demo`, `npx pnpm@10.34.3 run migrate:staff`, `npx pnpm@10.34.3 run test:email`, `npx pnpm@10.34.3 run test:smoke [-- --deep]`. `.env` contains `MONGO_DB_URI`, auth secrets and email credentials; never print or commit it.

## Conventions to follow (from the guide)

- One feature per folder, one concern per file, camelCase filenames, relative imports.
- All routes centralized; keep `Root` layout as the single public shell; admin stays behind its own gate.
- Shared UI only in `src/components/`; no repeated delete-confirmation or status-modal implementations.
- Data/API is the source of truth once a backend exists; seed defaults are fallbacks only.
- API response envelope: `{status:true,data}` / `{status:false,message,errors}`; login is `{status,message,token,user}`.
- Never put secrets in frontend code; env vars belong in backend `.env`.

## To-do list

### Immediate / small
- [x] Decide KATHMANDU vs POKHARA: keep Pokhara (site already uses it everywhere); original brief is outdated.
- [x] Removed the now-empty `src/imports/` directory.
- [x] Initialize git and commit a clean baseline; pushed as `798563b` to private `AnkitAleMgr/aaujar-community`.

### Next section — final task
- [ ] Admin-managed Courses + Journal. Keep all client JSX/styles unchanged; replace only the hardcoded imports in `Courses.tsx`, `CourseDetail.tsx`, `Journal.tsx` and `JournalDetail.tsx` with `useSiteData()`.
  - Backend: add `courses` and `articles` feature folders (model/controller/route) using `createCrudHandlers`; fields mirror the current shapes in `FrontEnd/src/shared/data/data.ts:62` and `FrontEnd/src/shared/data/data.ts:400`.
  - Public reads: `/api/courses`, `/api/courses/:slug`, `/api/articles`, `/api/articles/:slug`.
  - Add a one-time seed script so current hardcoded courses/articles move into MongoDB; production must not be empty.
  - Frontend: add cache-backed modules, hydrate in `sync.ts`, expose through `SiteDataContext`, then switch the four client pages to context data.
  - Admin: add `CoursesView` and `JournalView` with existing modal/image-upload/add-remove-row patterns; allow slug, images, order, sections and featured article edits.
  - Fix `FrontEnd/src/client/pages/Journal.tsx:12`: featured article uses a non-null assertion; add a fallback so admin changes cannot break the page.

### Foundations
- [x] Create the separate `BackEnd/` app with its own `package.json`/lockfile and dependencies.
- [x] Moved the site into `FrontEnd/` with root forwarding scripts; preview still works.
- [x] Reorganize `FrontEnd/src/` into client/admin areas with pages, components, utils and data folders.
- [x] Introduce lazy pages + `Suspense` fallback.
- [x] Introduce data/admin contexts in place of prop drilling.

### Data and auth
- [x] Products feature built end-to-end as the pattern (model/controller/route + public read + admin CRUD).
- [x] Categories feature built with the same pattern (PRODUCT/GALLERY types).
- [x] Gallery, student work and settings features built and verified against MongoDB Atlas.
- [x] Staff, product inquiries, general inquiries and subscribers features built and verified.
- [x] Products, gallery, student work, staff, inquiries, subscribers and settings now come from the API; localStorage is a cache/fallback.
- [x] JWT auth, bcrypt hashing, protected admin routes, login/register/me and the first admin account.
- [x] Add SMTP credentials to `BackEnd/.env` so password reset emails actually deliver.
- [x] Add a client image fallback component for broken CDN URLs.

### Quality and launch
- [x] Add per-route SEO metadata, `sitemap.xml`, `llms.txt` and a static CSP; keep the existing `robots.txt` and dev/preview noindex behavior.
- [x] Improve accessibility: aria labels, live regions, field-level errors, loading/empty/error states.
- [x] Add form honeypots.
- [x] Add an e2e smoke script (`pnpm test:smoke`, `--deep` for opt-in flows); keep build and typecheck green after every change.
- [x] Deployment: live on Cloudflare Pages + Render free with Resend email and GitHub keep-alive; smoke-tested.
- [ ] Add `DIGEST_SECRET` to Render and the same value as a GitHub Actions secret (optionally set `DIGEST_URL` variable and `MAX_DIGEST_RECIPIENTS` in Render), then run the digest workflow manually once to verify it.
- [ ] Verify a sending domain in Resend and set `EMAIL_FROM` in Render; `onboarding@resend.dev` cannot email real visitors, so enquiry/subscription confirmations currently fail for them.
- [ ] After the sending domain is live, send real confirmation, owner-alert, status-change and digest emails to non-owner inboxes and check the branded layout in Gmail/Apple Mail.
- [ ] Connect `aaujarbyajita.com.np`: add the Cloudflare Pages CNAME at Spaceship (or move nameservers to Cloudflare), add the custom domain in Pages, then verify the existing `https://aaujarbyajita.com.np` canonical and update `SITE_URL`/`CLIENT_URL`/`CORS_ORIGINS` in Render to the new public origin.
