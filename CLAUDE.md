# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the marketing website for **Umqondo Logistics (Pty) Ltd** (branded **UmqondoWethu**) — a South African automotive logistics and dealership support company. It is a static, multi-page site with no build step, package manager, or framework. Each page is plain HTML with a shared stylesheet and JS.

## Running the Site

Serve from the repo root with a server that supports **HTTP Range requests** (required to stream the hero video):

```bash
npx serve            # Node is available; streams video correctly
# then visit the printed URL, e.g. http://localhost:3000/index.html
```

Do **not** use `python3 -m http.server` for previewing: Python's `SimpleHTTPRequestHandler` ignores Range requests, so the hero `<video>` stalls and only its poster image shows. The video is fine — it plays on any real host.

**Live site:** GitHub Pages deploys from the `main` branch root → https://lubelo20.github.io/UmqondoWethu-/

There are no tests, no linting config, and no compilation step.

## Structure

The homepage lives at the repo root; every other page is `site/<name>/index.html`.

| Path | Purpose |
|---|---|
| `index.html` | Homepage — hero (autoplay video), stats band, clients bar, home-images grid, footer |
| `site/services/index.html` | Services — 6-card grid |
| `site/about/index.html` | About — company story, team, "Download Company Profile" |
| `site/gallery/index.html` | Gallery — image/video grid with lightbox |
| `site/events/index.html` | Events — event cards (e.g. Automotive Golf Day) |
| `site/contact/index.html` | Contact — details, WhatsApp CTA, quote form |
| `site/css/style.css` | Shared stylesheet (design tokens + all component styles) |
| `site/js/main.js` | Shared JS (nav, mobile menu, active link, hero video, scroll-reveal, form) |
| `site/logo1-nobg.png` | Logo used in nav/footer (referenced as `../logo1-nobg.png` from subpages) |
| `site/video/video1.mp4` | Hero brand video (H.264, web-optimised) |
| `site/Home.jpeg`, `site/CEO.jpeg`, `site/team.jpeg` | Hero / about imagery |
| `images/home*.{jpeg,JPG}` | Homepage image grid |
| `site/gallery/GalleryIMG/`, `site/events/EventIMG/` | Gallery and event media |
| `site/about/docs/company-profile.pdf` | Company profile (linked from About page) |

Each subpage has its own `css/` and `js/` copy, but they mirror the shared `site/css/style.css` and `site/js/main.js`. **A change to shared behaviour (nav, reveal, form, tokens) must be applied to every page's copy** — there is no single source of truth. Cross-page links are relative (`../about/index.html`, home is `../../index.html`).

## Shared JavaScript behaviours (`site/js/main.js` and per-page copies)

- Nav shadow on scroll (`scrollY > 60`)
- Mobile menu open/close (`#hamburger` / `#mobileClose`)
- Active nav link — matches `data-page` on `<body>` to nav anchors
- **Hero video** — calls `.play()` on load and re-tries on first user interaction, so the video keeps playing even when a browser blocks autoplay (Safari "Never Auto-Play", Low Power Mode)
- Scroll-reveal via `IntersectionObserver` on `.reveal` elements (adds `.in`) — above-the-fold reveal elements briefly appear blank on first paint, which is expected
- Contact form (`submitForm()`) — see below

## Key Design Tokens (`site/css/style.css` `:root`)

```css
--navy:  #0C1B33   /* Primary brand dark */
--red:   #C8102E   /* Accent / CTA colour */
--ink:   #0D0D0D   /* Body text */
--steel: #4A5568   /* Secondary text */
--serif: 'Cormorant Garamond'
--sans:  'Outfit'
--max:   1240px    /* Max content width */
```

Responsive breakpoints live at the bottom of the stylesheet: `1024px`, `768px`, `480px`.

## Business Content Reference

- **Phone:** +27 78 622 3345
- **Email:** info@umqondo.co.za
- **Address:** 5 Carol Court, Lawrence Road, Essenwood, Durban
- **Hours:** Mon–Sat 08:00–18:00
- **Founded:** 2008 (16+ years of service)
- **CEO:** Selby Gumede

## Contact Form

The quote form uses **EmailJS**, but the credentials are placeholders (`YOUR_SERVICE_ID`, `YOUR_TEMPLATE_ID`, `YOUR_PUBLIC_KEY`) in every page's `js/main.js`. Until real EmailJS keys are filled in, submitting shows *"Something went wrong — please call us directly"*; the WhatsApp button and phone/email links still work. To activate it, set the three constants at the top of each `main.js`. Alternatively, replace the `emailjs.send(...)` call with a `mailto:` link or a `fetch()` POST to a form endpoint (Formspree, Netlify Forms, etc.).
