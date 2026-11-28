# COCKPIT PRINCIPAL LDA – Applicant Management

A web application for managing overseas job applicants. Applicants submit their details and documents through a public form. Staff review them in a private dashboard organised by destination country (Romania, Portugal, Other countries), track payments, and export PDF reports.

## Features

**Public application form (`/`)**
- Destination selection: Romania, Portugal or another country
- Personal details: full name, email, mobile number
- Document upload: passport (PDF), photo (image, resized automatically), police clearance (PDF)
- Payment option preference (Advance payment or Full payment) and optional reference
- Consent checkbox and basic spam protection

**Admin dashboard (`/admin.html`)**
- Password-protected sign-in
- Projects overview with a card per country (people count, status summary, paid vs total)
- Per-country lists with search and status filter
- Person details window with photo, documents, balance and progress bar
- Manual payment entry: type (Advance, Full, Installment), amount, date and note, with automatic totals and balance
- Add, edit and delete people; upload or replace documents
- Status tracking: New, Documents received, Processing, Completed, Cancelled
- PDF export: country list report and individual applicant profile

## Tech Stack

- Frontend: HTML, CSS and vanilla JavaScript
- Backend: Vercel Serverless Functions (Node.js)
- Database and file storage: [Neon](https://neon.tech) (PostgreSQL)
- PDF generation: jsPDF and jsPDF-AutoTable (loaded from CDN)

## Project Structure

```
├── index.html               Public application form
├── admin.html               Admin dashboard
├── style.css                Shared styles
├── api/
│   ├── apply.js             Public: create an application
│   ├── upload.js            Upload a document (public, limited; admin, unrestricted)
│   ├── login.js             Admin sign-in
│   └── admin/
│       ├── list.js          List people with files and payments
│       ├── save.js          Create or update a person
│       ├── delete.js        Delete a person
│       ├── file.js          Download a document
│       └── payment.js       Add or remove a payment
├── lib/util.js              Database connection and auth helpers
├── neon-setup.sql           Database schema (new installation)
├── neon-migration.sql       Adds countries to an older database
├── payments-migration.sql   Adds payment history to an older database
├── package.json
├── vercel.json
└── .env.example             Template for environment variables
```

## Prerequisites

- [Node.js](https://nodejs.org) (LTS)
- [Git](https://git-scm.com)
- A free [Neon](https://neon.tech) account
- A free [Vercel](https://vercel.com) account
- [VS Code](https://code.visualstudio.com) (recommended)

## 1. Database Setup (Neon)

1. Create a new project at [neon.tech](https://neon.tech).
2. Open **SQL Editor**, paste the full contents of `neon-setup.sql` and run it.
3. Click **Connect**, enable **Pooled connection**, and copy the connection string.

If you already have an older database, run `neon-migration.sql` (adds countries) and/or `payments-migration.sql` (adds payment history) instead.

## 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Description |
|---|---|
| `DATABASE_URL` | Neon pooled connection string (ends with `?sslmode=require`) |
| `ADMIN_PASSWORD` | Password used to sign in to the dashboard |
| `SESSION_SECRET` | Long random string used to sign login sessions |

Generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env.local` or share these values. `.gitignore` already excludes it.

## 3. Run Locally

```bash
npm install
npm install -g vercel
vercel dev
```

On first run, sign in to Vercel and accept the defaults (do not link an existing project). Then open:

- Applicant form: http://localhost:3000
- Dashboard: http://localhost:3000/admin.html

Use `vercel dev`, not a static server such as Live Server, because the API routes require it.

## 4. Deploy to Vercel

1. Push this repository to GitHub (keep it **private**).
2. In Vercel choose **Add New > Project** and import the repository.
3. Keep the framework preset as **Other** and leave build settings unchanged.
4. Add the three environment variables (`DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`).
5. Click **Deploy**.
6. Optional: add a custom domain under **Settings > Domains**.

After changing environment variables, redeploy from the **Deployments** tab. Later updates deploy automatically on every `git push`.

## Security

- Only a signed-in admin can read applicant data or documents; sessions expire after 12 hours.
- Public visitors can only create an application and upload each document once, within 30 minutes of applying.
- Uploads are validated by type and file signature (PDF, JPEG, PNG, WebP).
- All queries are parameterised.
- Keep the repository private, use a strong unique admin password, and rotate credentials if they are ever exposed.

## Limitations

- Uploaded files are limited to 4 MB each (Vercel request limit).
- Documents are stored in the Neon database. The free plan has 0.5 GB of storage; delete old records or upgrade as needed.
- PDF exports support Latin characters only. Enter names in English as written on the passport.
- Online payment processing is not included. Payments are recorded manually.

## Data Protection and Compliance

This application stores sensitive personal data (passports and police records). Before using it with real applicants:

- Provide a privacy notice and obtain consent (GDPR applies in the EU).
- Keep data only as long as necessary and delete it on request.
- Ensure your recruitment fees and licensing comply with the laws of every country involved.

## Troubleshooting

| Problem | Solution |
|---|---|
| "Could not load records" | Run `neon-setup.sql` in Neon and check `DATABASE_URL`. On Vercel, redeploy after editing variables. |
| Wrong password | `ADMIN_PASSWORD` must match the value in `.env.local` (local) or Vercel settings (live). |
| File rejected | PDFs must be under 4 MB; photos must be images. |
| `vercel` or `npm` not found | Restart the terminal or VS Code after installing Node.js. |

## License

Private and proprietary. All rights reserved by COCKPIT PRINCIPAL LDA.
