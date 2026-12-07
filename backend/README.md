# InvoiceFlow Backend

Node.js + Express + Sequelize + MySQL REST API for **InvoiceFlow**.

For full project documentation and frontend setup, see the root [README.md](../README.md).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your MySQL and JWT credentials:
   ```bash
   cp .env.example .env
   ```
3. Run database migrations:
   ```bash
   npm run db:migrate
   ```
4. Start the API server (`http://localhost:3000`):
   ```bash
   npm start
   ```

## API Routes

- `POST /api/users/register`, `POST /api/users/login`
- `GET | POST | PUT | DELETE /api/companies[/:id]`
- `GET | POST | PUT | DELETE /api/customers[/:id]`
- `GET | POST | PUT | DELETE /api/products[/:id]`
- `GET | POST | PUT | DELETE /api/invoices[/:id]`
- `POST /api/invoice-items`
- `GET | POST | PUT | DELETE /api/payments[/:id]`
- `GET | POST | PUT | DELETE /api/letterheads[/:id]`, `GET /api/letterheads/company/:companyId`
- `GET /uploads/*` — Uploaded company, customer, and letterhead images
