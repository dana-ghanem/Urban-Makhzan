# DotDev Studio Website: Plan

> The plan for **dotdev**, the website for DotDev (web design + development studio, Beirut).
> The build prompt for Claude Code in VS Code is in [`PROMPT.md`](./PROMPT.md).

---

## 1. Goal

> **DotDev is a startup.** The site should feel like a confident, sharp new studio, not a big agency pretending to be large: a focused portfolio (8 case studies + a design wall), no fake stats or client logos, and the founders front and centre.

A portfolio site for the studio that does three things:

1. **Impresses people in the first 5 seconds.** The hero should feel like a product launch.
2. **Shows the work.** Each project gets its own case-study page with real visuals and motion.
3. **Turns visitors into clients.** Every page leads to a clear "Start a project" action that goes to **dotdevofficial@gmail.com**.

**Audience:** small and growing businesses in Lebanon and the region, such as restaurants, cafés, clinics, gyms, beauty brands, shops and startups. These are owners who know they need to be online but don't know where to start.

**Positioning line:** *Your business, but online.*

---

## 2. Brand system (taken from your poster and logo)

| Token | Value | Use |
|---|---|---|
| `--ink` | `#0A0A0B` | Page background |
| `--ink-2` | `#141416` | Cards, raised surfaces |
| `--line` | `#26262A` | Hairlines, browser-frame outlines |
| `--paper` | `#F5F5F4` | Primary text, white type |
| `--muted` | `#8A8A93` | Secondary text |
| `--red` | `#FF1744` | The single accent: "ONLINE.", cursor, dots, CTAs, glow |
| `--red-glow` | `rgba(255,23,68,.45)` | Glow around the logo cylinder |

- **Display type:** a heavy condensed sans in uppercase, like the poster (**Anton**, or *Bebas Neue Pro* / *Druk* if licensed).
- **Body/UI type:** **Inter Tight** or **Geist**, which match the "Websites / Landing pages" line on the poster.
- **Labels:** small uppercase text, letter-spacing `.3em`, like "WEB DESIGN | DEVELOPMENT" and "DOTDEV — WEB DESIGN + DEVELOPMENT".
- **Mono:** **JetBrains Mono** for the `</>` code motifs.
- **Signature motifs** (use them across the site):
  - The **browser frame outline** with three red dots and the red **cursor arrow** from the poster
  - The **red database cylinder with `</>`** from the logo, which glows
  - The **short red underline bar** (70×6px) under headings
  - **Red slashes** `/` as separators between services
- **Theme lock:** the whole site, including every project page, stays DotDev: black, white, red, Anton + Inter Tight, the frame/cursor/`</>` motifs. A project's own colours only appear inside its images and mockups, plus one small palette row in its case study.
- **No hackathons, internships or courses:** never mention them anywhere on the site. Every project is presented simply as DotDev work.
- **Professional project presentation:** one consistent mockup system (same browser + phone frames, radius, shadow, red glow) for every project; art-directed hero compositions, detail close-ups and full-page previews instead of raw screenshots; client-facing copy (outcome headline → challenge → what we did → details) with no student wording; the same facts strip and card design everywhere. Concepts meet the same standard.

---

## 3. Sitemap

```
/                       Home
/work                   All projects (filterable)
/work/[slug]            Case study page (one per project)
/services               Services + process + packages
/about                  The two Danas: founders' story
/contact                Start a project
404                     Custom "page not found... yet" page
```

---

## 4. Home page, section by section

1. **Preloader (≤1.2s, skippable).** The logo cylinder fills red layer by layer, `</>` pops in, and then it slides into the nav logo position.
2. **Hero.** "YOUR / BUSINESS, / BUT **ONLINE.**" Each word slams in, staggered. "ONLINE." is red with a blinking caret. The browser frame below **draws itself** (SVG stroke animation), the red cursor glides in and *clicks*, and the frame then **fills with a live slideshow of real project screens** (D'Avia → FITYZONE → DRIFT → FORM 27 → Sahel). Below that are the services in red slashes and two buttons: **See our work** and **Start a project**.
3. **Marquee strip.** "WEBSITES / LANDING PAGES / DIGITAL MENUS / E-COMMERCE / BRANDING / CUSTOM SOLUTIONS /" scrolls endlessly and speeds up with scroll velocity.
4. **Selected work (the "wow" section).** A pinned, horizontal-scroll gallery of 6 flagship projects. Each card is a large browser or phone mockup on DotDev black that enters with a red glow and a slight 3D tilt. On hover the screenshot auto-scrolls inside the frame, like a real page, and the custom cursor turns into "VIEW →".
5. **Why a young studio.** No inflated stats. Instead, three honest startup strengths: *You work directly with the founders* · *Business thinking + code under one roof* · *Bilingual EN/AR, built for Lebanon*. A small line: "Now taking our first clients. Founding-client spots are limited."
6. **Services teaser.** Four big rows (Websites, Landing pages, Digital menus, Custom digital solutions). On hover each row expands and shows a mini preview.
7. **Why a business + code studio.** The founders' combo in one short line with a split-screen visual: business on one side, code on the other, meeting in the middle at the red dot. Links to /about.
8. **Process.** Talk → Plan → Design → Build → Launch → Grow. A red line draws down the page as you scroll.
9. **Live demo: the Sahel digital menu.** An interactive phone mockup visitors can actually tap through, next to the printed menu it came from. This shows a service instead of describing it.
9b. **Design wall.** A masonry strip of posters, the wedding invitation, the menu and social posts, drifting slowly sideways, each opening in a lightbox.
10. **CTA band.** "Got a business that isn't online yet?" with a button that has a magnetic hover, plus the email with a copy button.
11. **Footer.** Logo, nav, email, Instagram/WhatsApp, "Made in Beirut", ©.

---

## 5. Projects

**Not included:** Urban Makhzan, Smart DMS, DropLink, LU Academate, and anything from hackathons or internships.

The idea: **"Brand worlds."** Each project is a full brand that DotDev took from print to screen. A visitor sees a poster or invitation and then the website or app that brings it to life, so one project shows several services at once.

### Real projects (3)

| # | Project | Services shown | Why it's strong |
|---|---|---|---|
| 1 | **D'Avia**: botanical skincare | E-commerce · Branding · Social media · AI product visuals | The flagship. Shop, product pages, cart, Routine Finder quiz, "a day with D'Avia" timeline, full product campaign, Instagram post set, 15s Golden Hour reel. |
| 2 | **FITYZONE Badaro**: gym | Landing page · UI/UX | Diagonal-split hero (women's mornings above / men's evenings below), schedule tool, race-bib membership plans, cobalt poster type. |
| 3 | **Yalla Eat**: food delivery, Aley | Apps · Brand · Design system | Customer, restaurant, driver and admin apps, a shared status-badge system, bilingual brand, rider uniform, campaign visuals. |

### Brand worlds (5 concepts, each grown from a Canva piece)

The print piece is real design from the Canva file (`assets/design/`). DotDev then builds the digital side in code, with an idea in each that people will remember.

| # | Brand | Print piece | Digital piece | The "wow" idea |
|---|---|---|---|---|
| C1 | **Sahel**: Mediterranean kitchen | Printed menu | QR digital menu, EN/AR | The engraved lemon, fish and olive illustrations **draw themselves** line by line as you scroll. Tap a dish to see it up close. This also powers the **live menu demo on the home page**. |
| C2 | **FORM 27**: design festival, Lisbon | Festival poster | Event website + tickets | The blue block architecture from the poster becomes a **3D scroll scene**: you move through the doorways while tiny people walk past. Schedule, speakers, ticket picker. |
| C3 | **DRIFT One**: noise-cancelling headphones | Launch poster | Product launch page | The word **NOISE dissolves into particles** as you scroll, the page goes quiet and white, and the headphones appear. "Turn the City Down." Specs, colour picker, pre-order. |
| C4 | **Clara & Julien**: wedding, Lake Como | Wedding invitation | Digital invitation + RSVP site | An **envelope opens** on load, the villa sketch draws in, the names slide in vertically like the card. Countdown, schedule, map, RSVP form, guest song requests. |
| C5 | **Cedar Homes**: "Live by the Sea" | Bilingual rental poster | Property listing website | An **interactive floor plan**: hover a room and its photo fades in through the arched windows. EN/AR, price, features, book-a-viewing, QR. |

### Design wall: invitations, posters, social media, presentations

A dedicated section (`/work` filter "Print & Social", plus a masonry "Design wall" strip on the home page) showing graphic design as its own service:

- **Posters:** Aurelle Rose Renewal Serum, FORM 27, DRIFT "Noise", Cedar Homes "Live by the Sea"
- **Invitations:** Clara & Julien wedding invitation
- **Menus:** Sahel
- **Brand proposals & presentations:** Olea Market brand identity proposal, Veridian investor deck cover
- **Printables:** bilingual "This Week / هذا الأسبوع" planner
- **Social media posts:** D'Avia post set (from the portfolio PDF), plus Instagram sets that Claude Code builds in code for Sahel, DRIFT, FORM 27 and Aurelle (3 posts each, using the poster art and each brand's type), shown inside a phone Instagram-grid mockup

Each item opens in a full-screen lightbox with a one-line description, its format (A3 poster, 1080×1080 post, A5 invitation…) and the brand it belongs to.

**Two Canva pieces to fix before using them:**
- The **"Don't blend in. Stand out."** ad (`northlight-ad.jpg`) advertises another studio name, *northlight.studio*. It fits DotDev perfectly, so in Canva change the orange cup to DotDev red (#FF1744) and the text to *dotdev*. Then it becomes **DotDev's own ad** and can sit on the home page CTA. Until then, leave it out.
- The **Olea Market proposal** is signed *Atelier Nord / ateliernord.com*. Change it to DotDev in Canva before showing it.

**Total:** 8 case studies (3 real + 5 brand-world concepts) + the design wall. Concepts keep a small `Concept` tag.

---

## 6. Case study page template (`/work/[slug]`)

No "Visit live site" buttons. Each page shows the work itself: big screenshots, device mockups, video and a short description.

1. DotDev-themed hero (black, Anton): project name, one-line outcome, tags, art-directed mockup composition.
2. Facts strip, same on every project: Client · Services · Year · Platform · Stack.
3. **The challenge:** 2–3 sentences in plain words.
4. **What we did:** 3 numbered moves.
5. Big visual moments: parallax screenshots, device mockups, print-to-screen transition (poster morphs into the website), video (D'Avia reel).
6. A small row of the project's palette swatches and type specimen (the only place its colours appear outside the images).
7. "Small details" section, like in your portfolio PDF.
8. Next project → a full-width hover reveal that leads into the next case study.

---

## 7. About page: the two Danas

**Structure:** split-screen hero → story in 4 chapters (scroll-told) → the combo → values → CTA.

**Draft story copy** (edit the facts so they are 100% true):

> **Two Danas, one dot.**
>
> We met in our first year of Business Computer at the Lebanese University (Faculty of Technology, Aabey). Same name, same major, same seat near the back of the room, and people mixed us up for a whole semester. Eventually we stopped correcting them and started working together.
>
> Halfway through the degree, the major split in two. **Dana Deeb** took the **business track**: markets, branding, how customers decide, what makes a small shop grow. **Dana Ghanem** took the **programming track**: Figma, React, Next.js, databases, and the nights it takes to make something work.
>
> We kept noticing the same thing. Business people had great ideas and no idea how to get them online. Developers built beautiful things that nobody ended up buying. We were sitting on both halves.
>
> So we started working as one team. One of us figures out who the business is for, what it should say and how it should feel. The other turns that into a site, a brand and a product people actually use. Project after project, it stopped feeling like two friends helping each other out. It was a studio.
>
> **DotDev** is that studio. The *dot* is where your business starts online. The *dev* is everything we build to get it there.
>
> **Why the combo works for you:**
> - One of us asks *"who's buying, and why?"* before a single pixel is drawn.
> - The other makes sure the answer actually ships: fast, bilingual and built to last.
> - You talk to two people who understand both your business and the code, instead of an agency, a freelancer and a translator in between.

**Founder cards:**
- **Dana Deeb**: Co-founder · Business & Brand Strategy. *(Add her photo, her strengths and a one-line quote in her own words.)*
- **Dana Ghanem**: Co-founder · Design & Development. UI/UX + full-stack (React, Next.js, Laravel, Android).

**Interactive idea:** a toggle at the top: **[ BUSINESS ] ● [ CODE ]**. Flip it and the whole hero switches between a spreadsheet/brand-board look and a code-editor look. In the middle position both merge into the DotDev logo.

---

## 8. Services page

- **Websites:** multi-page business sites, EN/AR, CMS-ready.
- **Landing pages:** one page, one goal (launches, campaigns, gyms, events).
- **Digital menus:** QR menus that are quick to update, bilingual, with no app to install.
- **E-commerce:** small catalogues, WhatsApp/Cash-on-Delivery/Whish checkout.
- **Branding:** logo, palette, brand guidelines, packaging, brand proposals.
- **Posters & print:** launch posters, menus, flyers, brochures, rental and event posters.
- **Invitations:** wedding, engagement and event invitations, printed and digital (with an RSVP site).
- **Social media posts:** Instagram grids, stories and campaign sets that look like one brand.
- **Presentations:** investor decks, company profiles, proposals.
- **Custom digital solutions:** dashboards, booking systems, internal tools, AI features.

Plus: process timeline, "what's included" checklist (domain, hosting on Vercel, SEO basics, analytics, 30 days of support), FAQ, and a CTA. *(Prices are optional. "Starting from" works well locally if you're comfortable sharing them.)*

---

## 9. Contact

- Big headline: **"Let's put your business online."**
- Form: name, business name, what you need (chips: Website / Landing page / Digital menu / E-commerce / Branding / Something else), budget range (optional), message.
- Sends to **dotdevofficial@gmail.com** via **Resend** (free tier) through a Next.js Server Action, falling back to `mailto:`.
- Next to it: the email with **Copy** and **Open in Gmail** buttons, WhatsApp button, Instagram, "Based in Beirut, working everywhere".
- Success state: the logo cylinder fills up and the message reads "Got it. We'll reply within 24 hours."

---

## 10. "Wow" layer (what makes people stop scrolling)

- Smooth scrolling (Lenis) and scroll-linked animation (GSAP ScrollTrigger or Motion)
- Custom cursor: a red dot that grows into a labelled circle over links and projects ("VIEW", "OPEN", "COPY")
- Magnetic buttons
- Text that reveals line by line on scroll (split text)
- Pinned horizontal project gallery
- Screenshots that auto-scroll inside device frames on hover
- Page transitions: a red bar wipes across the screen between routes
- Subtle film grain on the black background
- The logo cylinder in light 3D (CSS 3D or a tiny React Three Fiber scene) that tilts with the mouse
- Easter egg: the Konami code or typing "dev" turns the site into a terminal view
- **And all of it still fast:** Lighthouse 95+, `prefers-reduced-motion` respected, works perfectly on phones

---

## 11. Tech stack

- **Next.js (latest, App Router) + TypeScript**
- **Tailwind CSS v4**
- **Motion** (`motion/react`) for UI animation, **GSAP + ScrollTrigger** for scroll scenes, **Lenis** for smooth scroll
- `next/font` for Anton / Inter Tight / JetBrains Mono
- Project content in typed data files (`/content/projects.ts`), so adding a project means adding one object
- **Resend** for the contact form
- **Vercel** for hosting + Vercel Analytics + Speed Insights
- SEO: metadata per page, Open Graph images (generated with `next/og` in the poster style), sitemap, robots, JSON-LD `Organization`

---

## 12. Assets to collect before you start

Create a new folder (e.g. `~/dotdev`) and put these in `reference/`:

- [ ] `logo.png` (the DotDev logo) and `poster.png` (the "Your business, but online" poster)
- [ ] Both portfolio PDFs
- [ ] `fityzone.html` (the FITYZONE landing page)
- [ ] Export from the PDFs, or screenshot, the images for each project: D'Avia campaign + product shots, Yalla Eat screens + brand, D'Avia social posts, FITYZONE (screenshot every section of the HTML)
- [x] The Canva pieces, already exported for you in [`assets/design/`](./assets/design/). Copy that folder into `reference/design/`. (Fix the two pieces noted in §5 first.)
- [ ] Photos of both founders (same style: black background, side light)
- [ ] Instagram and WhatsApp links for DotDev
- [ ] A Vercel account and a Resend API key

Claude Code can also take fresh screenshots of the live sites itself with Playwright (D'Avia), just to get images. **The site never links visitors out to live projects.** Like pro studio sites, each case study tells the full story with images, mockups, video and text, so visitors stay on DotDev.

---

## 13. Build order (what Claude Code does, in phases)

1. Set up the project, design tokens, fonts, layout, nav, footer, custom cursor, smooth scroll
2. Home hero + preloader (the most important 5 seconds, so get it perfect first)
3. Projects data + `/work` grid + case-study template
4. Fill each real case study with assets
5. Build the brand-world concepts (code mockups + effects), the live Sahel menu demo and the design wall
6. About (the two Danas), Services, Contact (+ Resend)
7. Page transitions, micro-interactions, 404, easter egg
8. SEO, OG images, accessibility pass, performance pass, mobile pass
9. Deploy to Vercel and connect the domain (e.g. `dotdev.studio` / `dotdev.lb`)
