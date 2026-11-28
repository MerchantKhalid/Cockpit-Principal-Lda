# COCKPIT PRINCIPAL LDA - applicant site (Vercel + Neon)

Pages
- `/`            public form (applicants choose Romania / Portugal / Other country)
- `/admin.html`  your dashboard (open a person > Payments received > type the amount paid, date and note) (password): Projects > Romania / Portugal / Others > people > details, documents, PDF

Folder: index.html, admin.html, style.css, api/ (server functions), lib/, neon-setup.sql, neon-migration.sql, package.json

## A. Neon database
1. Sign up at https://neon.tech, click New Project (name: cockpit, region: Europe/Frankfurt).
2. Open SQL Editor.
   - New database: paste ALL of `neon-setup.sql`, click Run.
   - If you already ran an OLDER setup: run `neon-migration.sql` (countries) if you do not have countries yet, then `payments-migration.sql` (payment history).
3. Click Connect, tick "Pooled connection", copy the string (postgresql://...?sslmode=require).

## B. Run it in VS Code
1. Install Node.js LTS (nodejs.org), VS Code (code.visualstudio.com).
2. VS Code > File > Open Folder > the unzipped `cockpit` folder.
3. Terminal > New Terminal, then:
       npm install
       npm install -g vercel
4. Copy `.env.example` to `.env.local` (right-click > Copy, Paste, rename) and fill:
       DATABASE_URL=...the Neon string...
       ADMIN_PASSWORD=your strong password
       SESSION_SECRET=any long random text (40+ characters)
5. In the terminal run:  vercel dev
   First time: log in (browser opens), answer "Set up and develop?" Y, accept defaults, say N to linking an existing project.
6. Open http://localhost:3000 (form) and http://localhost:3000/admin.html (dashboard).
7. Test: apply as a test person, sign in, open Romania/Portugal, open the person, open documents, download PDF, then delete the test person.
Live Server does NOT work for this project. Always use `vercel dev`.

## C. Deploy on Vercel
Option 1 (recommended, auto-updates): GitHub
1. Create a PRIVATE repository on github.com.
2. In the VS Code terminal:
       git init
       git add .
       git commit -m "first version"
       git branch -M main
       git remote add origin https://github.com/YOUR-USER/YOUR-REPO.git
       git push -u origin main
   (`.gitignore` already stops `.env.local` from being uploaded. Never upload it.)
3. vercel.com > Add New > Project > Import your repo. Framework: Other. Do not change build settings.
4. Before clicking Deploy, open "Environment Variables" and add DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET (same names as above). Deploy.
5. You get https://your-project.vercel.app. Applicants use `/`, you use `/admin.html`.
Option 2 (no GitHub): in the terminal run `vercel --prod`, then add the 3 variables in the Vercel dashboard (Settings > Environment Variables) and run `vercel --prod` again.

## D. Your own domain
Vercel project > Settings > Domains > Add (e.g. apply.yourcompany.pt). Vercel shows the DNS records to add at your domain provider. HTTPS is automatic.

## E. Updating later
Change files in VS Code, then: `git add .`  `git commit -m "update"`  `git push`  (Vercel redeploys by itself).

## Troubleshooting
- "Could not load records": the SQL was not run, or DATABASE_URL is wrong. Re-check step A. On Vercel, redeploy after editing variables.
- Wrong password: ADMIN_PASSWORD on Vercel must match what you type.
- A file is rejected: PDFs must be under 4 MB (Vercel limit).
- PDF shows odd characters: PDF export supports Latin letters only. Enter names in English as on the passport.

## Security and legal
- Only people with ADMIN_PASSWORD can see applicants or documents. Keep the repo private.
- Neon free plan = 0.5 GB. Delete old records or upgrade.
- Passports and police records are sensitive (GDPR): add a privacy notice, keep them only as long as needed.
- Check that charging fees and your licence are legal in Portugal, Romania and Bangladesh.
