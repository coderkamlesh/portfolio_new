# Portfolio & Auto-Resume Specification (AlgoMaster Job Search Playbook Rules)

## Step 1: Discoverability & Cross-Platform Alignment
- Maintain one consistent identity across Portfolio, Resume, LinkedIn, and GitHub (same target role, core tech stack, and positioning).
- Ensure the portfolio loads fast and works cleanly on mobile screens (many first visits happen on mobile).
- Place the portfolio URL prominently in the resume header, LinkedIn Featured section, and GitHub profile README.

## Step 2: Portfolio Website Architecture & UI Rules
- **Single-Page Flat Structure:** No splash screens, intro animations, or hidden navigation gates. A recruiter must understand within 30 seconds: (1) what you build, (2) your strongest work, and (3) where to inspect code or live demos.
- **Section Order (Calibrated for 4 YOE / Mid-Level Engineer):**
  1. **Header / Hero:** Full name, clear 2-line role summary (what you build + core stack + target role), and immediate action links (`Experience`, `Projects`, `Resume PDF`, `GitHub`, `LinkedIn`).
  2. **Experience:** Primary proof of ability for mid-level engineers; place above projects.
  3. **Projects:** 3–5 high-signal, production-grade or deep technical projects.
  4. **Skills:** Categorized plain-text technical skills.
  5. **About & Education:** 2–3 short paragraphs on who you are, concrete work examples, and what role you are targeting next, followed by a compact 1-line education block.
  6. **Contact:** Direct email (`mailto:`), LinkedIn link, and a simple contact form.
- **Strictly Forbidden on Portfolio:** Skill rating bars/percentages, star ratings, animated intros, vague personality/objective fluff, and outdated blog sections.

## Step 3: Experience Section & Impactful Bullets Rules
- **Consistent Job Header:** Every role must follow the exact same order: `Job Title`, `Company`, `Location`, `Start Date – End Date`.
- **Space Tapering:** Give the most space to recent and relevant roles:
  - Current role: 3–5 bullets
  - Previous role: 2–3 bullets
  - Older roles: 1–2 bullets
- **X-Y-Z Bullet Format:** Every bullet must show **Result/Accomplishment (X) + Method (Y) + Scale/Impact (Z)**.
  - Never write passive duties like *"Worked on APIs"* or *"Responsible for fixing bugs"*.
  - Use concrete scale (users, transactions, latency reduction, services count) when exact business metrics are unavailable.
  - Do not turn bullets into comma-separated tool dumps; keep the engineering accomplishment first.

## Step 4: Projects Section & Demo Rules
- **Quality Over Quantity:** Show only 3–5 strong projects on the portfolio and 2–3 on the resume (only those that add value beyond day-job work). Exclude basic tutorial apps (Todo, Weather, Calculator).
- **Four Mandatory Answers Per Project Card:**
  1. What is it? (Product-first one-liner, not *"A React and Spring Boot app"*)
  2. What did you personally build? (Specific ownership + key architectural/trade-off decision)
  3. What technologies were used? (Plain-text stack list)
  4. Why is it worth inspecting? (Scale, problem solved, or technical depth)
- **Links & Demo Hygiene:** Every listed project must have working `GitHub` and/or `Live Demo` links. If a demo requires login, display demo credentials right next to the link. Never expose broken links or empty repos.

## Step 5: Skills & Education Rules
- **Categorized Plain-Text Skills:** Group skills into clean categories (`Languages`, `Frameworks`, `Databases`, `Cloud & Tools`). Remove soft skills (*"Team player"*, *"Hard worker"*) and obvious tools (*"MS Word"*).
- **Compact Education (Mid-Level Rule):** Keep education short (`Degree`, `Institution`, `Year`). Omit GPA and long coursework lists since professional experience carries the profile.

## Step 6: Auto-Generated Resume & ATS Rules (`/resume` Route)
The `/resume` route must dynamically render an ATS-compliant resume from the exact same database data used by the portfolio:
- **Single-Column Top-to-Bottom Layout:** Strictly one column. Never use sidebars, multi-column grids, tables for layout, icons, logos, photos, or text boxes (these scramble text order in ATS parsers).
- **Standard Section Headings:** Use exact recognizable headings: `Experience`, `Skills`, `Projects`, `Education`.
- **Contact Details in Body:** Render Name, Email, Phone, Location, LinkedIn, GitHub, and Portfolio URL inside the main document body at the top—never inside CSS `@page` headers/footers.
- **Typography & Page Budget:**
  - Single clean sans-serif font (`Inter`, `Arial`, or `Calibri`).
  - Body text: `10pt` to `10.5pt`; page margins: `0.5in` to `0.65in`.
  - Strict **1-page limit** (for under 5 YOE). Cut weaker bullets instead of shrinking font below `10pt`.
- **Role-Based Tailoring:** Support filtering/reordering bullets and skills via query parameter (e.g., `?role=backend` vs `?role=fullstack`) without duplicating data.
- **Clean Export & Plain-Text Verification:** Export via native browser print-to-PDF (`window.print()`) with clean filename format `FirstName-LastName-Role.pdf`. Output must pass the plain-text copy-paste test (`Ctrl+A` -> `Ctrl+C`) with zero jumbled fields.

## Step 7: Single-Source Firestore Data Schema
Use this unified schema so updating data once in Admin updates both the Portfolio UI and `/resume` PDF:

```typescript
export interface ProfileDoc {
  fullName: string;
  headline: string;
  summary: string;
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
  resumeFileName: string; // Format: "FirstName-LastName-Role.pdf"
}

export interface SkillCategoryDoc {
  id: string;
  category: string; // "Languages" | "Frameworks" | "Databases" | "Cloud & Tools"
  items: string[];  // Plain text only
  order: number;
}

export interface ExperienceBullet {
  text: string;
  roleTags: string[];    // e.g. ["backend", "fullstack"]
  showOnResume: boolean;
}

export interface ExperienceDoc {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string; // Consistent format: "Feb 2025"
  endDate: string;   // "Present" or "Jan 2025"
  order: number;     // 1 = most recent
  bullets: ExperienceBullet[];
}

export interface ProjectDoc {
  id: string;
  title: string;
  oneLiner: string;          // Product-first description
  myContribution: string;    // Personal ownership & architecture trade-off
  highlights: string[];      // 1-2 concise impact bullets
  techStack: string[];       // Plain text stack
  repoUrl?: string;
  liveUrl?: string;
  demoCredentials?: string;  // Required if liveUrl needs login
  roleTags: string[];
  showOnPortfolio: boolean;
  showOnResume: boolean;
  order: number;
}

export interface EducationDoc {
  id: string;
  degree: string;
  institution: string;
  period: string;
  order: number;
}