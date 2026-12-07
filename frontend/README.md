# InvoiceFlow Frontend

Next.js (App Router) + TypeScript frontend for **InvoiceFlow**, built with Tailwind CSS, `shadcn/ui` + `neobrutalism.dev` components, `react-hook-form`, `zod`, and `html2pdf.js`.

For full project documentation and backend setup, see the root [README.md](../README.md).

## Scripts

Run from inside `frontend/`:

- `npm run dev` — Start development server on `http://localhost:3001`
- `npm run build` — Build production bundle
- `npm start` — Start production server on `http://localhost:3001`
- `npm run lint` — Run ESLint checks

## Backend Proxy

`next.config.ts` proxies `/api/*` and `/uploads/*` requests to the Express API running at `http://localhost:3000` (configurable via `BACKEND_URL`). Make sure the backend server in `../backend` is running alongside the frontend.
