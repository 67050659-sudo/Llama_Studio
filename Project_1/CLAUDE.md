# CLAUDE.md

## Project
A one-page website that advertises the **Keychron Nape Pro**, a wireless
trackball mouse that sits below the keyboard's spacebar. This is a 60-minute
workshop project. Speed and a working live page matter more than polish.

## Deliverables
1. A public GitHub repo.
2. A live page on GitHub Pages or Cloudflare Pages.

## Tech rules
- Plain HTML and CSS only. No frameworks and no build step.
- Everything lives in `index.html`, with an optional `style.css`.
- Use `html { scroll-behavior: smooth; }` for smooth scrolling. No JavaScript is needed.
- Use relative paths for all local files, so the page works on GitHub Pages.
- Keep images in `/images` and keep each file under 500 KB.
- The page must work on mobile (include the viewport meta tag).

## Page structure (keep this order)
1. `#image` – Product image and headline
2. `#details` – Specs
3. `#pros` – Pros
4. `#cons` – Cons
5. `#review` – Review
6. `#buy` – How to buy
7. `#contact` – Contact (always last)

## Navbar
- Sticky at the top.
- Links in order: Image, Details, Pros, Cons, Review, Buy, Contact.
- Each link points to its section with `href="#id"` and scrolls smoothly.
- Use `scroll-margin-top` on sections so the sticky navbar doesn't cover headings.

## Content rules
- Use only facts from the official Keychron page or a cited review. Never invent specs, prices or awards.
- Facts to use:
  - 25mm trackball
  - 6 customizable buttons plus a control dial
  - 2.4 GHz, Bluetooth and USB-C wired
  - ZMK firmware, configured via Keychron Launcher
  - 8-angle placement
  - 135 x 35.4 x 36.7 mm, about 82 g
- Include honest cons: a learning curve, a thumb-operated ball isn't for everyone, and it needs a free strip in front of the keyboard.
- Credit the source of any image that isn't mine.
- The Buy section links to the official Keychron product page.
- Write in a friendly, short-sentence tone and avoid hype words.

## Style
- Font: `system-ui, sans-serif`.
- Colours: white and warm grey backgrounds, one blue accent (#0a58ff).
- Alternate section backgrounds to separate sections.
- Max content width: 800px, centred.

## Workflow (follow in order)
1. **Research:** confirm specs and gather one review source.
2. **Design:** sketch the 7 sections and pick the colours.
3. **CLAUDE.md:** this file.
4. **Plan:** list the tasks before writing code.
5. **Build:** write `index.html` section by section.
6. **Test:** run the checklist below.
7. **Publish:** push to GitHub, then enable Pages.

## Test checklist
- [ ] Every navbar link scrolls to the correct section.
- [ ] Contact is the last section.
- [ ] The image loads, with no broken paths.
- [ ] The Buy link opens the official Keychron page.
- [ ] The page looks fine at phone width.
- [ ] No placeholder text is left (for example `your-email@example.com`).

## Publish
- GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
- Cloudflare Pages: connect the repo, with no build command and the output directory set to `/`.
- Open the live URL in a private window to confirm it works.

## Do not
- Add frameworks, trackers or analytics.
- Hotlink images from other sites. Download them into `/images`.
- Change the section order.