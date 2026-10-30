# Prompt for Claude Code (VS Code)

**How to use:**
1. Create an empty folder `dotdev`, open it in VS Code.
2. Make a `reference/` folder inside it and drop in: the logo, the poster, both portfolio PDFs, `fityzone.html`, exported project images, founder photos, and `PLAN.md` from this folder.
3. Paste everything below the line into Claude Code. If it stops between phases, reply "continue to the next phase".

---

You are building the official website for **DotDev**, a web design + development studio from Beirut founded by **Dana Ghanem** and **Dana Deeb**. It is a studio portfolio: people visit it to see our projects, understand what we do and contact us. **The bar is "fascinating".** Anyone who opens this site should feel they're looking at the best small studio in the region within the first 5 seconds, and stay because the work keeps surprising them. It must also be fast, accessible and flawless on phones. It will be deployed on **Vercel**.

Read `reference/PLAN.md` first. It is the full plan (sitemap, sections, brand, copy, projects). Study `reference/logo.png`, `reference/poster.png` and both portfolio PDFs in `reference/` before you design anything. Match their visual language exactly.

## Stack

- Next.js (latest, App Router) + TypeScript (strict). **Before writing code, read the guides in `node_modules/next/dist/docs/`. This Next.js version may have breaking changes from what you know. Follow its current conventions and heed deprecations.**
- Tailwind CSS v4 with design tokens as CSS variables
- `motion` (motion/react) for UI animation, `gsap` + ScrollTrigger for scroll scenes, `lenis` for smooth scroll
- `next/font/google`: **Anton** (display, uppercase), **Inter Tight** (body/UI), **JetBrains Mono** (code motifs)
- `resend` for the contact form (Server Action), with `RESEND_API_KEY` in env. If the key is missing, fall back to a `mailto:` link.
- `@vercel/analytics`, `@vercel/speed-insights`
- No UI kit. Every component is custom.

## Brand (from the logo and poster)

```
--ink #0A0A0B (bg) · --ink-2 #141416 (surfaces) · --line #26262A
--paper #F5F5F4 (text) · --muted #8A8A93 · --red #FF1744 (the ONLY accent) · --red-glow rgba(255,23,68,.45)
```
- Headlines: Anton, uppercase, tight leading (.88), huge (clamp up to ~14vw on the hero)
- Labels: 11–12px uppercase, letter-spacing .3em, like "DOTDEV — WEB DESIGN + DEVELOPMENT"
- Signature motifs to reuse everywhere: the **outlined browser frame with 3 red dots**, the **red cursor arrow**, the **glowing red database cylinder with `</>`** from the logo, the **short red underline bar** under headings, and **red `/` slashes** between list items
- Subtle film grain over the black background
- Red is the only UI colour on **every** page, case studies included (see Theme lock below).

## Theme lock + professional project presentation (most important rule)

**The whole site stays in the DotDev theme on every page, including every project page:** black `--ink` background, white type, red as the only UI accent, Anton + Inter Tight, the browser-frame / cursor / `</>` motifs, the red underline bar. Projects never restyle the site. A project's own colours appear **only inside its images and mockups**, plus one small palette-swatch row on its case study. Nav, buttons, headings, backgrounds, tags and transitions are always DotDev.

**Make every project look like agency-grade work:**
- **One consistent mockup system for all projects:** the same browser frame (DotDev outline style, 3 red dots), the same phone frame, the same corner radius, shadow, red glow and spacing. Every image sits on DotDev black, so the portfolio reads as one collection.
- **Art-directed images:** hero composition per project (angled 3D browser + phone together, soft red rim light), detail close-ups, full-page scroll previews, clean screen grids. No raw screenshots dropped on the page, no cropped browser chrome, no blurry or stretched images. Export at 2x and keep a uniform aspect ratio per layout slot.
- **Client-facing copy:** each project has a one-line outcome headline ("A skincare brand that sells the ritual, not just the cream"), then *Challenge → What we did → Result/Details*, in short confident sentences written for business owners. No student or classroom wording ("senior project", "assignment", "I learned"); describe the product and the decisions. Keep every fact true; where a credit applies (TechTalks, hackathon), show it as a small neutral line, e.g. "Built with TechTalks" or "IBM Bob 2.0 Hackathon · lablab.ai · 48h", which reads as a credential.
- **Consistent case-study structure and facts strip** (Client · Services · Year · Platform · Stack) for every project, same order, same spacing.
- **Same card design everywhere** (home gallery, /work grid, next-project): mockup image, project name in Anton, service tags in uppercase labels, red "VIEW →" on hover.
- Concept projects follow the exact same standard, with only the small "Concept" tag to tell them apart.

## Content model

Create `content/projects.ts` with a typed `Project` (slug, name, client, type: `"client" | "studio" | "concept"`, services[], year, stack[], role, platform, palette (swatches only, shown inside the case study), outcome, summary, challenge, moves[3], highlights[], images[], credit?). Every page reads from this file.

**Do NOT include Urban Makhzan anywhere.**

### Real projects (use the PDFs and live sites for the details)

**Do not show live links or GitHub links anywhere on the site.** Like professional studio portfolios, each project is presented through high-quality images, device mockups, video and written description, so visitors never need to leave DotDev. The URLs below are only for you to research and screenshot.

1. **D'Avia**: botanical skincare brand + e-commerce. (Reference: https://caredavia.vercel.app) DotDev did the brand, labels, art direction, AI product campaign, site with Routine Finder quiz (4 questions, 1 minute), shop by concern, "a day with D'Avia" routine timeline, waitlist. Products: The Eye Ritual, Golden Hour, Even Light, Clear Remedy, Soft Shield. Palette: gold #B8903F, cream #F3EDE3, blush #EBC9BE, sage #9BB08A, ink #2A2420. Serif display + italic accent. Lines: "Let your skin be seen." / "Care for it. Don't just cover it." Also has a 15s Golden Hour AI product reel. **This is the flagship. Give it the most elaborate case study.**
2. **FITYZONE Badaro**: gym landing page (source in `reference/fityzone.html`, open it and screenshot it with Playwright). The Z's diagonal is the brand device: the hero is a diagonal split (women's mornings above, men's evenings below), schedule tool, spaces gallery, coaches, race-bib membership plans, voices, entry form, FAQ, location. Palette: cobalt #1E3FD8, navy #0A1240, sky #E3E8FF, paper #F4F3EE, sun #F2B33D. Type: Anton + Archivo.
3. **AI Fuel**: IBM Bob 2.0 Hackathon (lablab.ai), built in 48 hours by a team of 2. (Reference: https://trace-ibm-bob.vercel.app) Breaks a request into tasks, estimates how much of your daily AI limit each uses, and plans what fits today (Safe / Low / Critical / Exhausted budget states, credits meter). Dark UI built around one number. Accent orange.
4. **Yalla Eat**: food delivery platform for Aley. Four apps (customer, restaurant, driver, admin) designed in one Figma file, plus a bilingual brand (logo, campaign visuals, delivery bag, rider uniform). Phone OTP/Google sign-up, Cash on Delivery or Whish Money, live tracking. One status-badge system across all apps: Pending, Accepted, Preparing, Ready for pickup, Driver assigned, Picked up, On the way, Delivered, Cancelled, Refunded. Restaurant: 90-second accept timer. Driver: one big button per step. Admin: revenue, delivery zones drawn per village. Palette #FF0D40 #F77F00 #2BB042 #E5EF62 #1A1A2E, Inter on an 8px grid.
5. **Smart DMS**: document workspace (team of 3). Laravel 12, Blade, MySQL, Python, Docker, Railway. Search by content, "Ask from documents" with cited excerpts and page numbers, duplicate detection (cancel / keep both / replace), EN/AR, light/dark, purple for actions and cyan for AI. **Use a before/after drag slider** for the redesign.
6. **DropLink**: blood-donor network for Ain Zhalta, Dmishqiti and Aazounieh (AI for Social Impact, GIZ & DOT Lebanon, team of 5). Register → Request → Match → Alert (WhatsApp, reply YES) → Confirm. Brand identity, Arabic tri-fold brochure, posters ("تبرعك... حياة لغيرك", "One donation. Up to three lives."), 30s Arabic awareness video. Deep red + white. Tools: Jotform, Make.com, Replit, Gemini, WhatsApp.
7. **LoopLebanon**: give & swap marketplace, no money involved. Next.js, TypeScript, Supabase. (Reference: https://looplebanon.vercel.app) AI assistant (Groq behind a secure Next.js route), real-time messaging, trust score, 3-step listing flow. `credit: "Built during the TechTalks internship, team of 6"`.
8. **HealthConnect**: doctor booking with patient and doctor dashboards. React 18, Vite, Tailwind, JWT. Deep teal #006D77, mint #83C5BE, ivory #EDF6F9, coral #E29578, slate #2F3E46. `credit: "Built during the TechTalks internship, team of 5"`.
9. **LU Academate**: Android app, 10 student tools in 1 (GPA, timetable, tasks, notes, past exams, dictionary, professors, 2048 study break). Java, SQLite, MVC. Offline, free, no ads. University blue + yellow.
10. **Spotify log-in/sign-up redesign**: UI study (hierarchy, spacing, inputs, buttons). Before/after.

Use real images from `reference/`. Put optimised copies in `public/work/<slug>/` (WebP/AVIF, `next/image`). Where screenshots are missing, use Playwright to capture the reference sites at 1440×900 and 390×844, full page. Present them in polished browser/phone frames, with angled 3D mockup compositions, close-up crops of details and full-page scrolling previews, so every image looks art-directed.

### Concept projects (`type: "concept"`, show a small "Concept" tag on cards and pages)

Build these mockups **in code** (React components inside browser/phone frames, realistic content, animated) so they need no image files:

- **Saj & Sumac**: Mar Mikhael café QR digital menu (EN/AR toggle with RTL, categories, dish cards, sold-out states, today's special, WhatsApp order). **Also embed a working version on the home page as a live demo inside a phone frame.**
- **Atelier Noor**: handmade jewellery e-commerce landing (gold on black, editorial serif, product spin on drag, Instagram checkout).
- **Cedar Nest**: Ehden guesthouse booking site (snow/summer season toggle that restyles the hero, availability calendar, map, reviews).
- **Smile Lab**: Achrafieh dental clinic (before/after slider, book-a-slot flow, doctor cards).
- **Kahwa Roasters**: specialty coffee subscription (origin map, flavour picker, box builder).
- **Pulse Events**: ticketing (countdown, seat picker, QR ticket wallet).

Never present concepts as paid client work, and don't invent client testimonials, results or numbers.

## Pages

Follow PLAN.md §4–§9 for full section detail. Short version:

- **`/` Home**: preloader (logo cylinder fills red layer by layer, `</>` pops, then slides into the nav, ≤1.2s, skipped on repeat visits) → **hero recreating the poster**: "YOUR / BUSINESS, / BUT ONLINE." slamming in word by word, "ONLINE." in red with a blinking caret. The browser frame draws itself (SVG stroke), the red cursor glides in and clicks, and the frame then plays a crossfading slideshow of real project screens. Services in red slashes, CTAs "See our work" / "Start a project" → velocity-reactive marquee of services → **pinned horizontal-scroll Selected Work** (D'Avia, FITYZONE, AI Fuel, Yalla Eat, Smart DMS, DropLink). Each card enters with a red glow and slight 3D tilt on DotDev black, the screenshot auto-scrolls inside the frame on hover, and the cursor becomes "VIEW →" → honest animated counters → expanding service rows → "Business × Code" split teaser → process line that draws on scroll (Talk, Plan, Design, Build, Launch, Grow) → live digital-menu demo → CTA band → footer.
- **`/work`**: filterable grid (All / Websites / Landing pages / Digital menus / Apps / Branding / Concepts) with animated layout transitions.
- **`/work/[slug]`**: statically generated, no external "visit site" links. DotDev-themed hero (black, Anton title, outcome line, art-directed mockup composition) → facts strip → challenge → 3 moves → big visual moments (parallax, device mockups, before/after slider, video) → small palette + type specimen row → small details → full-width "Next project" hover reveal.
- **`/about`**: the two Danas. Use the story in PLAN.md §7 (Dana Deeb = business track, Dana Ghanem = programming track, Business Computer at the Lebanese University, how they became one team, what "DotDev" means). Interactive **[ BUSINESS ] ● [ CODE ]** toggle: business mode shows brand-board/strategy visuals, code mode shows an editor with typed code, and the middle merges into the logo. Story told in 4 scroll chapters, founder cards with photos (`reference/` or tasteful placeholders), a "why this combo works for you" section, values, CTA. Warm and personal, written to a small-business owner. Keep every fact as stated and invent nothing about the founders.
- **`/services`**: Websites, Landing pages, Digital menus, E-commerce, Branding & visuals, Custom digital solutions. Each has what's included, ideal for, and an example project link. Process, included-in-every-project checklist (domain, Vercel hosting, SEO basics, analytics, 30 days support), FAQ accordion, CTA.
- **`/contact`**: "Let's put your business online." Form (name, business, need chips, optional budget, message) → Server Action → Resend → **dotdevofficial@gmail.com**. Validate with zod and add a honeypot. Beside it: email with Copy + Open in Gmail buttons, WhatsApp, Instagram (placeholders in `content/site.ts`). Success state animates the logo cylinder filling.
- **404**: "This page isn't online. Yet." with the cursor clicking a broken browser frame.

## The "wow" layer (required)

Lenis smooth scroll · custom cursor (red dot → labelled circle) · magnetic buttons · split-text line reveals · red-bar page transitions between routes · film grain · logo cylinder that tilts with the mouse (CSS 3D or a tiny R3F scene, lazy-loaded) · hover auto-scroll in device frames · easter egg (typing "dev" opens a terminal overlay with `whoami`, `ls projects`, `contact`). Everything must feel smooth at 60fps, and nothing may block content.

## Quality bar (check all before you call it done)

- Lighthouse ≥ 95 on Performance, Accessibility, Best Practices and SEO (mobile)
- Full `prefers-reduced-motion` support: animations become simple fades and nothing is hidden behind motion
- Perfect at 360px, 390px, 768px, 1024px, 1440px and 1920px. No horizontal scroll, touch-friendly, the custom cursor turned off on touch screens
- Keyboard navigation, visible focus, semantic landmarks, alt text, colour contrast AA
- Metadata on every page, Open Graph images generated with `next/og` in the poster style (black, Anton, red accent), `sitemap.ts`, `robots.ts`, JSON-LD Organization, favicon from the logo cylinder
- No console errors, `npm run build` and `npm run lint` pass, no unused dependencies
- Content lives in `content/` so we can edit text without touching components

## Process

Work in phases and show me the result (run `npm run dev` and take Playwright screenshots at desktop and mobile) after each one:
1. Setup, tokens, fonts, layout, nav, footer, cursor, smooth scroll
2. Preloader + hero (get this perfect first)
3. Projects data + /work + case-study template
4. Real case studies with assets
5. Concept mockups + live digital-menu demo
6. About, Services, Contact (+ Resend)
7. Transitions, micro-interactions, 404, easter egg
8. SEO, accessibility, performance, mobile polish
9. Vercel deployment: init git, push to a new GitHub repo `dotdev`, give me the steps to import it on Vercel and add `RESEND_API_KEY`

After each phase, critique your own work against "would this fascinate a visitor?" and improve anything that feels generic before moving on.
