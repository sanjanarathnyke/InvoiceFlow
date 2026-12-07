# InvoiceFlow

A full-stack invoice management web application split into a **Node.js + Express + MySQL** `backend/` and a **Next.js + TypeScript + neobrutalism.dev** `frontend/`. Manage companies, letterheads, customers, products, invoices, and payments, and export clean client-ready invoice PDFs.

> **Note:** This project is built for local use and learning purposes and is not hardened for production deployment. See [SECURITY.md](SECURITY.md) for details.

![InvoiceFlow Dashboard](image.png)

## Features

- **Authentication** — JWT login and registration with `bcrypt` password hashing, plus public Terms & Conditions (`/terms`) and Privacy Policy (`/privacy`) pages.
- **Dashboard** — Revenue summary, invoice/customer counts, recent invoices, and status breakdown.
- **Invoices** — Create, view, edit, filter, and delete invoices with dynamic line items, automatic subtotal/tax/total calculation, and status tracking (`draft`, `pending`, `paid`, `overdue`, `cancelled`).
- **Print & PDF Export** — Clean, print-friendly invoice preview and A4 PDF download (`html2pdf.js`).
- **Payments** — Record payments against invoices and track payment history.
- **Customers & Products** — Manage customer contacts (with image upload) and a reusable product catalog.
- **Companies & Letterhead** — Manage company profiles, logos, taglines, footer/terms, and bank details shown on invoices.

### Invoice Print & PDF Output

![Invoice Preview](docs/screenshots/invoice-preview.png)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend ([`frontend/`](frontend/)) | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui + neobrutalism.dev, React Hook Form, Zod |
| Backend ([`backend/`](backend/)) | Node.js, Express, Multer |
| Database | MySQL, Sequelize ORM, Sequelize CLI |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcrypt` |
| PDF Export | `html2pdf.js` |

## Project Structure

```text
InvoiceFlow/
├── backend/              # Express API, Sequelize models, migrations, uploads (port 3000)
│   ├── src/
│   ├── migrations/
│   ├── public/uploads/
│   ├── .env.example
│   └── server.js
├── frontend/             # Next.js + TypeScript neobrutalism UI (port 3001)
│   ├── src/
│   ├── public/
│   └── next.config.ts
├── docs/screenshots/     # Documentation images
├── legacy/               # Archived original HTML/JS frontend
├── .github/workflows/    # GitHub Actions CI (lint & build)
├── CONTRIBUTING.md       # Contributor setup & PR guide
├── SECURITY.md           # Security scope & reporting policy
└── LICENSE               # MIT License
```

## Getting Started

### Prerequisites

- Node.js (v20+)
- MySQL server running locally
- `npm`

### 1. Install dependencies

Install dependencies in both `backend/` and `frontend/`:

```bash
cd backend
npm install

cd ../frontend
npm install
cd ..
```

### 2. Configure environment variables

Copy `.env.example` to `.env` inside `backend/` and fill in your local MySQL credentials:

```bash
cd backend
cp .env.example .env
```

```env
DB_NAME=invoiceflow
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
JWT_SECRET=your_jwt_secret
```

### 3. Run database migrations

From inside `backend/`:

```bash
cd backend
npm run db:migrate
```

### 4. Run the application

Start the backend API and the frontend UI in two separate terminals:

**Terminal 1 — Backend API (`http://localhost:3000`):**

```bash
cd backend
npm start
```

**Terminal 2 — Next.js Frontend (`http://localhost:3001`):**

```bash
cd frontend
npm run dev
```

*(For production mode on the frontend, run `npm run build` followed by `npm start` inside `frontend/`.)*

Open **http://localhost:3001** in your browser.

## Contributing

Contributions and bug fixes are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for local setup and Pull Request guidelines.

## License

[MIT](LICENSE)
