# Invoice Generator: UI Migration to neobrutalism.dev

> Paste this file into Claude Code (or any coding agent) at the root of the existing project.

## Goal

Rebuild the **entire UI** of the existing invoice generator (currently Node.js + HTML + CSS) using **neobrutalism.dev** components (shadcn/ui + Tailwind, React).
**Do not change business logic**: invoice calculations, numbering, PDF generation, storage and validation must behave exactly as they do today.

## Rules

- Minimal rewrites outside the UI layer. Reuse existing logic, move it, don't reinvent it.
- Keep all current features and routes working. No feature removal.
- Use neobrutalism.dev components wherever one exists. Don't hand-roll custom CSS for things a component already covers.
- Work in small steps, and make sure the app runs after each step.
- Ask me before deleting any old file. Move old files to `/legacy` instead.

## Step 0: Audit (do first, report briefly)

1. List every page, form, table, modal and PDF/print view in the current app.
2. List every backend route and which page uses it.
3. Find where invoice logic lives (totals, tax, discount, numbering, PDF export).
4. Output a short table: `current page -> new route -> components needed`.

Wait for my "ok" only if something is ambiguous; otherwise continue.

## Step 1: Project setup

Target: **Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + neobrutalism.dev**.

```bash
npx create-next-app@latest invoice-app --typescript --tailwind --app --eslint
cd invoice-app
npx shadcn@latest init
```

Install the neobrutalism.dev components. Use the exact install command shown on each component's page, since the URL format may differ:

```bash
npx shadcn@latest add https://neobrutalism.dev/r/button.json
npx shadcn@latest add https://neobrutalism.dev/r/card.json
npx shadcn@latest add https://neobrutalism.dev/r/input.json
npx shadcn@latest add https://neobrutalism.dev/r/label.json
npx shadcn@latest add https://neobrutalism.dev/r/textarea.json
npx shadcn@latest add https://neobrutalism.dev/r/select.json
npx shadcn@latest add https://neobrutalism.dev/r/table.json
npx shadcn@latest add https://neobrutalism.dev/r/dialog.json
npx shadcn@latest add https://neobrutalism.dev/r/badge.json
npx shadcn@latest add https://neobrutalism.dev/r/alert.json
npx shadcn@latest add https://neobrutalism.dev/r/tabs.json
npx shadcn@latest add https://neobrutalism.dev/r/dropdown-menu.json
npx shadcn@latest add https://neobrutalism.dev/r/popover.json
npx shadcn@latest add https://neobrutalism.dev/r/calendar.json
npx shadcn@latest add https://neobrutalism.dev/r/sonner.json
npx shadcn@latest add https://neobrutalism.dev/r/separator.json
npx shadcn@latest add https://neobrutalism.dev/r/skeleton.json
```

Add others (`checkbox`, `switch`, `sheet`, `tooltip`, `pagination`) only if needed. Apply the neobrutalism theme variables from the site to `globals.css`.

## Step 2: Move the logic (no changes)

- Copy invoice helpers to `src/lib/invoice/` (`calculateTotals`, `formatCurrency`, `generateInvoiceNumber`, etc.). Keep the function signatures.
- Convert existing Express/Node routes to Next.js **route handlers** (`src/app/api/.../route.ts`) or **server actions**. Keep request/response shapes identical.
- Keep the same data storage (file/DB). Don't swap it.
- PDF generation must produce the same output. If it uses HTML-to-PDF, keep the print template **neutral and printable** (see PDF rules below).

## Step 3: Design system

- Fonts: one bold sans (e.g. Space Grotesk or the neobrutalism.dev default).
- Style tokens (Tailwind): `border-2 border-black`, `rounded-base`, `shadow-shadow`, hard offset shadows, flat bright colors.
- Palette: a main accent (yellow or blue), one secondary, white/cream background, black text. Keep contrast AA or better.
- Button press effect: hover translates the element 2px and reduces the shadow.
- Spacing: generous, consistent (4/8 scale). Max content width ~1100px.
- Create `src/components/layout/` with `AppShell`, `Header`, `PageHeader`, `EmptyState`.

## Step 4: Page-by-page mapping

| Current UI | Use these components |
|---|---|
| Invoice form (client, dates, notes) | `Card`, `Input`, `Label`, `Textarea`, `Select`, `Popover` + `Calendar` |
| Line items (add/remove rows) | `Table` or stacked `Card` rows, `Input`, `Button` (icon for delete) |
| Totals / tax / discount summary | `Card` with `Separator`, large bold total |
| Invoice list / history | `Table`, `Badge` (Paid / Pending / Overdue), `DropdownMenu` for row actions |
| Search / filter | `Input`, `Select`, `Tabs` for status |
| Confirm delete | `Dialog` |
| Success / error messages | `sonner` toast + `Alert` for inline errors |
| Client / settings pages | `Card`, `Tabs`, form components |
| Invoice preview | `Card`, plus a separate print-safe template |

Badge colors: Paid = green, Pending = yellow, Overdue = red.

## Step 5: Forms and validation

- Use `react-hook-form` + `zod`. Port the existing validation rules exactly.
- Show errors under each field in red, with the field border turned red.
- Disable the submit button while saving and show a loading state.
- Currency and number inputs must keep the current formatting rules.

## Step 6: PDF / print rules (important)

- The **invoice preview and PDF must NOT use heavy neobrutalism** (thick borders, shadows, bright fills). The client receives it, so keep it clean and professional.
- Optional: allow only a subtle accent color and one bold heading.
- Print CSS: `@media print` hides the app shell, buttons and toasts.

## Step 7: Responsive and accessibility

- Mobile-first. Tables scroll horizontally or collapse into cards under 640px.
- All inputs have labels, focus rings are visible (keep the thick outline), and the dialog traps focus.
- Test at 375px, 768px and 1280px.

## Step 8: Cleanup and verify

1. Move old HTML/CSS files to `/legacy` (don't delete).
2. Run `npm run build` and `npm run lint`. Fix all errors.
3. Manual test checklist:
   - [ ] Create an invoice with multiple line items
   - [ ] Tax and discount totals match the old app (compare 3 sample invoices)
   - [ ] Invoice number generation is unchanged
   - [ ] Edit, delete, and list/filter work
   - [ ] PDF export matches the old output
   - [ ] Mobile layout works
4. Give me a short summary: what changed, what was moved, anything not migrated.

## Out of scope

- No new features, no database change, no auth changes, no dependency upgrades unrelated to the UI.

## Fallback (only if a full Next.js migration is not wanted)

Keep Node/Express as the API, and build a separate **Vite + React + Tailwind + shadcn** frontend that calls it. The component steps stay the same.