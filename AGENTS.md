# AGENTS.md — Portfolio & Auto-Resume System Contract

## 1. Project Overview & Architecture
This repository is a single-page application (SPA) built with **Vite + React + TypeScript** and hosted on **Firebase Hosting** (Project ID: `portfolio-72bed`). It uses **Cloud Firestore** (`asia-south1`) as a single source of truth to power three routes:
- `/` — **Public Portfolio:** Fast, mobile-first, single-page developer portfolio.
- `/resume` — **Auto-Generated ATS Resume:** Print-ready, single-column, ATS-compliant resume dynamically rendered from the exact same Firestore documents, supporting role-based tailoring (`?role=backend`, `?role=fullstack`).
- `/admin` — **Protected Admin CMS:** Lazy-loaded dashboard protected by Firebase Email/Password + mandatory TOTP 2FA to manage all portfolio/resume data and inspect contact messages.

---

## 2. Tech Stack & Strict Bundle Boundaries
- **Framework:** React + TypeScript (`strict: true`), React Router DOM.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`, `@import "tailwindcss";` in `src/index.css`) with `@/*` path alias mapped to `./src/*`.
- **UI Components:** Selective `shadcn/ui` components (`button`, `input`, `textarea`, `switch`, `dialog`, `tabs`) in `src/components/ui/`.
- **Backend / BaaS:** Firebase JS Modular SDK (`firebase/app`, `firebase/auth`, `firebase/firestore`).
  - **Do NOT add or import** `firebase/storage` (Spark plan avoids Storage bucket billing) or heavy analytics SDKs. Project screenshots/assets must use external URLs or `public/`.

### Route-Level Bundle & Styling Discipline
1. **Public Portfolio (`/`):** Use **100% pure HTML + Tailwind CSS utility classes**. Do NOT import `shadcn/ui` components on `/` to keep the public bundle minimal and load times instant.
2. **Resume Route (`/resume`):** Use **100% semantic HTML + plain Tailwind + `@media print` CSS**. Never wrap resume sections in UI library components, cards, or multi-column grids.
3. **Admin Route (`/admin`):** Must be code-split using `React.lazy()` and `<Suspense>` in `App.tsx`. Use `shadcn/ui` components exclusively inside `/admin`.

---

## 3. Firestore Data Model (Single Source of Truth)
All Firestore queries and admin forms must strictly adhere to these TypeScript interfaces (define in `src/types/portfolio.ts`):

```typescript
// Collection: site_config | Document ID: "profile"
export interface ProfileDoc {
  fullName: string;
  headline: string;          // e.g., "Full-Stack Software Engineer (Java, Spring Boot, React)"
  summary: string;           // 2-line crisp value proposition
  aboutParagraphs: string[]; // Max 3 short paragraphs: Who you are, Evidence, Target role
  location: string;
  email: string;
  phone: string;
  links: {
    github: string;
    linkedin: string;
    portfolio: string;
    leetcode?: string;
  };
  resumeFileName: string;    // Clean format: "Kamlesh-Kumar-Software-Engineer.pdf"
}

// Collection: skills | Document ID: {skillCatId}
export interface SkillCategoryDoc {
  id: string;
  category: string;          // "Languages" | "Frameworks" | "Databases" | "Cloud & Tools"
  items: string[];           // Plain text only (no icons, bars, or soft skills)
  rolePriority?: string[];   // Optional role tags to bubble category up on ?role=...
  order: number;
}

// Collection: experience | Document ID: {expId}
export interface ExperienceBullet {
  text: string;              // X-Y-Z format: Accomplishment + Method + Scale/Impact
  roleTags: string[];        // e.g., ["backend", "fullstack"]
  showOnResume: boolean;
}

export interface ExperienceDoc {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;         // Consistent format: "Feb 2025"
  endDate: string;           // "Present" or "Jan 2025"
  order: number;             // 1 = most recent role
  bullets: ExperienceBullet[];
}

// Collection: projects | Document ID: {projectId}
export interface ProjectDoc {
  id: string;
  title: string;
  oneLiner: string;          // Product-first description (what it does & who it's for)
  myContribution: string;    // Personal ownership & key architectural/trade-off decision
  highlights: string[];      // 1-2 concise impact bullets
  techStack: string[];       // Plain-text stack array
  repoUrl?: string;
  liveUrl?: string;
  demoCredentials?: string;  // Display next to liveUrl if demo requires login
  roleTags: string[];        // e.g., ["backend", "fullstack"]
  showOnPortfolio: boolean;
  showOnResume: boolean;
  order: number;
}

// Collection: education | Document ID: {eduId}
export interface EducationDoc {
  id: string;
  degree: string;
  institution: string;
  period: string;
  order: number;
}

// Collection: messages | Document ID: auto-generated
export interface MessageDoc {
  id?: string;
  name: string;
  email: string;
  message: string;
  createdAt: unknown;        // Firestore serverTimestamp()
  read?: boolean;
}
```

*(Note: If `skills` is stored either as a `skills` collection or inside `site_config/skills`, keep the data access layer in `src/services/portfolioService.ts` typed cleanly to `SkillCategoryDoc[]`.)*

---

## 4. Domain Rules (AlgoMaster Job Search Playbook — Mid-Level / 2–4 YOE)
Agents modifying UI layout, copy structure, or resume generation must enforce these exact rules:

### A. Public Portfolio (`/`) Rules
- **Flat, Single-Page Flow:** Zero splash screens, intro animations, or click gates. Visitors must understand within 30 seconds: what the engineer builds, strongest work, and links to inspect code/demos.
- **Section Order (Mid-Level Priority):**
  1. **Header / Hero:** Full name, 2-line positioning summary, and direct action links (`Experience`, `Projects`, `Resume PDF`, `GitHub`, `LinkedIn`).
  2. **Experience:** Placed above Projects. Consistent header order (`Role`, `Company`, `Location`, `Start – End`). Space tapering: 3–5 bullets for current role, 2–3 for previous, 1–2 for older.
  3. **Selected Projects:** Filter by `showOnPortfolio === true` (3–5 strong projects). Every project card must clearly answer: (1) What is it, (2) What you personally built, (3) Tech stack, and (4) Working `GitHub` / `Live Demo` links (plus `demoCredentials` if gated).
  4. **Skills:** Categorized plain-text tags/lists (`Languages`, `Frameworks`, `Databases`, `Cloud & Tools`).
  5. **About & Education:** Max 3 short paragraphs in About + compact 1-line Education entries (no GPA or coursework lists).
  6. **Contact:** Direct `mailto:` link, LinkedIn link, and a simple contact form writing to Firestore `messages`.
- **Forbidden Elements:** Skill rating bars, percentages, star ratings, decorative icon-only stacks, vague objective statements, and placeholder/broken links.

### B. Auto-Generated Resume (`/resume`) & ATS Rules
- **Single-Column Top-to-Bottom Layout:** Strictly one column. Never use sidebars, CSS grid columns, tables for layout, icons, photos, or text boxes.
- **Standard Section Headings:** Exact plain-text `<h2>` headings: `Experience`, `Skills`, `Projects`, `Education`.
- **Contact Block in Main Body:** Render Name, Email, Phone, Location, LinkedIn, GitHub, and Portfolio URL inside `<main>` at the top—never inside `@page` margin boxes.
- **Typography & Page Budget:**
  - Single font family (`Inter`, fallback `sans-serif`).
  - Body font size: `10pt`–`10.5pt`; `@page` margins: `0.5in`–`0.65in`.
  - **Strict 1-Page Limit:** Filter items using `showOnResume === true`. Never shrink font below `10pt` to force fit; trim lower-priority bullets instead.
- **Role-Based Tailoring (`?role=<tag>`):**
  - Read `role` from `useSearchParams()`.
  - When `?role=backend` (or any tag) is present, prioritize/sort `ExperienceBullet`s, `ProjectDoc`s, and `SkillCategoryDoc`s matching `roleTags` to the top without mutating Firestore data.
- **Clean Print / PDF Export:**
  - Before calling `window.print()`, temporarily set `document.title` to `profile.resumeFileName.replace('.pdf', '')` so browser Save-as-PDF defaults to `Kamlesh-Kumar-Software-Engineer.pdf`, then restore the original title.
  - Ensure selecting all text (`Ctrl+A` -> `Ctrl+C`) on `/resume` extracts clean, linear plain text with zero jumbled fields.

---

## 5. Authentication, TOTP 2FA & Security
- **Firebase Auth + Identity Platform (Spark Plan):**
  - Public user registration is disabled. Only the pre-provisioned Admin user can sign in.
  - Enforce **TOTP Multi-Factor Authentication (`TotpMultiFactorGenerator`)**:
    - On login (`signInWithEmailAndPassword`), handle `auth/multi-factor-auth-required` using `getMultiFactorResolver(auth, error)` and prompt for the 6-digit TOTP authenticator code.
    - If `user.multiFactor.enrolledFactors.length === 0`, block dashboard write access and force TOTP QR enrollment (`TotpMultiFactorGenerator.generateSecret` -> QR code -> `verifyAssertionForEnrollment`) before granting admin access.
- **Environment Variables:** Store Firebase web config exclusively in `.env` prefixed with `VITE_FIREBASE_*` and access via `import.meta.env`. Never hardcode API keys or Admin UIDs in source files.
- **Firestore Security Rules:** Public `read` on `site_config`, `skills`, `experience`, `projects`, `education`; public `create` on `messages` (validate non-empty `name`, `email`, `message`); `write/update/delete` restricted strictly to Admin UID.

---

## 6. Coding Conventions & Verification
- **Folder Structure:**
  - `src/lib/firebase.ts` — Firebase app, `auth`, and `db` initialization.
  - `src/types/portfolio.ts` — Shared TypeScript interfaces.
  - `src/services/portfolioService.ts` — Typed Firestore read/write helpers.
  - `src/pages/HomePage.tsx` — Public portfolio (`/`).
  - `src/pages/ResumePage.tsx` — ATS print resume (`/resume`).
  - `src/pages/admin/` — Lazy-loaded Admin login, TOTP 2FA modal, and CRUD tabs (`/admin`).
- **Code Quality:**
  - Use functional components, strict TypeScript types (zero `any`), and handle loading/empty states gracefully when Firestore collections are initially empty.
  - Keep components modular and readable; avoid over-engineering state management (React hooks/context are sufficient).
- **Mandatory Verification:** After any code change, run `npm run build` to verify TypeScript compilation and Vite bundling succeed with zero errors before concluding.