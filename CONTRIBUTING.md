# Contributing to InvoiceFlow

Thanks for your interest in contributing to InvoiceFlow!

## Local Development Setup

1. **Fork and clone** the repository:
   ```bash
   git clone https://github.com/<your-username>/InvoiceFlow.git
   cd InvoiceFlow
   ```

2. **Install dependencies** in both `backend/` and `frontend/`:
   ```bash
   cd backend
   npm install

   cd ../frontend
   npm install
   cd ..
   ```

3. **Configure environment variables**:
   Copy `backend/.env.example` to `backend/.env` and fill in your local MySQL credentials:
   ```bash
   cd backend
   cp .env.example .env
   ```

4. **Run database migrations** (inside `backend/`):
   ```bash
   cd backend
   npm run db:migrate
   ```

5. **Run both servers** (in two terminals):
   - Backend API (`http://localhost:3000`): `cd backend && npm start`
   - Next.js UI (`http://localhost:3001`): `cd frontend && npm run dev`

## Submitting Changes

1. Create a descriptive branch (`git checkout -b feat/your-feature` or `fix/your-bugfix`).
2. Before opening a Pull Request, verify the frontend lints and builds cleanly:
   ```bash
   cd frontend
   npm run lint
   npm run build
   ```
3. Make sure no local `backend/.env` secrets, database credentials, or test `backend/public/uploads/` images are staged.
4. Open a Pull Request describing what changed and how to test it.
