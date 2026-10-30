# Prompt for Claude Code (VS Code)

**How to use:**
1. Create an empty folder `dotdev`, open it in VS Code.
2. Make a `reference/` folder inside it and drop in: the logo, the poster, both portfolio PDFs, `fityzone.html`, the `design/` folder from `docs/dotdev/assets/` (your Canva pieces, already exported), exported project images, founder photos, and `PLAN.md` from this folder.
3. Paste everything below the line into Claude Code. If it stops between phases, reply "continue to the next phase".

---

You are building the official website for **DotDev**, a web design + development studio from Beirut founded by **Dana Ghanem** and **Dana Deeb**. It is a studio portfolio: people visit it to see our projects, understand what we do and contact us. **The bar is "fascinating".** DotDev is a **startup**: the site should feel like a sharp, confident new studio with the founders front and centre, not a big agency pretending to be large (no fake stats, client logos or testimonials). Anyone who opens it should be impressed within the first 5 seconds and stay because the work keeps surprising them. It must also be fast, accessible and flawless on phones. It will be deployed on **Vercel**.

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
- **Client-facing copy:** each project has a one-line outcome headline ("A skincare brand that sells the ritual, not just the cream"), then *Challenge → What we did → Result/Details*, in short confident sentences written for business owners. No student or classroom wording ("senior project", "assignment", "I learned"); describe the product and the decisions. Keep every fact true. **Never mention hackathons, internships, courses, training programs, universities or team sizes on any project.** Every project is presented simply as DotDev work.
- **Consistent case-study structure and facts strip** (Client · Services · Year · Platform · Stack) for every project, same order, same spacing.
- **Same card design everywhere** (home gallery, /work grid, next-project): mockup image, project name in Anton, service tags in uppercase labels, red "VIEW →" on hover.
- Concept projects follow the exact same standard, with only the small "Concept" tag to tell them apart.

## Content model

Create `content/projects.ts` with a typed `Project` (slug, name, client, type: `"client" | "studio" | "concept"`, services[], year, stack[], role, platform, palette (swatches only, shown inside the case study), outcome, summary, challenge, moves[3], highlights[], images[]). Every page reads from this file.

**Do NOT include Urban Makhzan anywhere.**

### Real projects (use the PDFs and live sites for the details)

**Do not show live links or GitHub links anywhere on the site.** Like professional studio portfolios, each project is presented through high-quality images, device mockups, video and written description, so visitors never need to leave DotDev. The URLs below are only for you to research and screenshot.

**Do NOT include:** Urban Makhzan, Smart DMS, DropLink, LU Academate, Spotify, AI Fuel, LoopLebanon, HealthConnect.

1. **D'Avia**: botanical skincare brand + e-commerce. **The flagship, and the E-commerce showcase**: show the shop, product pages, bag/cart drawer, Routine Finder and checkout flow, plus the brand, labels, AI product campaign, the Instagram post set (portfolio PDF p.30) and the 15s Golden Hour reel. (Reference: https://caredavia.vercel.app) Site features: Routine Finder quiz (4 questions, 1 minute), shop by concern, "a day with D'Avia" routine timeline, waitlist. Products: The Eye Ritual, Golden Hour, Even Light, Clear Remedy, Soft Shield. Palette: gold #B8903F, cream #F3EDE3, blush #EBC9BE, sage #9BB08A, ink #2A2420. Serif display + italic accent. Lines: "Let your skin be seen." / "Care for it. Don't just cover it." Give it the most elaborate case study.
2. **FITYZONE Badaro**: gym landing page. **The showcase for both Landing pages and UI/UX**, so give it a rich case study: full-page scroll preview, section-by-section breakdown, mobile screens, interaction details and the design system (type, colour, components). Source in `reference/fityzone.html`; open it and screenshot it with Playwright. The Z's diagonal is the brand device: the hero is a diagonal split (women's mornings above, men's evenings below), schedule tool, spaces gallery, coaches, race-bib membership plans, voices, entry form, FAQ, location. Palette: cobalt #1E3FD8, navy #0A1240, sky #E3E8FF, paper #F4F3EE, sun #F2B33D. Type: Anton + Archivo.
3. **Yalla Eat**: food delivery platform for Aley. Four apps (customer, restaurant, driver, admin) designed in one Figma file, plus a bilingual brand (logo, campaign visuals, delivery bag, rider uniform). Phone OTP/Google sign-up, Cash on Delivery or Whish Money, live tracking. One status-badge system across all apps: Pending, Accepted, Preparing, Ready for pickup, Driver assigned, Picked up, On the way, Delivered, Cancelled, Refunded. Restaurant: 90-second accept timer. Driver: one big button per step. Admin: revenue, delivery zones drawn per village. Palette #FF0D40 #F77F00 #2BB042 #E5EF62 #1A1A2E, Inter on an 8px grid.

Use real images from `reference/`. Put optimised copies in `public/work/<slug>/` (WebP/AVIF, `next/image`). Where screenshots are missing, use Playwright to capture the reference sites at 1440×900 and 390×844, full page. Present them in polished browser/phone frames, with angled 3D mockup compositions, close-up crops of details and full-page scrolling previews, so every image looks art-directed.

### Brand worlds (`type: "concept"`, small "Concept" tag on cards and pages)

Five concept brands, each grown from a real print piece in `reference/design/` (exported from Canva). Every case study tells the story **print → screen**: open on the print piece, then a signature transition where the poster/invitation/menu **morphs into the website or app** DotDev built for it. Build the digital side **in code** (React components inside DotDev browser/phone frames, realistic copy, matching each brand's type and colours inside the frame only). Each one needs one memorable effect:

- **Sahel** (Digital menu), from `sahel-menu.jpg`. Mediterranean kitchen QR menu, EN/AR with RTL, sections To Share / From the Grill / Salads / Sweets with the real dishes and prices from the menu, sold-out states, WhatsApp order. Effect: the engraved lemon, fish, olive and bowl illustrations **draw themselves** (SVG stroke) as you scroll. **Also embed a working version on the home page as the live demo inside a phone frame, next to the printed menu.**
- **FORM 27** (Event website + poster), from `form27-poster.jpg`. International Design Festival, Lisbon, 14–18 June 2027, 5 days · 120 speakers · 40 exhibitions. Schedule by day, speakers grid, ticket picker. Effect: the blue block architecture becomes a **3D scroll scene** (CSS 3D or lazy-loaded R3F): you move through the doorways while tiny figures walk past, and red blocks are the clickable days.
- **DRIFT One** (Product launch landing), from `drift-poster.jpg`. Noise-cancelling headphones, 40h battery, $249, available 12 May. Effect: the word **NOISE dissolves into particles** on scroll (canvas), the page goes quiet and white, and the gold line-art headphones draw in. "Turn the City Down." Colour picker, specs, pre-order.
- **Clara & Julien** (Invitations: print + digital), from `wedding-invitation.jpg`. Saturday 18 September 2027, Villa Serena, Lake Como. Effect: an **envelope opens** on load, the villa sketch draws in, the names slide in vertically like the card. Countdown, day schedule, map, RSVP form with meal choice, song requests.
- **Cedar Homes** (Real estate website), from `cedarhomes-poster.jpg`. "Live by the Sea / للإيجار", $1,200/mo, 3 bed, 2 bath, 180 m², parking. Effect: an **interactive floor plan** (use the plan's room sizes): hover a room and its photo fades in through the arched-window frame. EN/AR, book-a-viewing form, QR.

### Design wall (graphic design: invitations, posters, social media, presentations)

Show graphic design as its own service. On `/work` it's the "Print & Social" filter; on the home page it's a masonry strip that drifts slowly sideways. Each piece opens in a full-screen lightbox with brand, format and a one-line description. Use the files in `reference/design/`:

- Posters: `aurelle-poster.jpg` (Aurelle Rose Renewal Serum, "Rooted in Nature."), `form27-poster.jpg`, `drift-poster.jpg`, `cedarhomes-poster.jpg`
- Invitation: `wedding-invitation.jpg` · Menu: `sahel-menu.jpg`
- Brand proposal: `olea-proposal.jpg` · Presentation: `veridian-deck.jpg` (investor deck cover) · Printable: `weekly-planner.jpg` (bilingual weekly planner)
- **Do not use `northlight-ad.jpg`** (it names another studio) unless the user has replaced it with a DotDev version. If they have, use it as DotDev's own ad in the home-page CTA band.
- **Social media posts:** the D'Avia post set from the portfolio PDF, plus build 3-post Instagram sets **in code** for Sahel, DRIFT, FORM 27 and Aurelle, using the poster art and each brand's type. Show each set in a phone frame with an Instagram-style profile grid.

Never present concepts as paid client work, and don't invent client testimonials, results or numbers.

## Pages

Follow PLAN.md §4–§9 for full section detail. Short version:

- **`/` Home**: preloader (logo cylinder fills red layer by layer, `</>` pops, then slides into the nav, ≤1.2s, skipped on repeat visits) → **hero recreating the poster**: "YOUR / BUSINESS, / BUT ONLINE." slamming in word by word, "ONLINE." in red with a blinking caret. The browser frame draws itself (SVG stroke), the red cursor glides in and clicks, and the frame then plays a crossfading slideshow of real project screens. Services in red slashes, CTAs "See our work" / "Start a project" → velocity-reactive marquee of services → **pinned horizontal-scroll Selected Work** (D'Avia, FITYZONE, Yalla Eat, DRIFT One, FORM 27, Clara & Julien). Each card enters with a red glow and slight 3D tilt on DotDev black, the screenshot auto-scrolls inside the frame on hover, and the cursor becomes "VIEW →" → "Why a young studio" (3 honest strengths: work directly with the founders · business + code under one roof · bilingual EN/AR built for Lebanon, plus "Now taking our first clients") → expanding service rows → "Business × Code" split teaser → process line that draws on scroll (Talk, Plan, Design, Build, Launch, Grow) → live Sahel menu demo (phone, next to the printed menu) → design wall (masonry strip of posters, invitation, menu and social posts) → CTA band → footer.
- **`/work`**: filterable grid (All / Websites / Landing pages / UI/UX / E-commerce / Apps / Digital menus / Invitations / Branding / Print & Social): 8 case studies plus the design wall, with animated layout transitions.
- **`/work/[slug]`**: statically generated, no external "visit site" links. DotDev-themed hero (black, Anton title, outcome line, art-directed mockup composition) → facts strip → challenge → 3 moves → big visual moments (parallax, device mockups, print-to-screen morph, video) → small palette + type specimen row → small details → full-width "Next project" hover reveal.
- **`/about`**: the two Danas. Use the story in PLAN.md §7 (Dana Deeb = business track, Dana Ghanem = programming track, Business Computer at the Lebanese University, how they became one team, what "DotDev" means). Interactive **[ BUSINESS ] ● [ CODE ]** toggle: business mode shows brand-board/strategy visuals, code mode shows an editor with typed code, and the middle merges into the logo. Story told in 4 scroll chapters, founder cards with photos (`reference/` or tasteful placeholders), a "why this combo works for you" section, values, CTA. Warm and personal, written to a small-business owner. Keep every fact as stated and invent nothing about the founders.
- **`/services`**: Websites, Landing pages, E-commerce, Digital menus, Branding, Posters & print, Invitations (printed + digital RSVP sites), Social media posts, Presentations, Custom digital solutions. Each has what's included, ideal for, and an example project link. Process, included-in-every-project checklist (domain, Vercel hosting, SEO basics, analytics, 30 days support), FAQ accordion, CTA.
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
5. Brand-world concepts with their effects, live Sahel menu demo, design wall + lightbox
6. About, Services, Contact (+ Resend)
7. Transitions, micro-interactions, 404, easter egg
8. SEO, accessibility, performance, mobile polish
9. Vercel deployment: init git, push to a new GitHub repo `dotdev`, give me the steps to import it on Vercel and add `RESEND_API_KEY`

After each phase, critique your own work against "would this fascinate a visitor?" and improve anything that feels generic before moving on.
