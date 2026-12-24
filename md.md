# reru — Site Design Rules

> **Source of truth for all visual design decisions on the reru marketing site.**
> If a change conflicts with this file, update this file first (or with the same commit).
> Always re-read the touched component file before editing — the working tree changes
> frequently and may differ from older notes, summaries, or screenshots.
>
> Scope: the Next.js site at the repo root (`app/`, `components/landing/`, `components/ui/`).

---

## 1. Design principles

1. **Technical, precise — in both themes.** The site follows the OS color scheme live (inline script in `app/layout.tsx` toggles `.dark` from `prefers-color-scheme`, pre-paint, both directions): white ground in light, deep blue-black `#05070D` in dark. Hairline rules, dotted motifs, tabular numbers. Nothing rounded-and-bouncy unless explicitly listed as an exception.
2. **One framed column below the hero.** Everything under the hero lives inside a centered `max-w-6xl` column with continuous light side borders; the hero is the only full-bleed section.
3. **Brand blue is the only accent.** `#0052FF` for interactive/active/emphasis. No second accent hue (no orange/green gradients, even if a reference screenshot uses them).
4. **Dotted, not solid, for decorative structure.** Grid lines, chart grids, and illustration strokes are dotted. Solid hairlines are reserved for the page frame and a few specified bands.
5. **Scroll is the animation engine.** Reveals, the pinned warmup scene, and gradient masks do the storytelling. Every animation must have a `prefers-reduced-motion` path to the final state.
6. **Sharp corners by default.** `border-radius: 0` everywhere unless an exception is listed in §8.

## 2. Page architecture & section order

Current flow (`app/page.tsx`):

| # | Section | File | Notes |
|---|---------|------|-------|
| — | Header | `components/landing/site-header.tsx` | Sticky, full-width white (see §10) |
| 1 | Hero (`#solutions`) | `hero.tsx` + `rod-background.tsx` | Full-bleed, **outside** the frame |
| 2 | Warmup feature | `warmup-feature-section.tsx` | Pinned scene on `lg` (see §12) |
| 3 | Verify in action (`#verify-action`) | `verify-action-section.tsx` | Centered email-check demo (heading, white input bar, privacy note) |
| 4 | Spam checker | `spam-check-section.tsx` | Card with test-address copy row |
| 5 | Verify (`#verify`) | `email-verifier-section.tsx` | Stats band + solutions bento + pricing + platform features |
| 6 | FAQ (`#faq`) | `faq-section.tsx` | Left header/Ask-AI, right accordion |
| 7 | Start free trial CTA | `start-trial-section.tsx` | Centered “Not sure? Start free trial” signup link + subheader after FAQ |
| 8 | Pricing band (`#pricing`) | `validate-offer-heading.tsx` | Empty spacer band (footer art bleeds through it) |
| 9 | Footer | `components/ui/footer-01.tsx` | Stub: brand, blurb, subscribe, socials |

Global overlays: `LoadingScreen` (in `app/layout.tsx`), `ScrollReveal` (mounted last in `app/page.tsx`).

Orphaned/experimental files exist in `components/landing/` (API block, other bento sections, etc.).
They are **not** in the flow; do not wire them in without an explicit request.

## 3. The frame (below-hero column)

- Wrapper stack in `app/page.tsx`:
  - Outer: `relative bg-white` — full-width white layer. **No transparency behind the frame**: outside the side borders must be solid `#FFFFFF`, never the hero rod artwork showing through.
  - Inner: `relative mx-auto w-full max-w-6xl border-x border-black/10`.
- The same pattern wraps the footer separately (so the footer background is contained to the column and cannot overflow sideways).
- Inner sections use their own `mx-auto w-full max-w-6xl px-5 sm:px-8 md:px-10` containers — visually flush with the frame; their padding keeps content inset from the frame lines.
- The warmup section’s inner container is `max-w-[1860px]` (larger than the frame) — the frame still caps its rendered width. Keep this in mind before changing it.

## 4. Layout & spacing

- **Container:** `max-w-6xl` (1152px), padding `px-5 sm:px-8 md:px-10`.
- **Section vertical rhythm:** currently `py-16 sm:py-20 md:py-24` base, increased for major sections:
  - Verify section: `pt-24 pb-16 sm:pt-28 sm:pb-20 md:pt-36 md:pb-24`
  - FAQ section: `py-24 sm:py-28 md:py-36`
  - Internal blocks (solutions, pricing, platform features): `pt-20 sm:pt-24 md:pt-32` / `mt-20 sm:mt-24 md:mt-32`
- **Grid gaps:** cards `gap-3` (12px) base; platform grid `lg:gap-5` (20px) with `lg:p-5` (20px) inset.
- **Anchor offset:** anchored sections use `scroll-mt-10` (FAQ, pricing) so the sticky header never covers section tops.
- Breakpoints: `sm` 640, `md` 768, `lg` 1024, `xl` 1280. Pinned/scroll-driven scenes are `lg`-only; below `lg` everything renders in its final state in normal flow.

## 5. Color palette

| Token / hex | Usage |
|---|---|
| `#FFFFFF` / `#05070D` | Page ground everywhere (hero veil, below-hero column, footer) in light / dark; `--background` in `:root` / `.dark`. Every light utility on page surfaces pairs with a `dark:` counterpart (cards `#F4F4F5` ↔ `#171717`, text `black/*` ↔ `white/*`, borders `black/10–25` ↔ `white/10–25`); dotted inline styles use `var(--dot-line)` / `var(--dot-line-strong)`, scroll fills `var(--heading-fill)` / `var(--heading-rest)` |
| `#0052FF` | **Brand blue** — primary buttons, active states, links, icon accents, hover fills, featured/gradient panels |
| Deep navy scale `#010b26 → #00349e → #0052FF → #2e72ff → #7aa5ff` | Chart-panel gradient (deep blue at top, brand blue mid, light tint at bottom) — the only dark/blue block on the white page |
| `#ffffff → #eaf1ff → #c9dcff → #7aa5ff → #0052ff` | Spam-panel gradient: fades from white at the top (blending into the page) into brand blue at the bottom; top text black, lower text white |
| `#F4F4F5` | Standard card grey (bento cards, warmup cards, FAQ inactive rows, platform feature cards, pricing cards, verify form/result card) |
| `#EAF1FF` | “Available Soon” bento card tint |
| `#0052FF/6%` | Open FAQ row tint |
| Pure black `#000` | Primary CTA segments (white text), warmup number chips (white text) |
| Black text ladder | `black` (primary), `black/85` (answers on hover), `black/60` (body secondary), `black/55` (muted), `black/45` (captions/labels), `black/35–40` (tertiary). White text only on blue/black segments |
| Hairlines | `black/10` frame + section rules, `black/15` stats band + button borders, `black/20` dotted grid lines, `white/15–25` dashed chart grid (on the blue chart panel) |

Rules:
- Blue is **the** accent. `WhatsApp-green`/orange from reference screenshots must be translated to `#0052FF`.
- Text on blue/black segments is always white; text on the white page and light-grey cards is always black.
- Do not introduce new hues. Additional tints must be derived from `#0052FF` or the white-opacity ladder.

## 6. Borders

- **Page frame:** `border-x border-black/10` — solid, continuous, full height of the below-hero column (including through the footer wrap).
- **Stats band:** gradient band (`#F2F2F2`→white / dark `#0D0F14`→`#05070D`) bleeding frame-edge to frame-edge, per-stat vertical line segments with dot-and-rule crossing rows and a closing right edge; dotted rule at the band bottom (home verify + validator page).
- **Dotted borders (decorative structure):**
  - Platform-features grid: paired parallel dotted lines (`border-dotted border-black/20` segments rendered as fine dot spans) — double horizontals at top/middle/bottom and double verticals between columns, overshooting intersections at uneven lengths, extending to the frame borders.
  - Warmup chart panel: dashed grid (`border-dashed white/15–25`, on the blue panel).
  - Spam-check backdrop: dashed frame lines `black/20` (outer on the page, inner on the white-to-blue panel).
- **No-border zones:**
  - FAQ rows: **no borders at all** — rows are separated by background blocks (`#F4F4F5` closed, `#0052FF/6%` open) and a 4px gap (`space-y-1`).
  - Cards generally: bento/platform/warmup cards have **no border strokes**; separation comes from gaps and background steps.
- **Sharp corners:** `rounded-none` is the default (the shared `Button` is `rounded-none`). No rounded cards/panels/buttons unless listed in §8 exceptions.

## 7. Typography

| Font | Role | Where |
|---|---|---|
| **Manrope** (`--font-manrope`, 400–700) | All display/headings | Hero h1, section h2s (`text-3xl sm:text-4xl md:text-5xl`), bento titles, FAQ “FAQ” at `text-5xl sm:text-6xl` |
| **Mona Sans** (`--font-mona-sans`) | Default body (`font-sans` on `<body>`/html) | Everything without an explicit font |
| **Geist** (next/font/google, local to section) | Verify-section body copy | `email-verifier-section.tsx` container; start-trial CTA buttons in `start-trial-section.tsx` |
| **Geist Serif** (`geist/font/serif`, Vercel `geist` package) | Validator-bento accuracy figure only | Bottom-right brand-blue `97%` figure in the validator-bento stat card (no label) — nowhere else |
| **Overused Grotesk** (`--font-overused-grotesk`, variable 200–900) | Buttons/CTAs, footer | Hero buttons, header Get Started, footer, CTA segments |
| **Inter** (`next/font/google` in `pricing-section.tsx`, weights 400/500) | Pricing numbers only | Price total + slider values on `/pricing` |
| **Heming** (`--font-heming`) | Wordmark only | Header logo, footer logo, large footer wordmark — never for body/headings |
| **JetBrains Mono** (`--font-jetbrains-mono`) | Loaded globally; the `--font-mono` token stack still resolves to system mono — treat mono text as generic `font-mono` unless a component loads its own |
| **Chivo Mono** (next/font, local) | Platform feature titles (uppercase, regular) + Ask-AI button label | `platform-features.tsx`, `faq-section.tsx` |
| **Archivo Narrow** (next/font, local) | Warmup chart labels, stats labels, small labels, validator-bento bodies — always uppercase | `warmup-feature-section.tsx` chart panel labels (`text-[11px]` uppercase), `email-verifier-section.tsx` stats, `app/products/validator/page.tsx` eyebrows, `validator-bento.tsx` card bodies (`text-[15px]` uppercase), `checker-bento.tsx` card bodies, `app/products/checker/page.tsx` flow diagram + step descriptions — never in `app/pricing/page.tsx` |
Type rules:
- Headings: Manrope medium, `tracking-tight`, sentence case (except where uppercase is specified).
- Stats numbers: Manrope medium `text-[1.75rem] sm:text-3xl` with `NumberTicker`; labels `text-sm sm:text-base text-black/45`.
- Eyebrow/labels: `text-[11px]` uppercase `tracking-[0.16em–0.22em]`.
- Body copy: `text-sm`–`text-base`, `leading-relaxed`, black/55–60.
- **Archivo Narrow is banned in the pricing section** (explicit user rule), used only for small labels, and its text is always uppercase. Chivo Mono is used only where listed above. Do not add new font families without updating this file.

## 8. Border radius exceptions (exhaustive)

Everything is square (`rounded-none`) except:

- Platform featured intro card: `rounded-[18px]` (user-added).
- Spam-check dashed backdrop circles: `rounded-full` (decorative rings).
- Ask-AI pill **icons**: white `rounded-full` discs (logo chips) — the pill bar itself is now sharp/segmented (no outer rounding).
- Shared `Button` primitive: `rounded-none` in all sizes.

Any new rounded element must be added here first.

## 9. Buttons & segmented controls

Canonical pattern (from the “Explore the dashboard” reference, adapted): **two detached segments with a 3px gap** — black text segment (white text) + blue square arrow segment (white arrow). On blue panels the text segment is white (black text).

- Header Get Started: `h-7`, brand blue (white text), Overused Grotesk 13px normal, white up-right arrow.
- Reach us (FAQ): `h-7` segments, 3px gap, black text segment (white text, light-blue arrow) + blue arrow square; letter-spacing `0.06em` at 28px height.
- Warmup dashboard bar: black text segment (`p-2`, equal x/y padding) + blue arrow square, flush to panel bottom-right corner.
- Spam-check actions: white field with black Copy segment flush inside; “Check Status” white segment (on the blue panel) + blue arrow.
- Hero buttons (pre-existing pattern): black (`bg-black text-white`, white arrow) and blue (`bg-[#0052ff] text-white`) `h-9 sm:h-10`, Overused Grotesk `text-sm sm:text-base font-normal`, blue bookend tick (`-right-3 w-1.5`) on trailing edge, up-right arrow that slides on hover. **Talk to us** (checker hero) has no arrow. Hero buttons reveal via GSAP (see §12) — do not add `opacity-0` to any other buttons.
- Icon-only controls must carry `aria-label`; text buttons must not have `aria-label` that differs from visible text.
- Hover states: background fills to `#0052FF` with text to white (cards, FAQ rows); arrows nudge diagonally (`translate-x-0.5 -translate-y-0.5`) unless explicitly static.

## 10. Header & footer

**Header** (`site-header.tsx`):
- Sticky top, `z-50`, full-width white with `border-b border-black/10` in light / brand blue `#0052FF` in dark, height `2.2rem` (35px) — the hero’s negative top margin (`-mt-[2.2rem]`) is coupled to this height; change both together.
- Inner: centered `max-w-6xl` grid `1fr auto 1fr` — logo left (Heming “reru”, black), nav **centered**, actions right.
- Nav links: `text-[0.8rem] font-medium text-black/60`, hover black, followed by a **brand-blue `+`** (`aria-hidden`) only where a dropdown panel exists (Products, Resources); Pricing is a plain link with no `+`.
- Right: blue Get Started button (see §9) + mobile menu toggle (`md:hidden`).
- Mobile menu: white panel, top hairline `black/10`, links with blue `+` suffixes. Desktop mega-dropdown: solid grey panel (`#F4F4F5` light / `#111113` dark — opaque everywhere, no glass/translucency), black text; Resources panel carries a right status column (Validator API / Spam Checker API / Platform rows + View Status).
- Header is hidden until the loader finishes (`opacity-0` via hero’s injected style) — do not break the `[data-site-header]` / `[data-site-logo]` selectors used by the loader/hero.

**Footer** (`components/ui/footer-01.tsx`, stub by design):
- Brand (Heming) + one-line blurb + subscribe form + socials. No link columns/legal bar unless requested.
- Rod artwork is contained to a masked strip at the footer’s bottom edge (white wash over it); it never bleeds above the footer. The empty pricing band above is a spacer.
- Email input: transparent bg / black text / `black/35` placeholder on a `black/25` underline.
- Content top padding is intentionally small (`pt-10 sm:pt-12`).

## 11. Cards & surfaces

- **Solutions bento** (`solutions-bento.tsx`): `aspect-square`, `#F4F4F5` (`#EAF1FF` for Available Soon), `p-5 sm:p-6`, dotted isometric SVG artwork oversized and cropped by the card (`overflow-hidden`, art positioned by per-card % offsets), pointer-tracking radial glow (`--mx/--my`, blue 0.28 alpha) + outer blue shadow when active. ALL four cards currently link to `#placement`.
- **Platform feature cards**: `#F4F4F5`, `min-h-[210px]`, `p-6`, icon top-left, title/body anchored bottom (`mt-auto`). Hover: blue fill, white text, icons invert (see §13).
- **Warmup cards** (`warmup-feature-section.tsx` `<li>`): `#F4F4F5`, `min-h-[176px]`, `p-6`, black number chip (white text, white dot), title `max-w-[55%]`, dotted illustration bleeding off bottom-right (half-cropped).
- **FAQ rows**: sharp blocks, closed `#F4F4F5`, open `#0052FF/6%`, hover pointer-glow (below), 4px gaps, no borders. Number is plain mono `black/60` text (no box).
- **Spam-check panel**: white-to-blue gradient (`#ffffff → #eaf1ff → #c9dcff → #7aa5ff → #0052FF`, white fading in at the top), black text at the top / white text low on the panel, sharp content inside `rounded-[18px]` gradient field, `p-8 sm:p-10`.
- Elevation is conveyed by background steps and glows only — **no drop shadows** except the specified hover/active glows.

## 12. Motion & scroll

- **Loader** (`loading-screen.tsx`): white overlay, black wordmark, minimum 1.7s visible (200ms reduced-motion), wordmark morphs into the header logo; locks body scroll meanwhile. Do not shorten without checking hero sequencing (hero waits for `[aria-label="Loading reru.io"]` to disappear).
- **Hero intro** (`hero.tsx`): scene veil lifts, dust particles burst behind buttons, buttons reveal — triggered by the first wheel/touch gesture **or automatically 500ms after the loader** (never gate CTAs behind scroll alone). Keyboard-focusable elements must never stay invisible. Reduced motion: settled final state immediately.
- **Scroll reveal** (`scroll-reveal.tsx` + globals): `[data-reveal]` blocks start at `translateY(88px)`, opacity 0, and transition (1.1s) when they enter the **center band** of the viewport (`rootMargin -25%`). One-shot (unobserve after reveal). Reduced motion: everything visible, no transform.
- **Warmup pin** (`lg` only): section track is `lg:h-[160vh]`; inner viewport is `lg:sticky lg:h-screen`. Scroll phases inside the pin:
  1. Heading fills grey→black **line by line** (first line completes, then the second) over 0–30% of pin travel.
  2. Cards rise from 420px below (clipped by the sticky frame) over 30–70%.
  3. Chart panel rises over 45–85%.
  4. Pin releases; normal scrolling resumes. No dead scroll after completion.
  - Top/bottom gradient masks (`h-28`, white → transparent) fade blocks in/out at the pinned viewport edges. Below `lg`, all final states render statically.
- **FAQ accordion**: panel animates via `grid-template-rows` (0fr ↔ 1fr, 300ms). Toggle is a morphing plus→minus (vertical bar scaleY collapse), **not** a rotating ×.
- **Hover micro-motion:** arrows nudge (translate), pointer glows track the cursor, background transitions 300–500ms. No scaling bounces except where specified (Ask-AI arrow has none).
- All scroll listeners must be passive + rAF-throttled and removed on unmount.

## 13. Iconography & dotted motifs

- Library icons: **Lucide**, thin strokes (`strokeWidth={1.25}` preferred; 1.5 for trending/chart strokes). Icon-only buttons need `aria-label`.
- Custom dotted illustrations (warmup cards, platform glyphs, bento isometric art) share one language:
  - Stroke: round caps/joins, dash pattern `0.1 4.5` (dots), width 1.2–1.6.
  - Color: brand blue lead shapes, deeper blue (`#00349e`-family) or 45%-opacity layer behind; on hover fills they invert via `currentColor`.
  - Abstract dot motifs where used: **uniform dot radius** (`r=1.4` in platform-features DotField) — dot size never varies within a motif; shading comes from placement/opacity only.
- Card background illustrations are **cropped by the card edge** (oversized, bleeding off bottom/right) — never fully contained floating boxes.
- Logos: wordmark is Heming “reru” text. Third-party AI logos (OpenAI/Claude/Gemini) live in `public/logos/ai/*.svg`, black versions, used only inside the Ask-AI pill circles.

## 14. Backgrounds & textures

- **Rod artwork:** seeded canvas (`rod-background.tsx`) — fixed full-viewport behind the hero, and reused in the footer bleeding upward. Pause when off-screen (hero does this via IntersectionObserver).
- **Chart panel gradient:** vertical stack deep navy `#010b26` → `#00349e` → brand `#0052FF` → light tint `#7aa5ff`, plus a soft blue radial glow; white line, dashed grid. **Film grain overlay** (SVG turbulence, 14% opacity, `mix-blend-overlay`) sits on top.
- **ASCII-art CTA:** exists as `cta-section.tsx` but is currently **not in the page flow** — if reinstated, keep its masked-center ASCII field and Archivo Narrow text.
- **Dotted fields:** `radial-gradient` dot grids (8px) behind glyphs/badges, following the bento dot-field texture.

## 15. Accessibility

- Semantic order: one `h1` (hero), section `h2`s, card titles `h3`. Never skip levels.
- Every input/select has a programmatically associated label (visible or `sr-only`).
- Accordion: `aria-expanded` + `aria-controls`/`aria-labelledby` wiring; closed panels are `visibility:hidden` via the grid-rows technique.
- Focus always visible: `focus-visible:ring-2 ring-[#0052FF]` on inputs/buttons, outline offset on links.
- Decorative SVGs/backgrounds: `aria-hidden`, `pointer-events-none`.
- Motion: every scroll/hover animation degrades to the final visible state under `prefers-reduced-motion`.
- Contrast: white text on `#0052FF` only for large/bold or short labels; muted text (`black/45–60`) is for secondary copy on white/`#F4F4F5` only.

## 16. Responsive behavior

- Nav links show from `md` up; below that, the menu button + panel. Header grid keeps logo/actions in place at all widths.
- Framed sections: grids collapse `lg` (3–4 cols) → `sm/md` (2 cols) → 1 col. Stats band stacks to 1 col on mobile (dividers hidden below `sm`).
- Pinning, gradient masks, and dotted grid overlays are `lg`-only enhancements.

## 17. Content & copy rules

- Headings: sentence case, concrete, benefit-led (“Warmup, perfected.”, “Pay for the emails you validate…”). Eyebrows only where specified (FAQ has none; platform-features heading has none currently).
- Stats are illustrative launch numbers (24K / 4.8M / 2.5K) — keep the `NumberTicker` animation; do not invent sourced claims (certifications, accuracy guarantees) beyond what’s already in copy.
- CTAs are verb-first and specific (“Start validating”, “Check for Spam”, “Reach us”). Dead demo actions must say so in small print (spam-check demo note).
- Prices are placeholders: $1 per credit, no fixed plan, credits never expire. Validation 1 credit per 1,000 emails; warmup 1 credit per domain mailbox; spam checker 1 credit per placement test — update copy here when real pricing lands. Validation API rate limit: 20 checks/IP/24h (429), permanent IP ban after >5 hits — see `app/api/validate/email/route.ts`.

## 18. Component map (where each rule lives)

| File | Owns |
|---|---|
| `app/page.tsx` | Frame wrappers, section order, `<ScrollReveal/>` mount |
| `app/layout.tsx` | Fonts (Manrope, Mona Sans, JetBrains Mono, Overused Grotesk, Heming), metadata, `next/script` `beforeInteractive` theme-init (`.dark` from `prefers-color-scheme`, pre-paint), loader mount |
| `app/globals.css` | Design tokens (`.dark`), reveal CSS, bento keyframes, grain/chip helpers |
| `components/landing/site-header.tsx` | Sticky header (white in light / brand blue in dark), centered nav, Get Started, mobile menu |
| `components/landing/hero.tsx` | Rod scene portal, veil/dust intro, heading, segmented CTAs |
| `components/landing/rod-background.tsx` | Seeded rod canvas artwork |
| `components/landing/warmup-feature-section.tsx` | Pinned scroll scene, chart panel + grain, 3 numbered cards |
| `components/landing/verify-action-section.tsx` | Centered verify-in-action demo: Manrope heading with blue word + sparkle, white sharp-corner email bar with blue segment button, privacy note, faint dotted backdrop |
| `components/landing/spam-check-section.tsx` | Spam-check card, copy-address interaction |
| `components/landing/email-verifier-section.tsx` | Stats band (gradient band, validator-page style), solutions heading + bento slot, pricing/platform slots |
| `components/landing/solutions-bento.tsx` | 4 isometric dotted cards, pointer glow, active shadow |
| `components/landing/pricing-section.tsx` | Pay-as-you-go slider configurator (validation / warmup / spam checker credit tick-bars) + summary card with calculated total |
| `app/api/validate/email/route.ts` | Validation proxy + rate limiting (20 checks/IP/24h via Upstash Redis, permanent bans in Postgres after >5 HTTP 429s, mTLS to validator) |
| `components/landing/platform-features.tsx` | Featured black/blue intro card + 5 dotted-glyph feature cards + dotted grid lines |
| `components/landing/faq-section.tsx` | FAQ header row, Ask-AI segmented button, animated accordion rows |
| `components/landing/start-trial-section.tsx` | Start free trial CTA after FAQ: centered heading with blue signup link + subheader + hero buttons in Geist (uppercase light-chip styling) |
| `components/landing/scroll-reveal.tsx` | Center-band reveal observer |
| `components/landing/validate-offer-heading.tsx` | Empty `#pricing` band (footer bleed spacer) |
| `components/ui/footer-01.tsx` | Footer stub, subscribe form, socials, rod strip |
| `app/products/validator/page.tsx` | Validator product page: full-viewport-width hero (`min-h` viewport, `RodBackground` artwork at `100vw` centered past the frame like the home hero, heading/CTA in a home-style bottom-left hairline block (`100vw` wrapper, `md:max-w-[50vw]`, `px-6 sm:px-8`) at the viewport's left edge over it; framed column below stays solid), stats band (gradient band `#F2F2F2`→white / dark `#0D0F14`→`#05070D`, per-stat vertical line segments with dot-and-rule crossing rows and a closing right edge), left-aligned two-line heading + reference-bento on a transparent ground (`validator-bento.tsx`: featured pricing-panel card wide + API connect card with language tabs + code snippets on top row, MCP/AI-integration card / bottom-right Geist Serif accuracy stat card with catchy two-tone header / blue accuracy-header card on bottom row; THEME-ADAPTIVE surfaces throughout \u2014 cards `#F4F4F5` in light / `#111113` in dark, no always-black card; square corners, brand blue the only accent; stacks below `lg`), pinned checks sequence, solid light-grey API section (`#F4F4F5` in light / `#0D0F14` in dark, flat fill — no dot-matrix or gradient overlays) with section width = content column, aligned with the checks rows (`mx-0`, no bleed), figure takes full section height on lg (`lg:py-0`, max-w-760px cropped bottom-right); left heading/subline/CTA (CTA clip-reveals from the left when the section activates), `@lucasmarkes/hairline/react` `Terminal` themed via `--hairline-*` mapped to `--api-grey`/`--hl-*` (dark strokes on light grey, white on dark grey), `play`), home `FaqSection` reused. Horizontal dotted rules (`repeating-linear-gradient`, 2px dots / 8px pitch) after every section below the hero, spanning frame-edge to frame-edge (crossing the inner dotted verticals, touching the outer frame lines) |
| `components/landing/validator-api-card.tsx` | API connect card: `Connect Validator Using API.` two-tone title, transparent icon-only language chips with large brand-mask icons (Node.js/PHP/Rust/Go/Java/Ruby/Python/CLI; Java = official steaming-cup logo mask, CLI = terminal glyph; names in aria-labels only, no visible text), icon-only chips, no eyebrow/code panel/docs link (removed per user directive); square, no borders, theme-paired surfaces |
| `components/landing/validator-bento.tsx` | "Why reru validator" bento (`#why-validator`, rebuilt from scratch on the dark farm-dashboard reference structure, theme-adaptive): transparent section ground bleeding frame-to-frame (`-mx-5 sm:-mx-8 md:-mx-10`, page ground shows through); left-aligned two-line Manrope heading (`text-4xl sm:text-5xl lg:text-6xl`, second line gradient-clipped with descender fix) spanning between the inner vertical lines (`px-11 sm:px-14 md:px-16`, same inset as the grid below); grid `gap-3 md:grid-cols-2 lg:grid-cols-3 lg:auto-rows-fr` (equal row heights on `lg`, so the bottom row matches the featured row height) constrained between the inner vertical lines (`px-11 sm:px-14 md:px-16`, i.e. content padding + 24px to the `SectionVerticals` inner pair) — featured integrations card (`md:col-span-2`): two-tone Manrope title `1 Click Integration` + muted `Across Multiple Email Platforms.` + slow horizontal integration marquee (`.bento-marquee-x` 44s linear loop, edge-faded mask, flush left/right/bottom; brand marks as monochrome CSS masks from `public/logos/integrations/` + `providers/`, Lucide glyph fallbacks for brands without files; tiles name only; top-right API connect card (`validator-api-card.tsx`: two-tone `Connect Validator Using API.` title, transparent icon-only language chips with large brand-mask icons NodeJS/PHP/Rust/Go/Java/Ruby/Python/CLI (Java = official steaming-cup logo, CLI = terminal glyph; names in aria-labels only), icon-only chips, docs link removed per user directive); bottom row: AI-integration MCP card (agent icon row just below title + large grey MCP watermark mark as card background with big MCP wordmark, no panel/sub-label), accuracy stat card (two-tone Manrope title `Emails verified,` + `97% accurate.` over Geist Serif brand-blue `97%` at `57cqw` bottom-right, no label, no vertical padding; former title/dot-grid cleared), blue accuracy-header card (`#0052FF` both themes, white two-tone title `97% accurate.` + `Every email verified.`, kept as-is); ALL surfaces theme-paired (cards `#F4F4F5`/`#111113`, inner panels white/`white/[0.04]`) \u2014 no always-black featured card; square corners (decorative dots/chips excepted as listed); typed `ValidatorBentoData` (`featured`/`apiCard`/`mcp`/`accuracy`/`header` + `headingLines`) passed from `app/products/validator/page.tsx`, visuals decorative (`aria-hidden`) with claims in card copy; reveals via shared `[data-reveal]` |
| `app/products/checker/page.tsx` | Spam checker product page home-hero replica first (`CheckerHero`, full-bleed outside the frame, fixed `RodBackground` portal + veil, bottom-left hairline block `md:max-w-[50vw]` with `Know where your email lands.` Manrope `h1` and bookend buttons `Try a free test` -> `#spam-check` / `Talk to us` mailto, revealed after the loader with dust burst, reduced-motion settled — `hero.tsx` cloned, only links differ); framed column opens with the home `SpamCheckSection` widget section placed directly in the 1660 frame (like home, `#spam-check`), then the 1860 column: `How it works` reference-style section (left-aligned Manrope heading `Why test before you send?` + subcopy, flow panel between inner vertical lines (`StrategyRiskReturn` SVG isometric bars, no scroll animation), Archivo Narrow diagram/step text, three numbered Manrope-title columns below), `CheckerBento`, reused `FaqSection` above the framed footer; `ScrollReveal` mounted |
| `components/landing/checker-hero.tsx` | Checker hero (client): exact clone of the home `Hero` (`hero.tsx`) outside the frame — fixed `RodBackground` portal + veil, bottom-left hairline block (`md:max-w-[50vw]`) with `Know where your email lands.` Manrope `h1`, bookend buttons (`Run a free test` -> `#spam-check`, `Contact Sales` -> `mailto:hello@reru.io`) revealed after the loader (500ms auto / first gesture, dust burst, header gated via `data-hero-ready`, reduced-motion settled; the known `setState`-in-effect pattern from `hero.tsx` is lint-suppressed locally, see §20) |
| `components/landing/checker-flow-scene.tsx` | Checker flow scene (client, `StrategyRiskReturn`): pure-SVG isometric dotted-outline bars in blue (hover/focus highlight — inactive bars light blue, active blue gradient/hatch — with dark tooltip above the active bar, steps/copy in the file's `STEPS`, labels just `1`/`2`/`3`, side name texts removed); mounted in the checker how-it-works panel (transparent section, overflow visible, no dotted texture, bars shifted right with tighter spacing so the first bar sits fully in frame, no scroll animation; heading overlaps the panel's top-left empty area slightly) |
| `components/landing/checker-widget.tsx` | SUPERSEDED by the rewritten checker page (unused, kept in tree): Hero spam-check widget (client): generated `ft-…@reru.io` test address (seeded, hydration-safe), white bordered address bar with black Copy segment flush inside, segmented `Check Status` action (black text segment + detached blue arrow square, `Checking…` disabled state, no AI loader), honest demo note on check (`demo only, results are not generated yet`); flat on the hero ground — no gradient panel/glow (home `SpamCheckSection` keeps its own panel); provider icons live in the hero wall medallion, not the widget |
| `components/landing/checker-hero-wall.tsx` | SUPERSEDED by the rewritten checker page (unused, kept in tree): Checker hero right panel: WebGL Three.js beveled square tiles (instanced `RoundedBoxGeometry`, per-instance brand-blue palette colours) on a tilted wall plane (group rotation.x -0.42 / rotation.y -0.14, camera-fit field bleeding past edges) with brushed-metal `MeshPhysicalMaterial` (metalness 0.92, clearcoat, canvas roughness/bump) lit by a virtual-studio PMREM environment — the `warmup-cuboid-hero` recipe; reflections sweep via animated `environmentRotation` + camera drift + pointer parallax, pauses off-screen (`IntersectionObserver`), one static frame under `prefers-reduced-motion`, CSS gradient ground as the no-WebGL fallback (`vgpu` package is installed for the orb experiment; the wall itself renders with Three.js WebGL) — and an upper-centre Chrome-style segmented medallion disc (DOM overlay above the canvas, `perspective` + `rotateX(34deg)` matching the wall tilt, three-segment conic ring in blues around an inner dark disc with square white provider-icon tiles: Gmail, Outlook, Yahoo, AOL, MSN, GMX — no local MSN asset yet, Microsoft mark stands in); canvas decorative (`aria-hidden`), medallion list labelled |
| `components/landing/checker-bento.tsx` | Informational bento (`#results`): two-line Manrope heading (second line gradient) between inner vertical lines; wide blue card (`#0052FF` both themes) with white two-tone title + body over a stepped horizontal blue-band meter background (Energy-Profits-style stacked bands in blue shades — `#2E72FF`/`#7AA5FF`/`#C9DCFF`/`#EAF1FF` — widths staggered 100/86/94/72%, bottom-anchored); providers card (large grey monochrome provider mask icons only — no names, dividers, or `Tested` labels — static, no animation, provider names sr-only); verdict-colours card (full-bleed horizontal patches only — Inbox blue / Spam black / Missing grey, no text); wide fix-it card with segmented `Try your first 5 tests free` CTA to `/products/validator`; dotted rule closes the section; square, no borders, theme-paired surfaces |
| `components/landing/legal-page.tsx` | Shared legal page shell (typed `LegalPageData`: eyebrow/title/intro/updated/sections with paragraphs + check bullets): site header, framed column with `SectionVerticals` (both side border lines), text column capped `max-w-6xl` inside the inner-line inset (`px-11 sm:px-14 md:px-16`) so text never crosses either line, Manrope headings, dotted rule + framed footer, `ScrollReveal` |
| `app/legal/privacy-policy|terms-and-conditions|aml|data-protection/page.tsx` | The four legal pages (Resources → Legal links point here): Privacy Policy, Terms & Conditions, Anti-Money Laundering Policy, Data Protection — each a `LegalPage` with its own metadata + content sections, last updated 19 December 2026 |
| `components/landing/spam-checker-tool.tsx` | SUPERSEDED by the rewritten checker page (unused — home `SpamCheckSection` widget placed instead, kept in tree): Placement board (client): generated `ft-…@reru.io` test address (seeded, hydration-safe), copy segment (black, check-feedback), labeled readonly test-address `<input>` + segmented Check Status button, text `Checking…` state while checking, honest demo note on check (`demo only, results are not generated yet`); right: 8 provider rows (Manrope names, Archivo `Ready to test` chips) + Inbox(blue)/Spam(black)/Missing(grey) legend; panel `#EAF1FF` / dark `#0D1526`, square, no borders, inner grid `minmax(0,1fr)` so it never overflows the panel on mobile; provider rows/cards sourced from `spam-checker/data.ts` |
| `components/landing/spam-checker-faq.tsx` | SUPERSEDED by the rewritten checker page (unused — page reuses home `FaqSection`, kept in tree): Checker-specific FAQ (client) mirroring the home `FaqSection` shell (paired dotted verticals, `FAQ` header + Reach us, sticky left intro instead of the Ask-AI pill, sharp accordion rows with pointer glow + plus-to-minus morph toggle, `aria-expanded`/`controls` wiring): six spam-check questions (how it works, free/no-account, verdict meanings, score guarantee, 1-hour validity, privacy) above the checker footer |
| `components/landing/spam-checker/` (`data.ts`, `icons.ts`, `motion.tsx`, `hero-scene.tsx`, `score-scene.tsx`) | SUPERSEDED by the rewritten checker page (unused, kept in tree): Checker page component family: typed content data (providers, hero stats, steps, report cards, checks, score bands, placements, causes, compare rows, who, privacy); Lucide icon key map; motion primitives (`Counter`, `ScrollProgress`, `StickyList`, `Tilt`); WebGL hero scene (particle envelope to sphere on scroll) and score-scene 3D rods (score prop) |
| `components/landing/validator-checks.tsx` | Pinned scroll sequence (lg only, 230vh track like warmup): scroll travel drives each row up from below in turn — a row must finish arriving/filling black before the next starts, earlier rows stay in place grey; pin releases after the last row loads, then the next section scrolls in. Below lg: no pin — each row rises/fills scroll-linked as it travels up through the viewport. Reduced motion: final state in normal flow. Descriptions Archivo Narrow uppercase; dotted separators between rows and a frame-edge dotted rule after the section |
| `@lucasmarkes/hairline/react` (`Terminal`) | Package figure used directly in the validator API section: `theme="dark"` + wrapper `--hairline-plate: #0052FF`, `--hairline-hi/edge/mid/lo` in whites, `play` tour; client module rendered from the server page |
| `app/products/warmup/page.tsx` | Warmup page: full-width full-screen 3D cuboid hero (`components/landing/warmup-cuboid-hero.tsx`), then the full-bleed bento band (own `max-w-[1660px]` border-x wrapper aligning to the frame below) + framed below-hero FAQ column like the home page (bento section (`components/landing/warmup-bento-section.tsx`: Sphere-reference dark band — two-line Manrope heading + Warmup Time / Warmup Rate cards with widget art and text pinned to card bottoms + full-width Reputation card with cropped provider tile stack; displayed statically from the start, dotted rule under the section), work process band (`components/landing/warmup-process-section.tsx`), spotlight stats band (`components/landing/warmup-spotlight-section.tsx`), reused `FaqSection` with dotted rule under it, `ScrollReveal` mounted), framed footer. Checker is a full page (`app/products/checker/page.tsx` with `checker-hero.tsx` + `spam-checker-tool.tsx` + `checker-bento.tsx`, reused `FaqSection`). Header mega-menu, footer Product nav and home solutions bento link to both routes |
| `components/landing/warmup-cuboid-hero.tsx` | Three.js + GSAP ScrollTrigger hero (320vh track `-mt-[2.2rem]` under the header like the home hero, sticky 100svh viewport; reduced-motion static top view): row of five brand-blue (`#0052FF`) blocks on tablet/desktop — three large blocks (heights 16/30/46, footprint 20, pitch 27) below 640px, swapped via `buildBlocks` on breakpoint cross brushed-metal rounded cuboids (individual `RoundedBoxGeometry` meshes, `MeshPhysicalMaterial` metalness 0.92 + clearcoat, canvas-generated brushed roughness/bump maps, PMREM virtual studio environment), each strictly larger than the previous (time/volume; footprint 16, pitch 22, heights 12→48 in equal steps, progressive z shift -1.1/block); blocks extend `DEPTH` 400 below y=0 (`frustumCulled = false`) so bases never show — blocks exit the bottom edge; background is solid black in both themes (studio reflections brightened so the blue reads strongly), and the blocks blur (`backdrop-filter` 9px, masked) and fade into the black at the bottom via a bottom overlay above the canvas; the canvas fills the `pointer-events-none` sticky viewport (`absolute inset-0`); the bottom blur fade sits at z-10 and the headline/scroll hint at z-20 above it; camera (fov 28, dist 190, az 0.26→0.12, el 0.30→0.44, slight Dutch roll — front-right and low like the reference: narrow right faces, shallow tops, tallest block nearest at right) re-fits the block-top corners into a per-breakpoint `FRAME` box every frame via zoom + view offset — desktop box `{left 0, right 1, top .24, bottom .88, anchorX .46, anchorY .52}` (tablet inset 3% bottom .90 anchorX .47 anchorY .55; mobile inset 7% bottom .90 anchorX .47 anchorY .62 — the portrait fit is width-limited and block bodies perspective-spread past the fitted top corners) with the fitted zoom scaled by `DISPLAY_ZOOM` 1.1 about `anchorX`/`anchorY` (this camera's fit is already ~1.35× wider than the previous camera's, so the display lands at ~1.5× the previous on-screen size); all five tops visible, outer blocks bleeding slightly off the side edges; blocks rise staggered into place after the loader, environment reflections sweep on scroll; "Warmup Made Simple" headline + buttons bottom-left like the home hero (`md:max-w-[50vw]` column, Manrope `text-3xl sm:text-4xl` font-medium over a `white/15` hairline with `px-6 pt-5 pb-4 sm:px-8 sm:pb-5`, actions row `px-6 py-4 sm:px-8`; shared `Button` pair `h-9 sm:h-10` Overused Grotesk `text-sm sm:text-base` (home hero's theme variants) — white Get Started (home hero's dark variant — section is black in both themes) with blue bookend tick + sliding double-arrow, blue Contact Sales (`mailto:hello@reru.io`) with bookend tick, square corners; no day-count HUD), scroll hint bottom-right fades out |
| `components/landing/warmup-bento-section.tsx` | Bento under the 3D hero (Sphere-reference structure on reru tokens): band with ∩-arc multi-stop radial gradient in light (white→`#EAF1FF`→`#C9DCFF`→`#7AA5FF`→`#0052FF`→`#00349E`→`#010B26`→pure black, centred below the section so it spreads full-width with a full-width pure-black band at top attached to the hero; `.warmup-bento-bg` in globals.css, solid `#05070D` in dark (no gradient)), two-line Manrope heading ("The warmup engine built / on data, not guesswork"), two equal top cards (Warmup Time volume bars; Warmup Rate readout with full-width day ruler) with widget art up top and title/body (Archivo Narrow uppercase, larger) pinned to the bottom; widget labels in Archivo Narrow uppercase throughout the section, one full-width Reputation card (eyebrow chip + two-line title + bottom body left, slow vertical provider tile marquee on desktop (`warmup-tile-scroll` 72s linear loop, edge-faded mask, absolutely positioned so the card stays 400px like the top cards; animation off under reduced-motion), static wrapped tile row on mobile; tiles carry fetched brand icons on transparent tiles (`public/logos/providers/` — every mark rendered as a uniform white CSS mask at large size, no brand backgrounds; generic Workspace uses a Lucide grid glyph)); borderless `bg-[#111113]` panels on the dark band (blue `#0052FF` accents); content is the typed `WARMUP_BENTO_TOP_CARDS` / `WARMUP_BENTO_WIDE_CARD` data passed as props; displayed statically from the start (no reveal animation), white dotted rule under the section |
| `components/landing/warmup-spotlight-section.tsx` | Centred spotlight band under the warmup bento (Krea-reference shape on reru tokens): huge two-line Manrope heading ("Build your reputation / in 28 days."), "Compared to" caption + pill row (plain vs `#EAF1FF`-highlighted), mixed-emphasis paragraph (inline blue chip, check badge, strikethrough); content is the typed `WARMUP_SPOTLIGHT` data object passed as props; displayed statically, own `max-w-[1660px]` border-x wrapper aligning to the frame |
| `components/landing/warmup-process-section.tsx` | “Warmup process.” timeline band between the warmup bento and spotlight sections (elDinero-reference shape on reru tokens): white in light / `#05070D` in dark, Manrope heading matched to the bento scale, four numbered stages (duration label, title with filled glyph, connected skewed segmented progress bar (black shades in light / white shades in dark) with knife-tilted end slanting the same way as the joints, dash bullet lists in Archivo Narrow uppercase) adapting the 28-day ramp (Foundation / Ramp up / Reputation / Full volume); content is the typed `WARMUP_PROCESS` data object passed as props; displayed statically, own `max-w-[1660px]` white/10 border-x wrapper |
| `components/ui/text-animate.tsx` | Blank **TextAnimate** via Craftwork MCP (verbatim, license header kept): blurInUp word/line reveals (`once`, reduced-motion built in). Installed library component, currently unused since the product pages were cleared. Its Button/CSS bundle was not taken — project segmented buttons/tokens win |
| `components/ui/tracker.tsx` + `components/ui/tooltip.tsx` | Blank **Tracker**/**Tooltip** via Craftwork MCP, adapted to reru tokens: per-block colors (no Blank semantic palette), square corners, brand-blue focus ring, square hairline tooltip (`radix-ui` dep) |
| `components/amicro/ActivityHeatmap.tsx` + `lib/useCanvasSetup.ts` | Amicro **Activity Dither Heatmap** via Craftwork MCP (MIT, license header kept), adapted: props-driven data (columns × rows, -1 = empty), blue-scale dither colors per theme, container-fit sizing, optional cell labels. Installed library component, currently unused since the product pages were cleared |
| `components/ui/button.tsx` | Shared button primitive (`rounded-none`, focus ring) — prefer site-level segmented patterns over inventing new button styles |

## 19. Do / Don’t checklist

**Do**
- Keep everything inside the `max-w-6xl` frame below the hero; check the frame looks unbroken at your viewport width.
- Use `#0052FF` for every accent, active, and hover-fill decision.
- Keep corners square unless the element is listed in §8.
- Keep borders hairline (`black/10–20`) or dotted; separate blocks with background steps and gaps.
- Re-read the target file before every edit — this tree is edited frequently and older chat context may be stale.
- Verify with lint + production build after structural changes.

**Don’t**
- Don’t add new hues, new font families, or rounded cards without updating this file.
- Don’t use Archivo Narrow in pricing, or in new places without updating §7.
- Don’t put solid borders around the FAQ accordion or feature cards.
- Don’t gate content behind scroll/hover only (always a no-scroll final state).
- Don’t copy reference-site copy/logos verbatim — adapt artwork and text to reru (the spam-check card is the model: same layout, reru copy).
- Don’t wire orphaned components into the flow without an explicit request.

## 20. Verification

```bash
npx eslint <touched files>   # expect clean (one pre-existing error in hero.tsx: setState in effect, line ~22)
npm run build                # must pass; / and /_not-found static
```

Known pre-existing lint error: `hero.tsx` `setSceneReady` in effect (`react-hooks/set-state-in-effect`). Don’t “fix” it casually — the hero intro sequencing depends on it.
