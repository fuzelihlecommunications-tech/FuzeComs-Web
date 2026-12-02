# FuzeComs website

Plain HTML / CSS / JavaScript. No build step, no dependencies (Google Fonts only).

## Run locally
Open the folder in VS Code and use the **Live Server** extension on `index.html`
(or run `python3 -m http.server` in this folder and visit http://localhost:8000).

## Where to edit
- `js/site-config.js` - email, phone, location, social links, form endpoint and **all image paths**.
  Leave a value empty and the site shows a clearly labelled placeholder.
- `css/base.css` - colours, fonts, spacing tokens (brand gradient lives here).
- `css/components.css`, `css/home.css`, `css/pages.css` - components and page styles.
- `js/main.js` - nav, smooth scroll, reveals, cursor, magnetic buttons, page transitions.
- `js/home.js`, `js/work.js`, `js/contact.js` - page-specific behaviour (process, filters, form).

## Before launch
1. Replace `YOUR-DOMAIN` in the `<head>` of each page, `sitemap.xml` and `robots.txt`.
2. Fill in `site-config.js` (contact details, socials, form endpoint e.g. Formspree).
3. Add real images and screenshots (Danko Is Thank You desktop/mobile/UI) and testimonials.
4. Replace `assets/images/og-image.jpg` if you want a different share image.

Motion respects `prefers-reduced-motion`.

## Fonts
Display: **General Sans** (loaded from Fontshare, free). Body: **Helvetica** (Regular 400 / Medium 500 / Bold 700) using the visitor's installed
Helvetica Neue / Helvetica, falling back to Arial. If you own a Helvetica web licence, add `@font-face` rules in `css/base.css` and point `--font-body` at it.

## Colours (css/base.css)
#0F0E0E, #161316, #4B4A4B, #FFFFFF, accents #FE2E4B and #F15A3A.
