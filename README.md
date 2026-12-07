# InvoiceFlow

A full-stack invoice management web application built with a **Node.js + Express + MySQL** backend and a **Next.js + TypeScript + neobrutalism.dev** frontend. Manage companies, letterheads, customers, products, invoices, and payments, and export clean client-ready invoice PDFs.

> **Note:** This project is built for local use and learning purposes and is not hardened for production deployment.

![InvoiceFlow Dashboard](image.png)

## Features

- **Authentication** — JWT login and registration with `bcrypt` password hashing.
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
| Frontend (`invoice-app/`) | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui + neobrutalism.dev, React Hook Form, Zod |
| Backend (`src/`) | Node.js, Express, Multer |
| Database | MySQL, Sequelize ORM, Sequelize CLI |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcrypt` |
| PDF Export | `html2pdf.js` |

## Project Structure

```text
InvoiceFlow/
├── src/                  # Express API controllers, routes, models, middleware
├── migrations/           # Sequelize database migrations
├── public/uploads/       # Uploaded company, customer, and letterhead images
├── invoice-app/          # Next.js + TypeScript neobrutalism frontend
├── legacy/               # Archived original HTML/JS frontend
└── server.js             # Express API entry point (port 3000)
```

## Getting Started

### Prerequisites

- Node.js (v20+)
- MySQL server running locally
- `npm`

### 1. Install dependencies

Install backend dependencies at the root, then frontend dependencies inside `invoice-app/`:

```bash
npm install
cd invoice-app
npm install
cd ..
```

### 2. Configure environment variables

Copy `.env.example` to `.env` in the project root and fill in your local MySQL credentials:

```bash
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

```bash
npm run db:migrate
```

### 4. Run the application

Start the Express API backend and the Next.js frontend in two separate terminals:

**Terminal 1 — Backend API (`http://localhost:3000`):**

```bash
npm start
```

**Terminal 2 — Next.js Frontend (`http://localhost:3001`):**

```bash
cd invoice-app
npm run dev
```

*(For production mode on the frontend, run `npm run build` followed by `npm start` inside `invoice-app/`.)*

Open **http://localhost:3001** in your browser.

## License

[MIT](LICENSE)
