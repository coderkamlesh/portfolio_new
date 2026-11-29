# Developer Portfolio & Auto-Generated ATS Resume (Firebase + React)

An open-source, single-source-of-truth engineering portfolio built with **React + TypeScript + Vite + Tailwind CSS v4 + Firebase**. Update your profile, experience, projects, skills, and education once in the TOTP-protected Admin CMS—and both your public portfolio and ATS-compliant downloadable PDF resume stay automatically in sync.

## Features

- **Public Portfolio (`/`)**
  - Fast, mobile-first, flat editorial layout built with pure semantic HTML and Tailwind CSS (zero UI framework bloat).
  - Sections ordered for software engineers: Hero → Experience → Selected Projects → Skills → About & Education → Contact.
  - Parenthesis-safe skill grouping (e.g., `AWS (EC2, ECR, Lambda)` renders cleanly without breaking on inner commas).
  - Proprietary project support (`Production system · Private codebase` footer when repo/live URLs are absent).
  - One-click email copy button and Firestore-backed contact form.
- **Auto-Generated ATS Resume (`/resume`)**
  - Single-column, ATS-compliant layout designed to fit cleanly on 1 page (`0.62in` margins, `10.5pt` readable body text, strict 2-row Experience headers).
  - **Direct Vector PDF Download (`Download PDF`)**: Lazy-loads `jsPDF` on click to export a selectable, text-searchable PDF with active clickable hyperlinks (`mailto:`, `tel:`, LinkedIn, GitHub, Portfolio, LeetCode)—never rasterized screenshots.
  - **Role-Based Tailoring**: Append `?role=backend` or `?role=fullstack` (or any tag you configure) to prioritize matching skills, bullets, and projects without duplicating data.
- **Protected Admin CMS (`/admin`)**
  - Code-split with `React.lazy()` so admin code never loads for public visitors.
  - Protected by **Firebase Email/Password + mandatory TOTP Authenticator 2FA** (`Google Authenticator`, `Authy`, `1Password`, etc.) and strict Admin UID verification.
  - Manage Profile, Experience, Projects, Skills, Education (including optional 1-line resume note), and Contact Messages.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, Tailwind CSS v4
- **PDF Export:** `jsPDF` (vector text API, dynamically imported on click)
- **Backend / Hosting:** Firebase Auth (TOTP MFA), Cloud Firestore (`firebase/firestore/lite`), Firebase Hosting

---

## Prerequisites

- **Node.js 20+** and `npm`
- A **Google / Firebase** account
- **Firebase CLI** (for deployment):
  ```bash
  npm install -g firebase-tools
  ```

---

## Step-by-Step Guide: Launch Your Own Portfolio

### 1. Fork, Clone & Install

```bash
git clone https://github.com/coderkamlesh/portfolio_new.git my-portfolio
cd my-portfolio
npm install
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
3. Under **Authentication → Settings → Multi-factor authentication**, enable **TOTP** (requires Firebase Authentication with Identity Platform; Google's free tier includes 50,000 monthly active users).
4. Under **Authentication → Users**, click **Add user**, enter your admin email and a strong password, and create the account.
5. Copy the generated **User UID** from the Users table.

### 5. Configure Local Environment Variables

Create `.env.local` from the template (`.env.local` is gitignored and will never be committed):

```bash
cp .env.example .env.local
```

Fill in your Firebase values in `.env.local`:

```env
VITE_FIREBASE_API_KEY=your-firebase-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=1:000000000000:web:0000000000000000000000
VITE_ADMIN_UID=your-admin-user-uid
```

> **Note:** For Vite client apps, `VITE_FIREBASE_*` values are public browser config—not backend secrets. Actual security is enforced server-side by **Firestore Security Rules + verified email + TOTP 2FA**.

### 6. Publish Firestore Security Rules

1. Copy the security rules template:
   ```bash
   cp firestore.rules.example firestore.rules
   ```
2. Open `firestore.rules` and replace `REPLACE_WITH_YOUR_ADMIN_UID` with your actual **Admin User UID** from Step 4.
3. Publish the rules using either method:
   - **Firebase Console (fastest):** Go to **Firestore Database → Rules**, paste the contents of `firestore.rules`, and click **Publish**.
   - **Firebase CLI:** Add `"firestore": { "rules": "firestore.rules" }` to `firebase.json` and run `firebase deploy --only firestore:rules`.

*(Note: `firestore.rules` is gitignored so your personal Admin UID is never pushed to Git.)*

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

### 8. Deploy to Firebase Hosting

1. Sign in to the Firebase CLI:
   ```bash
   firebase login
   ```
2. Link your Firebase project (`.firebaserc` is gitignored):
   ```bash
   cp .firebaserc.example .firebaserc
   # Replace "your-firebase-project-id" with your Firebase Project ID
   # Or run: firebase use --add
   ```
3. Build and deploy:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```
4. *(Optional)* Connect a custom domain under **Firebase Console → Hosting → Add custom domain**.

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
| `npm run build` | Type-check (`tsc -b`) and build production bundle (`dist/`) |
| `npm run lint` | Run `oxlint` across the codebase |
| `npm run preview` | Preview the production build locally |

---

## Security Checklist Before Pushing Your Fork

The repository `.gitignore` is pre-configured to prevent leaking local/personal files:

- `.env` and `.env.*` (except `.env.example`)
- `.firebaserc` (use `.firebaserc.example` as template)
- `.firebase/` hosting cache
- `firestore.rules` (use `firestore.rules.example` as template)

Never hardcode your Admin UID, private keys, or personal `.env` files in source code.

---

## License

MIT — feel free to fork, customize, and deploy your own engineering portfolio.
