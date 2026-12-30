# Utkode Portfolio — Utkarsh Singh

A single-page developer portfolio built as plain HTML/CSS/JavaScript (no framework, no build step required). Features a scroll-scrubbed 360° photo hero, scroll-reveal animations (GSAP + ScrollTrigger), smooth scrolling (Lenis), and a contact form wired for EmailJS.

---

## Project structure

```
utkode-portfolio/
├── index.html               ← main page (all markup)
├── css/
│   └── style.css             ← all styles
├── js/
│   └── main.js                ← all behavior (loader, cursor, hero scrubber, animations, form)
├── assets/
│   ├── hero/                 ← 23 keyed/cropped frames of the 360° turntable photo (f_001.webp … f_023.webp)
│   ├── logo/                 ← Utkode logo (icon-mark.png, logo-full.png, icon-mark-square.png favicon)
│   ├── projects/             ← OmniGen project screenshots
│   └── certificates/         ← 5 real certificate PDFs (HTML5, CSS3, Power BI, R Programming, Generative AI Art)
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

Every asset is referenced with a **relative path** from `index.html` (e.g. `assets/hero/f_001.webp`, `css/style.css`, `js/main.js`), so the folder works no matter where you put it on disk.

---

## How to run it

You have two options — both show the exact same site.

### Option A — Recommended: local dev server (`npm install` + `npm run dev`)

```bash
npm install
npm run dev
```

This starts a static local server (using the [`serve`](https://www.npmjs.com/package/serve) package) at:

```
http://localhost:5173
```

Open that URL in your browser. Using a local server (rather than double-clicking the file) is the more "production-like" way to preview the site and avoids any browser quirks around loading local files directly.

> `npm install` needs an internet connection the first time (to download the `serve` package from the npm registry). After that, `npm run dev` works offline. A `package-lock.json` will be generated automatically the first time you run `npm install` — that's expected and normal, don't worry if you don't see one before running it.

### Option B — No Node.js required: open directly

Just double-click **`index.html`** and it will open in your default browser. No install, no server, no build step. Everything (fonts, animation libraries, the contact-form SDK) loads from CDNs over the internet, and all local assets (photos, PDFs, logo) load via relative paths from the same folder.

If your browser blocks anything when opening via `file://` (rare, but some browsers restrict local file access for certain features), fall back to Option A.

---

## Requirements

- Any modern browser (Chrome, Edge, Firefox, Safari)
- Internet connection at runtime, because the following are loaded from CDNs rather than bundled locally:
  - Google Fonts (Space Grotesk, IBM Plex Sans)
  - GSAP + ScrollTrigger (animation)
  - Lenis (smooth scrolling)
  - EmailJS SDK (contact form)
- Node.js + npm — **only** needed for Option A (the local dev server). Not needed for Option B.

If you need this to run fully offline, you'd need to download and self-host the Google Fonts files and swap the CDN `<script src="https://...">` tags for local copies of gsap.min.js / ScrollTrigger.min.js / lenis.min.js / email.min.js. That's not done here since it wasn't required, but the code doesn't need any other changes to support it.

---

## Contact form setup (EmailJS)

The form is fully built and styled, but sending real emails requires your own free EmailJS account (this can't be pre-configured for you since it needs your credentials):

1. Sign up at **https://www.emailjs.com**
2. Create an **Email Service** (e.g. connect your Gmail).
3. Create an **Email Template** with these fields available to it: `from_name`, `reply_to`, `project_type`, `message`.
4. Copy your **Public Key**, **Service ID**, and **Template ID**.
5. Open `js/main.js` and paste them into the three constants near the top of the file:
   ```js
   const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';
   const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';
   const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
   ```
6. Save, refresh the page, and submit the form to test it.

`.env.example` lists the same three values as a checklist — since this project has no build step, they must be pasted directly into `js/main.js` rather than read from a `.env` file at runtime.

Until you do this, submitting the form shows a friendly message telling the visitor the form isn't active yet, instead of failing silently.

---

## What's real vs. what still needs your input

**Real, already wired in:**
- Your 360° photo turntable hero (extracted and background-removed from your video)
- Your CGPA, LeetCode count, and community description
- The OmniGen project — real screenshots, real stats, real tech stack
- Your Utkode logo (as favicon, navbar mark, and footer lockup)
- Your 5 real certificate PDFs, downloadable from the Certifications section
- Your GitHub and YouTube links
- Your email address

**Still placeholder / needs your input:**
- **LinkedIn** — you sent `https://www.linkedin.com/in/` with no username; update it in `index.html` (search for `linkedin.com/in/`, appears in the footer, the social section, and the contact card)
- **EmailJS keys** — see above
- **Project Two** — currently shows a "coming soon" card; replace it in `index.html` under `<section id="work">` once you have a second project

---

## Editing the content

Everything is in `index.html` as plain markup — search for the section you want (`id="about"`, `id="work"`, `id="skills"`, etc.) and edit the text directly. Styling lives in `css/style.css`, organized by section with comment headers. Behavior (scroll animations, the hero scrubber, the cursor, the form) lives in `js/main.js`.

To swap the hero photo sequence: replace the files in `assets/hero/` keeping the same naming pattern (`f_001.webp` … `f_023.webp`) and update `TOTAL_FRAMES` in `js/main.js` if you add or remove frames.

---

## Browser support

Built and tested against modern evergreen browsers. Uses standard Canvas 2D, CSS Grid, and `backdrop-filter` (with graceful degradation on very old browsers — the blur simply won't apply). Respects `prefers-reduced-motion` by disabling animations for users who have that OS setting on.
