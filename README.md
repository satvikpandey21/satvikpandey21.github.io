# Satvik Pandey — Engineering Command Center

A portfolio for a Computer Science & AI student focused on backend and full-stack development. An original, interactive systems sculpture introduces the work; project case studies, evidence, contact details and the résumé remain easy to reach.

## What’s included

- A locally bundled Three.js engineering sculpture connecting an API core, Redis protection, RabbitMQ events, PostgreSQL and advisory AI. The component selector explains each role. An original SVG supplies the WebGL fallback.
- A flagship Sentinel AI showcase with an interactive eight-component request-to-dashboard architecture, plus MedSage AI and Nova Farm / Kisan Setu showcases. All three have expandable engineering case studies.
- Nine keyboard-accessible skill disciplines, with links to project evidence and explicit distinctions between hands-on exposure, foundations and ongoing learning.
- A recruiter overview containing education, internship interests, three projects, core skills, résumé, profiles and direct contact details.
- A searchable Ctrl+K / Cmd+K command palette with arrow-key selection, Enter, Escape, focus containment and focus restoration.
- Dark and light themes, persistent preferences, reduced-motion support, an animation toggle, restrained scroll reveals, subtle magnetic buttons and a section progress indicator.
- Exact Gmail compose action, default email application link, copy with legacy/manual fallbacks, click-to-call, LinkedIn, GitHub and PDF download.
- Semantic landmarks, skip link, focus styles, native dialogs, metadata, structured Person data, a custom favicon and original social preview.

No backend, API key, contact service, tracking script or runtime CDN is used by this portfolio. The projects it describes are separate applications with their own dependencies.

## Stack & requirements

Vanilla HTML, CSS and JavaScript, Vite, Three.js, locally bundled Manrope and IBM Plex Mono fonts. Development checks use ESLint, Playwright and axe-core. Node **22.12+** is required; Node **24** is used by the deployment workflow.

Rollup is deliberately aliased to the official `@rollup/wasm-node` package. This avoids the native Rollup binary blocked by Windows application control on the development machine. The alias and override are recorded in `package.json` and the lockfile; there are no manual patches to `node_modules`.

## Local development

Run these commands from this folder. `npm.cmd` avoids PowerShell execution-policy restrictions on `npm.ps1`; `npm` works in other shells.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open **http://127.0.0.1:5173/**, or the port Vite prints if that port is busy. Use an HTTP server through Vite; opening `index.html` directly does not resolve bundled imports.

## Build & preview

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run preview -- --port 4173 --strictPort
```

Open **http://127.0.0.1:4173/**. Production files are in `dist/`. The build copies the original root-level PDF into `dist/` without modifying its contents. Relative asset paths support both a domain root and GitHub Pages project subdirectories.

## Validation

With Google Chrome installed on Windows:

```powershell
npm.cmd run build
npm.cmd test
```

On CI, Playwright uses its bundled Chromium. On another machine without Chrome, install Chromium and set the same selection used by CI:

```powershell
npx.cmd playwright install chromium
$env:CI = '1'
npm.cmd test
Remove-Item Env:CI
```

The test runner starts a production preview server if one is not already running. Browser checks cover navigation, case studies, skill tabs, dialogs, command actions, Gmail URL, clipboard fallbacks, original PDF bytes, theme persistence, reduced motion, WebGL fallback, actual GPU drawing pauses, accessibility, 320/390/768/1440/1920px layouts and a simulated GitHub Pages subdirectory.

These tests verify the **portfolio**, not the Sentinel or MedSage backends. The Gmail test intercepts the new tab at the browser boundary; it does not log into Gmail or send email. Phone and email-app targets are verified without placing a call or opening a real mail client. Automated accessibility checks supplement, rather than replace, assistive-technology and real-device review.

For visual captures, first keep a production preview running in another terminal:

```powershell
node scripts/visual-qa.mjs
npm.cmd run check:links
```

The visual script uses installed Google Chrome, saves captures in `artifacts/qa/`, and regenerates `public/social-preview.png` from the original SVG. Rebuild after intentionally changing that social asset. The link checker records public HTTP responses in `artifacts/qa/external-links.json`; blocked requests are inconclusive. Playwright traces, results and failure captures are in `test-results/`. These directories are ignored by Git.

See [IMPLEMENTATION-REPORT.md](IMPLEMENTATION-REPORT.md) for the checks actually executed and their results.

## Deploy to free GitHub Pages

This workspace initially had no `.git` directory or configured remote. No repository creation, push or hosted deployment has been performed by this redesign.

1. Create a GitHub repository. The commands below use **`satvikpandey21/PORTFOLIO`** as an example; substitute the actual repository name if different.
2. Upload the source, lockfile, `public/`, `src/`, scripts, tests, config files, root PDF and `.github/workflows/deploy.yml`. Do not upload `node_modules/`, `.tools/` or local test artifacts.
3. In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
4. Push to `main`, or run **Build and deploy portfolio** from the Actions tab. The workflow runs a clean install, lint, build and Chromium tests before publishing `dist/`.

For a new checkout after creating that repository:

```powershell
git init
git add .
git commit -m "Build engineering command center portfolio"
git branch -M main
git remote add origin https://github.com/satvikpandey21/PORTFOLIO.git
git push -u origin main
```

For an existing configured checkout, just commit and `git push origin main`. The example public address is `https://satvikpandey21.github.io/PORTFOLIO/`; this is an expected address, **not a verified deployment**. Branch protection or repository permissions may require the usual pull request process.

`actions/configure-pages` supplies the actual published base URL to the build through `SITE_URL`. The build then emits an absolute Open Graph image URL, `og:url` and canonical link. For another static host, set `SITE_URL` to the final public URL before building and publish `dist/`:

```powershell
$env:SITE_URL = 'https://satvikpandey21.github.io/PORTFOLIO'
npm.cmd run build
Remove-Item Env:SITE_URL
```

Without `SITE_URL`, local builds keep the social image relative and omit a guessed canonical address.

## Project structure

```text
index.html                    Semantic profile, project summaries, dialogs, contact, SEO
src/style.css                 Design system, themes, responsive and motion styles
src/main.js                   Accessible interactions and scene loading
src/scene.js                  Three.js sculpture and rendering lifecycle
src/data.js                   Case studies, skills, architecture roles, contact constants
src/icons.js                  Original SVG icon system
public/                       Favicon, system fallback, original social preview
Satvik-Pandey-Resume.pdf       Preserved original résumé
vite.config.js                Relative paths, pre-rendered case studies, PDF copy, SEO URL
tests/portfolio.spec.js        Browser acceptance and accessibility checks
scripts/                      Visual QA and public-link checks
.github/workflows/deploy.yml   GitHub Pages build, checks and deployment
```

## Update content

- **Projects:** edit the summaries, tags and links in `index.html`, and the corresponding six case study sections in `src/data.js`. Vite pre-renders the case studies into the built HTML, so they remain available without JavaScript. Keep recruiter and command-palette entries consistent when adding a project.
- **Skills:** edit `skills` and `projectNames` in `src/data.js`. Each item has a description, project references and an explicit experience level. Do not replace these with proficiency percentages.
- **Architecture:** edit `architecture` and `systemDescriptions` in `src/data.js`. The flow is a simplified conceptual path; synchronous enforcement and asynchronous publishing are explained in component descriptions.
- **Contact:** keep links in `index.html`, `contacts` in `src/data.js`, Person structured data and the résumé consistent. The public number is intentionally preserved.
- **Résumé:** replace the root PDF using the same filename when a new approved version is ready. Do not remove the phone number. The build copies it automatically.
- **Evidence:** Sentinel’s 421 backend tests, 91.56% coverage, 72 frontend tests and 16 browser scenarios are recorded project results from the existing résumé and repository README. They are not live counts or results from this portfolio’s checks. The phase report has a different snapshot; update wording and sources together when evidence changes.

## Add a professional photograph

No photograph is included. Add a real, approved portrait to `public/images/portrait.webp`, then insert a semantic `<figure>` in the About section with a descriptive `alt`, intrinsic `width`/`height`, `loading="lazy"` and `decoding="async"`. Use a suitably compressed WebP/AVIF image. Keep the profile readable and the sculpture optional; never substitute an invented headshot.

## Add actual project screenshots

No project screenshot files existed in the supplied workspace. All current project graphics are explicitly labeled architecture or workflow illustrations.

Add real, redacted captures to `public/images/`, then add a `<figure>` inside the appropriate project or case study in `index.html`, outside the generated `[data-case]` element:

```html
<figure class="project-screenshot">
  <img src="./images/sentinel-events.webp"
       alt="Actual Sentinel security events screen showing controlled test traffic"
       width="1280" height="800" loading="lazy" decoding="async">
  <figcaption>Actual local demo capture. Sample traffic; private values redacted.</figcaption>
</figure>
```

Use only an existing file, ensure its caption is accurate, and add responsive styling such as `.project-screenshot img { display: block; width: 100%; height: auto; }`. Never include credentials, patient records, tokens, private dashboard addresses or unapproved personal data. Run the build and browser checks after adding media.

## Boundaries

The portfolio presents student project experience. MedSage is an educational prototype and has no clinical validation. Nova Farm’s internal SIH result is a team achievement. Hosted project availability depends on their existing third-party services. LinkedIn may reject automated checks even when an interactive profile link works. Browser QA here uses Chrome/Chromium; Safari, Firefox, physical devices and manual screen-reader testing remain separate review tasks.
