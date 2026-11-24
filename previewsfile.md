# previewsfile.md — AAUJAR BY AJITA handoff / guide

Purpose: this file was carried over from a previous build (Crystal Digital). Treat it as a **pattern guide**, not a description of the current repo. Each section maps the guide's convention to the current state and the target for this project. Read this first, then verify against source.

## 0. Work already done in this project

- Audited every file for references; removed the unused ones: `CLAUDE.md`, `src/imports/431185270_*.jpg`, and both design briefs in `src/imports/pasted_text/`. The now-empty `src/imports/` directory remains. This file was kept as the guide.
- Installed dependencies with `npx pnpm@10.34.3 install` (pnpm is not on PATH here; the version comes from `.mise.toml`). Use `npx pnpm@10.34.3 run ...` for scripts, or `npm run ...` now that `node_modules` exists.
- Fixed four TypeScript `TS17001` errors caused by duplicate JSX attributes: `About.tsx:162`, `Home.tsx:138`, `Shop.tsx:251`, `StudentWork.tsx:78`. Merged the duplicate `className`/`style` props without changing behaviour.
- Verification: `npx pnpm@10.34.3 run build` passes (126 modules, `dist/` generated) and `npx tsc --noEmit` passes with no errors.
- Agreed to the two-app split in principle, but Figma Make hard-codes `/src` and root `index.html`, so the site stays at the root until we leave Figma Make. Created `BackEnd/` now with its own `package.json`, lockfile, `.env.example`, `.gitignore`, `index.js`, DB util and `/api` + `/admin` routers; dependencies installed and `node --check` passes.
- Removed the empty `src/imports/` directory. Built the products feature as the first backend slice (`src/admin/products/{model,controller,route}.js`) with CRUD, validation, search, pagination and the standard envelope; mounted at `/admin/products` (CRUD) and `/api/products` (read).
- Reorganized `BackEnd/` by responsibility (public controller, middleware, utils, shared CRUD factory, one folder per admin feature) and added categories with CRUD at `/admin/categories` and a public name list at `/api/categories`. Backend modules load cleanly.
- Final layout requested by the user: parent `aaujar (Community)` with two child apps, `FrontEnd/` and `BackEnd/`. Moved the whole frontend into `FrontEnd/`, added a root workspace manifest plus `pnpm-workspace.yaml`, and kept Figma Make working via root scripts that forward to `FrontEnd/`. `FrontEnd/vite.config.ts` builds to root `dist/` and reads `.figma/make/site.json` from the parent. Build, typecheck and a dev-server smoke test all pass.
- Connected a real MongoDB Atlas database (`Aaujar`) via `BackEnd/.env`. The API runs on port 3001 and was smoke-tested with reads plus temporary create/delete records (all cleaned up). Added gallery, student-works and settings features with public reads at `/api/gallery`, `/api/student-works`, `/api/student-works/:slug`, `/api/settings` and admin routes at `/admin/gallery`, `/admin/student-works`, `/admin/settings`. Settings were seeded with the frontend defaults.
- Added staff, product/general inquiries and subscribers, JWT auth (bcrypt login/register/me, `protect` middleware on `/admin`), and API-based frontend data sync. Frontend IDs are Mongo `_id` strings; localStorage is a cache/fallback. Hardcoded demo credentials were removed from `AdminLogin.tsx`.
- Merged staff and identity: `AdminUser` is now the single collection for login and staff profiles, with `role`, `status`, `phone`, `jobTitle`, `avatar` and `mustChangePassword`. `/admin/staff` uses it; new staff get a generated temporary password returned once. Legacy `staffs` records can be brought over with `migrate:staff`; the empty legacy collection has been dropped.
- Bootstrap values `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` were removed from `.env`; the password now lives only as a bcrypt hash in `AdminUser`. `MONGO_DB_URI`, `ACCESS_TOKEN_SECRET` and `ADMIN_REGISTER_SECRET` remain.
- Password changes are handled by `PATCH /api/auth/password` from the admin settings form; no env edit or `seed:admin` rerun needed.
- A 401 from any `/admin/` request clears the saved token and sends the user to `/admin-login`.
- Login is rate limited to 10 failed attempts per IP+email per 15 minutes; successful logins do not count.
- `.figma/make/site.json` now carries the corrected AAUJAR title/description for a premium Nepali fashion design academy in Pokhara, plus `siteUrl: https://aaujarbyajita.com.np`. Production builds are indexable; development/preview builds stay `noindex`. Favicon, skip link, canonical base and a static CSP are wired in `FrontEnd/index.html`.
- Per-route SEO is live: `useRouteMeta()` sets unique titles/descriptions/Open Graph/canonical tags, resolves detail pages from data/context, and noindexes `/admin*`. `sitemap.xml` and `llms.txt` are served from `FrontEnd/public/`; Figma head slots and existing dev/preview noindex remain intact.
- Password reset uses `/api/auth/forgot-password` and `/api/auth/reset-password`: 30-minute SHA-256-hashed tokens in `AdminUser`, Nodemailer delivery via Gmail SMTP, and `FrontEnd/src/admin/pages/AdminResetPassword.tsx`. End-to-end reset and login were verified by the user.
- The admin account was recreated with a fresh password stored only in gitignored `BackEnd/.local-admin-credentials.txt`.
- Image pickers upload through protected `POST /admin/uploads/image` to Cloudinary when configured, with data-URL fallback for local use. Cloudinary credentials are configured and live upload verified; `.env` is loaded before ESM imports via `BackEnd/src/utils/env.js`.
- `SmartImage` supplies an inline AAUJAR placeholder when any API-managed image URL fails.
- All route pages are lazy-loaded with `React.lazy` and one `Suspense` loader in `Root.tsx`; the old 536 kB single bundle is now per-page chunks with a 257 kB main bundle.
- Frontend-only honeypots are live: shared `HoneypotField` plus `.honeypot-field` CSS on newsletter, contact, admission and product-quote forms; filled hidden fields show the normal success state without API calls. Typecheck, build, public HTTP checks and authenticated admin checks pass; the authenticated check used a temporary throwaway admin that was deleted immediately after use because the saved local credentials file is stale.

## 1. Structure and file separation

Guide pattern: two independently deployable apps — `FrontEnd/` and `BackEnd/`, each with its own `package.json` and lockfile. One feature per folder, one concern per file, camelCase filenames, relative imports, short WHY comments. API/database is the source of truth; hardcoded arrays are only fallbacks. Only genuinely shared UI lives in a shared component folder.

Current: two sibling apps. `FrontEnd/` holds the Vite SPA organized as `src/app/` (`App.tsx`, `routes.tsx`), `src/client/{pages,components}`, `src/admin/{pages,components,views,context}`, `src/shared/{components,data,utils,context}`, `src/layouts/Root.tsx`, `src/assets/` and `src/index.css`. All TS/TSX imports use the existing `@` → `src` alias. `src/shared/data/` holds API-backed storage modules and `src/shared/utils/` holds `api.ts` and `sync.ts`. `src/shared/context/SiteDataContext.tsx` owns public site content; `src/admin/context/AdminContext.tsx` owns admin operational state, derived values, handlers and effects. `src/admin/pages/Admin.tsx` is now a thin shell composed from `AdminSidebar`, `AdminHeader`, eight `views/*View.tsx` files and five `components/modals/*Modal.tsx` files. `BackEnd/` is the Express API with its own entry point and feature folders. The root has only workspace tooling and forwarding scripts.

Target: move the admin guard inside the admin layout. API/database is already the source of truth with seed defaults kept only as fallbacks. Figma Make compatibility is preserved by root scripts and `FrontEnd/vite.config.ts` outputting to root `dist/`.

## 2. Routing

Guide pattern: `BrowserRouter` in `main.tsx`, all routes in `App.tsx` inside one `Suspense` with a fallback; `lazyPage(name, loader)` around `React.lazy` with named page exports; `SiteDataProvider/useSiteData` for public content and `AdminProvider/useAdmin` for admin state; guard lives in the admin layout rather than a separate route wrapper; `Link`, `useNavigate`, `useLocation`, `useParams`, `useSearchParams` (no `NavLink`).

Current: react-router v8 `createBrowserRouter` in `src/app/routes.tsx`, mounted via `RouterProvider` in `src/app/App.tsx`. All pages are lazy-loaded with a single `Suspense` boundary around `Outlet` in `src/layouts/Root.tsx`. `Root` resets scroll on pathname change, persists the customer light/dark theme under `aaujar-customer-theme`, and hides the public Nav/Footer for `/admin` paths. Public pages live under `src/client/pages`; admin pages under `src/admin/pages`; admin is guarded by `ProtectedAdmin` checking `getToken()` from `src/shared/utils/api.ts`. Catch-all `NotFound` is defined in `routes.tsx`.

Target: keep routes centralized and move the admin guard inside the admin layout.

## 3. Confirmations and feedback

Guide pattern: one shared `ConfirmModal({message,onConfirm,onCancel})` for every delete; page holds `deleting` state; Cancel clears it; busy buttons disabled while requests run.

Current: `ConfirmationModal.tsx` lives in `src/admin/components`; `FormStatusModal.tsx` and the other shared UI components live in `src/shared/components`. All are used across the admin and public flows. Forms call the API but busy/disabled states are not consistently implemented yet.

Target: keep a single delete-confirmation implementation across products, gallery, student work, inquiries, staff and subscribers; add disabled-while-busy states consistently.

## 4. Authentication and authorization

Guide pattern: `bcryptjs` password hashing, JWT in `sessionStorage` sent as `Authorization: Bearer`, `safeUser` whitelist, `authMiddleware` + `requireAdmin` for privileged routes, single-use password-reset and email-action tokens, rate limits, 401s trigger logout. Never send password hashes.

Current: `AdminLogin.tsx` posts to `/api/auth/login`, stores the JWT via `setToken()`, and `ProtectedAdmin` checks `getToken()`. All `/admin` routes require `Authorization: Bearer <token>`, and `/api/auth/me` re-loads the current user. `AdminUser` is the single identity/staff collection with `role` and `status`; creating staff generates a temporary password. Login/forgot-password rate limits, password reset with single-use SHA-256-hashed tokens, Gmail SMTP delivery, change-password and a central 401 handler are implemented. Fine-grained role permissions are still not enforced.

Target: add role checks where needed. The frontend must never hold secrets.

## 5. Secrets and environment configuration

Guide pattern: all sensitive values only in backend `.env` (gitignored); frontend gets only build-time public vars such as `VITE_API_BASE`; DB URI has no fallback and connection is awaited before listening.

Current: `BackEnd/.env` exists (gitignored) with `MONGO_DB_URI` for the Atlas database `Aaujar`, JWT/reset/subscriber secrets, Cloudinary keys, Gmail SMTP settings, `SITE_URL=http://localhost:8444` and `OWNER_EMAIL`. `ADMIN_*` credentials were removed; runtime admin login uses the bcrypt hash in MongoDB. Frontend API base is hardcoded as `http://localhost:3001` in `FrontEnd/src/shared/utils/api.ts`; change it before deployment. `FrontEnd/vite.config.ts` sets up React, Tailwind v4, Figma Make plugins and the `@` alias, and builds to root `dist/`.

Target: add a frontend `VITE_API_BASE` before deployment.

## 6. Images and storage management

Guide pattern: optimized static WebP under `imports/`, icons in `public/`, dynamic images as URLs in MongoDB; `multer` memory uploads with type/size limits; Cloudinary folders with `secure_url`, sanitized `public_id`, old-asset cleanup; `cdn(url, width?)` transformation helper; `ImageWithFallback`; `loading="lazy"` and `fetchPriority="high"` on heroes.

Current: shared Unsplash URL map `I` in `src/shared/data/data.ts`, local logo `src/assets/aaujar-logo.png`, `SmartImage.tsx` fallback for broken API-managed images, and live Cloudinary uploads through protected `POST /admin/uploads/image` with data-URL fallback. API-managed product/gallery/student-work images use `SmartImage`; static Unsplash images in `data.ts` remain plain URLs. HTML uses `loading="lazy"`/`decoding="async"` for most images and `fetchPriority="high"` on the home hero. No `cdn(url,width?)` transformation helper yet.

Target: add the `cdn(url,width?)` transformation helper where useful.

## 7. Packages

Current runtime: `react`, `react-dom`, `react-router`. Dev: `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss` + `@tailwindcss/vite`, `@types/*`, `oxfmt` (formatter), `@types/node`. Scripts: `dev`, `build`, `preview`, `format`. No lint or typecheck script — run `npx tsc --noEmit` manually.

Backend now installed in `BackEnd/`: Express 5, Mongoose 9, JWT, bcryptjs, multer, Cloudinary, nodemailer, dotenv, cors, nodemon, express-rate-limit. Guide target: also add `lucide-react` on the frontend.

## 8. Website standards

Current: Google Fonts (Playfair Display, DM Sans, Dancing Script) and palette/theme CSS variables in `src/index.css`; Tailwind v4 utilities in JSX; customer dark theme, admin dark theme; responsive overrides at 1200/1024/768/480px; mobile hamburger menu.

Global site metadata, favicon, skip link, canonical base, static CSP, dev/preview noindex and disallow-all `robots.txt` are in place. Per-route SEO, `sitemap.xml` and `llms.txt` are done. Dialog roles/focus handling, aria labels/live regions, field errors, busy states and consistent empty/error states are now implemented via `useModalA11y`, `useAsyncAction`, `InlineStatus`, `FieldError` and `EmptyState`. Frontend-only honeypots are in place on all public submission forms.

## 9. Deployment

Current: Figma Make supplies dev/deploy scripts under `.figma/make/`; root scripts forward to `FrontEnd/` and build into root `dist/`, so `figma make deploy --build-dir dist` still works. `BackEnd/` has `dev`/`start`/`seed:admin` scripts and a filled `.env`; the API currently runs manually on port 3001. No git repository initialized here.

Target: build `dist/` with SPA fallback; deploy the API separately with all env vars from §5 and a reachable MongoDB; update CSP `connect-src` to the real API origin before going live.

## 10. API response envelope (contract to follow)

Success `{status:true,data:...}`; delete `{status:true,message:"Deleted"}`; validation `{status:false,message:"Please fix the highlighted fields.",errors:{field:message}}`; failure `{status:false,message:...}`; login is the exception `{status,message,token,user}`. Frontend `src/shared/utils/api.ts` checks `payload.status`, throws on failure and returns the payload; data modules use it for reads/writes while keeping localStorage as a cache.

## Known gaps / next steps

1. Dependencies installed and build/typecheck verified — keep both checks green after each change.
2. Both `FrontEnd/` and `BackEnd/` now exist as sibling apps in a pnpm workspace. Keep routing/auth/contract conventions from this guide.
3. API + database are the source of truth; localStorage modules are caches/fallbacks only.
4. JWT auth, password reset, rate limits and central 401 handling are done; fine-grained role checks remain.
5. Per-route SEO/meta files, `sitemap.xml`, `llms.txt`, the static CSP and form honeypots are done; CDN helpers remain.
6. Frontend reorg, data/admin contexts, focused admin views, busy/empty/error/a11y states, per-route SEO and honeypots are done; next UI work is other polish.
7. Location resolved: keep Pokhara, Nepal as canonical. The original briefs said Kathmandu but the site consistently uses Pokhara; no code change needed.
