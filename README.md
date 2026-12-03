# Developer Portfolio & ATS Resume

A portfolio, downloadable resume, and admin dashboard built with React, TypeScript, Vite, Tailwind CSS, and Firebase. Edit your content once in the dashboard: both the public site and the resume read from the same Firestore data. Content edits do not require a new deploy.

**Live example:** [kamleshkumar.me](https://kamleshkumar.me) · [Resume](https://kamleshkumar.me/resume)

**Start here:** [Understand the app](#how-it-works) · [Run your own copy](#run-your-own-copy) · [Deploy your site](#8-deploy-to-firebase-hosting)

## How it works

| Route | What it does |
| --- | --- |
| `/` | Public portfolio with experience, selected projects, skills, education, and a Firestore-backed contact form. |
| `/resume` | Single-column, ATS-friendly resume with a searchable PDF download. Add `?role=backend` (or any role tag you configure) to prioritize matching content. |
| `/admin` | Dashboard for managing portfolio content and reading messages. Requires the configured Firebase user, a verified email, and an authenticator code (TOTP). |

The React app runs in the browser and is served as static files by Firebase Hosting. [The portfolio service](src/services/portfolioService.ts) reads and writes Firestore documents, and [the shared types](src/types/portfolio.ts) describe their shape. The admin route and the `jsPDF` exporter are loaded on demand. See the [Firestore data model](#firestore-data-model) for the collections.

## Run your own copy

You’ll need **Git**, **Node.js 24 with npm**, a **Firebase account**, and an **authenticator app**. Create your own Firebase project and admin user; a fresh project starts with an empty portfolio. The Firebase CLI is optional if you deploy with GitHub Actions.

### 1. Fork, Clone & Install

Fork this repository on GitHub, then replace `YOUR_GITHUB_USERNAME` with the owner of your fork:

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/portfolio_new.git my-portfolio
cd my-portfolio
npm ci
```

### 2. Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/) and click **Create a project**.
2. Register a **Web App** (`</>` icon) inside **Project Settings → Your apps**.
3. Copy the web config values (`apiKey`, `authDomain`, `projectId`, `appId`)—you will add them to `.env.local` in Step 5.
   *(Firebase Storage is not required.)*

### 3. Enable Cloud Firestore

1. Open **Build → Firestore Database → Create database**.
2. Choose **Start in production mode** and pick the region closest to your visitors (e.g., `asia-south1`, `us-central1`, `europe-west1`).

### 4. Set Up Admin Authentication & TOTP 2FA

Public sign-ups are intentionally disabled in the UI. You pre-create a single admin user in the Firebase Console:

1. Open **Build → Authentication → Get started**.
2. Under **Sign-in method**, enable **Email/Password** (leave "Email link" disabled).
3. Upgrade to **Firebase Authentication with Identity Platform** and [enable TOTP MFA for the project](https://firebase.google.com/docs/auth/web/totp-mfa#enable_totp_mfa).
4. Under **Authentication → Users**, click **Add user**, enter your admin email and a strong password, and create the account.
5. Copy the generated **User UID** from the Users table.

### 5. Configure Local Environment Variables

Copy [`.env.example`](.env.example) to `.env.local` in the repository root:

```bash
cp .env.example .env.local  # Bash or PowerShell
```

Fill in your Firebase values in `.env.local`:

```env
VITE_FIREBASE_API_KEY=your-firebase-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=1:000000000000:web:0000000000000000000000
VITE_ADMIN_UID=your-admin-user-uid
```

Use the registered Web App’s config for the first four values and the admin UID from Step 4 for the last one. Vite embeds these values in the browser build. Admin access is enforced by Firestore Security Rules using the authenticated UID, verified email, and TOTP sign-in.

### 6. Publish Firestore Security Rules

In **Firebase Console → Firestore Database → Rules**, paste [`firestore.rules.example`](firestore.rules.example), replace `REPLACE_WITH_YOUR_ADMIN_UID` with the same UID from Step 4, and click **Publish** in your project. These rules let visitors read public content and submit messages while restricting content changes and message access to your admin.

### 7. Run Locally & Populate Your Portfolio

Start the local dev server:

```bash
npm run dev
```

1. Visit `http://localhost:5173/admin` and sign in with your admin email and password.
2. **First-time login flow:**
   - If your email is not yet verified, the app automatically sends a verification link—verify it and sign in again.
   - Next, scan the TOTP QR code with your authenticator app (`Google Authenticator`, `Authy`, `1Password`) and enter the 6-digit code to finish enrollment.
   - Sign in once more with email, password, and your 6-digit TOTP code to enter the CMS.
3. Fill in your data across the tabs:
   - **Profile:** Full Name, Headline, 2-line Summary, About paragraphs (max 3), Location, Email, Phone, Social links, and Resume PDF filename (e.g. `FirstName-LastName-Software-Engineer.pdf`).
   - **Skills:** Categorized skills (`Languages`, `Frameworks`, `Databases`, `Cloud & Tools`). Commas inside parentheses like `AWS (EC2, ECR, Lambda)` are preserved automatically.
   - **Experience:** Roles ordered `1` = most recent, with X-Y-Z bullets, optional role tags (`backend, fullstack`), and `Show on resume` toggles.
   - **Projects:** Product one-liner, personal ownership, highlights, stack, optional repo/demo URLs (leave both blank for proprietary work), and portfolio/resume visibility toggles.
   - **Education:** Degree, Institution, Period (e.g. `2020 – 2024`), and optional 1-line resume note.
4. Preview your portfolio at `http://localhost:5173/` and test your resume + PDF export at `http://localhost:5173/resume` (and tailored views like `/resume?role=backend`).

**Replace the example branding before deploying:** Change the header domain in [`src/pages/HomePage.tsx`](src/pages/HomePage.tsx). Update the default page title, description, and favicon link in [`index.html`](index.html), and replace the example [`KK` favicon](public/favicon-kk.svg) with your own.

### 8. Deploy to Firebase Hosting

Choose **GitHub Actions** for automatic deploys, or **Firebase CLI** to deploy from your machine. Both serve `dist/` using [`firebase.json`](firebase.json). Set up Firebase Hosting in your own project and publish the Firestore rules from Step 6 separately.

#### Automatic deployment with GitHub Actions

1. In [`.github/workflows/firebase-hosting.yml`](.github/workflows/firebase-hosting.yml), replace the example `projectId` with your Firebase project ID. The workflow watches `master`; change `on.push.branches` if you use `main` or another production branch.
2. In **Google Cloud Console → IAM & Admin → Service accounts**, create a dedicated deploy account in your project. Give it **Firebase Hosting Admin** and **API Keys Viewer**, then create a JSON key for that account.
3. In your fork’s **Settings → Secrets and variables → Actions → Secrets**, create the repository secret `FIREBASE_SERVICE_ACCOUNT` with the full JSON key. Keep the key out of Git.
4. In the **Variables** tab, add the five entries from Step 5 as **repository variables**, plus `PUBLIC_SITE_URL` set to your site's HTTPS origin (for example, `https://your-project.web.app` or your custom domain). Set this in your fork to override the example site's domain.
5. Enable workflows in the fork’s **Actions** tab if prompted, then push the updated workflow to your production branch. GitHub builds and deploys on pushes, and runs a scheduled refresh every six hours on the default branch. Check the **Actions** tab for the result.

#### Manual deployment with the Firebase CLI

Install the [Firebase CLI](https://firebase.google.com/docs/cli), then run these commands from the repository root. For crawlable output, add `PUBLIC_SITE_URL=https://your-project.web.app` to `.env.local` (or use your custom HTTPS domain). Replace `YOUR_FIREBASE_PROJECT_ID` with the project you configured in `.env.local`.

```bash
firebase login
npm run build && firebase deploy --only hosting --project YOUR_FIREBASE_PROJECT_ID
```

For either deployment method, you can connect a custom domain under **Firebase Console → Hosting → Add custom domain**.

### Make your site discoverable

When `PUBLIC_SITE_URL` is set, the build reads your published Firestore content and generates a homepage that works without JavaScript, plus `/portfolio.txt`, `/robots.txt`, and `/sitemap.xml`. The browser still loads current data from Firestore; the generated files refresh on the next deploy. Publish your profile and Firestore rules before running a production build with this option.

Share your homepage or `/portfolio.txt` with tools that read web pages as text. In [Google Search Console](https://search.google.com/search-console), verify your domain, submit `/sitemap.xml`, and inspect the homepage URL to request indexing.

---

## Firestore Data Model

| Collection | Document ID | Purpose |
| --- | --- | --- |
| `site_config` | `profile` | Name, headline, summary, contact details, links, about paragraphs, resume filename |
| `skills` | auto / custom | Categorized technical skills, display `order`, optional `rolePriority` tags |
| `experience` | auto / custom | Roles, company, location, start/end dates, `order`, and tagged bullets |
| `projects` | auto / custom | Project cards with `showOnPortfolio` / `showOnResume` flags and optional links |
| `education` | auto / custom | Degree, institution, period, optional 1-line `note`, and `order` |
| `messages` | auto-generated | Contact form submissions (public `create` only; admin `read`/`update`/`delete`) |

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check and build `dist/`; pre-render the public homepage when `PUBLIC_SITE_URL` is set |
| `npm run lint` | Run `oxlint` across the codebase |
| `npm run preview` | Preview the production build locally |

---

## Security Checklist Before Pushing Your Fork

The repository `.gitignore` is pre-configured to prevent leaking local/personal files:

- `.env` and `.env.*` (except `.env.example`)
- `.firebaserc` (use `.firebaserc.example` as template)
- `.firebase/` hosting cache
- `firestore.rules` (use `firestore.rules.example` as template)

Keep service account JSON keys and personal `.env` files out of Git. The browser receives the configured admin UID at build time; the Firestore rules still require a matching authenticated user with verified email and TOTP.

---

## License

MIT — feel free to fork, customize, and deploy your own engineering portfolio.
