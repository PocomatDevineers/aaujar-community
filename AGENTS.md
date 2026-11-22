# figma-make-app

React + Vite + Tailwind CSS project running inside Figma Make.

## Development Server

A Vite development server is **already running** on `$PORT` (default 8443). You don't need to start it manually. Root-level `pnpm dev` / `pnpm build` forward into `FrontEnd/`, so Figma Make's scripts still work.

- Preview URL: The user can access the running app through the preview panel
- Hot reload: Changes to source files are reflected immediately

## Project Structure

This repository has two app folders, plus thin root tooling so Figma Make keeps working. Start with task-relevant files below. Only follow imports or inspect other files when required, when a documented path is missing, or when the repository contradicts this guide.

- `FrontEnd/` - the React site (all frontend source, config, dependencies and assets live here)
  - `FrontEnd/src/main.tsx` - React entrypoint; imports `src/index.css` and mounts `@/app/App` into the `#root` element
  - `FrontEnd/src/app/App.tsx` - Primary application component and the usual starting point for UI work
  - `FrontEnd/src/app/routes.tsx` - Route table with lazy-loaded pages
  - `FrontEnd/src/client/` - public-site pages and components
  - `FrontEnd/src/admin/` - admin pages, `components/` (incl. `components/modals/`), `views/` and `context/AdminContext.tsx`
  - `FrontEnd/src/shared/` - shared components, data modules, `context/SiteDataContext.tsx` and utils (`api.ts`, `sync.ts`)
  - `FrontEnd/src/index.css` - Global CSS entrypoint and Tailwind CSS v4 import
  - `FrontEnd/index.html` - Vite HTML shell containing the `#root` element and loading `src/main.tsx`
  - `FrontEnd/package.json` - Frontend dependencies and the Vite build, development, preview, and formatting scripts
  - `FrontEnd/vite.config.ts` - Vite configuration with React, Tailwind CSS v4, and Figma Make plugins plus the `@` alias for `src`; builds to the root `dist/`
- `BackEnd/` - the Node/Express API, with one folder per admin feature (`model`, `controller`, `route`) plus `public/`, `middleware/` and `utils/`
- `package.json` - workspace root; forwards `dev`, `build`, `preview` and `format` to `FrontEnd` so Figma Make's root-level commands still work
- `pnpm-workspace.yaml` - declares `FrontEnd` and `BackEnd` as workspace packages; one `pnpm install` at the root installs both
- `.mise.toml` - Toolchain versions for Node.js and pnpm
- `AGEND.md` - working notes, decisions and to-do list; `previewsfile.md` - pattern guide from the previous project

## Dependencies

- Runtime: React 19 and React DOM 19
- Styling: Tailwind CSS v4 with the `@tailwindcss/vite` plugin
- Build tooling: Vite 8, TypeScript 5.7, and `@vitejs/plugin-react`
- Formatting: oxfmt

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin configured in `FrontEnd/vite.config.ts`. `FrontEnd/src/index.css` imports Tailwind with `@import 'tailwindcss';`. Use Tailwind utility classes directly in JSX and put global CSS or Tailwind v4 theme customization in `FrontEnd/src/index.css`. This scaffold does not need a Tailwind config file or PostCSS config.

`FrontEnd/src/main.tsx` imports `src/index.css`, so global font wiring belongs in `FrontEnd/src/index.css`. Keep CSS `@import` statements first, then add any `@font-face` rules and font-family defaults there.

## Code quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.
