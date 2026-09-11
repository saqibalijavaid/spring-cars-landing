# CLAUDE.md — Spring Cars

## What this is

A **speculative sales prototype**. Barq cold-calls businesses, offers to build a
free prototype of their site, shows it, and converts to a paid engagement if
they like it. Spring Cars has not paid for this and has not seen it yet.

That single fact drives every decision below. Optimise for **a strong first
impression in a live demo** and for **being obviously honest about what is
still missing** — not for production completeness.

The client is a private hire / chauffeur company in Lahore with **no website at
all**. This page is the pitch.

## Read first

- `RESEARCH.md` — every fact known about the business, each marked verified or
  not, plus competitor analysis and the open questions for the client. **Do not
  add a factual claim to the page that isn't traceable to this file.**
- `README.md` — the handover doc written for the client. Rebranding steps,
  file map, how to swap in real photos.

## Stack

Plain HTML + CSS + JS. No framework, no build step, no dependencies, no
package.json. Open `index.html` and it runs.

Do not introduce a build step, a framework, or npm. The whole value here is
that it is a single folder you can hand over, host anywhere, and that loads
instantly on Pakistani mobile data.

```
index.html       All content and structure
css/tokens.css   Every colour, size, easing. The theme lives here.
css/main.css     Layout and components. Reads tokens only.
js/app.js        Mobile nav, scroll reveals, WhatsApp booking
```

### Preview

```bash
cd Prototypes/Transport/spring-cars
python3 -m http.server 8941      # then http://127.0.0.1:8941
```

Bump the `?v=1` query on the CSS/JS `<link>`/`<script>` tags after editing them,
or a browser may serve a stale copy during a demo.

## Hard rules

**1. `css/main.css` must contain zero literal colour values.**
Every colour resolves through a `var(--token)` declared in `css/tokens.css`.
This is what makes light mode a small job later. Verify after any CSS edit:

```bash
python3 - <<'PY'
import re
css=open('css/main.css',encoding='utf-8').read()
print([l for l in re.findall(r'(?<![\w-])(#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\))',css)
       if l not in ('#000','#fff')] or 'clean')
PY
```

**2. Dark mode only — but stay one step from two.**
No toggle, no `localStorage`, no theme JS, no second palette loaded. The
`<html>` element already carries `data-theme="dark"`, and `tokens.css` ends
with a commented-out `[data-theme="light"]` block with values worked out.
Do not build the toggle unless asked. Do not break the setup that makes it easy.

**3. Never invent a fact about this business.**
No made-up prices, years in business, fleet size, driver counts, awards or
testimonials. Unknown values are marked `class="tbd"` and render as a dashed
`Rs ——`. There are currently **9** of them: 4 fleet day rates, 5 airport fares.
They are meant to be visible — in a pitch they read as "this is where your data
goes", and they make it impossible to ship fabricated numbers by accident.

The four vehicles (Corolla, Civic, Prado, Grand Cabin) are a **working draft**
of the classes most requested in Lahore, not their confirmed fleet. There is a
visible note under the fleet grid saying exactly that. Leave it until the client
confirms.

**4. No stock photography.**
Deliberate. Every competitor is full of obviously-stock luxury car photos.
There are no images on this page at all — the hero backdrop is drawn in CSS
(radial bloom + fading grid) and the fleet cards use hand-authored SVG line
drawings in a fixed 16:10 slot.

This is also a sales device: it creates the natural moment to ask the client
for their own photos, which gets them invested before they have paid anything.
When real photos arrive, swap the slot contents — no CSS changes needed:

```html
<div class="car__shot">
  <img src="images/corolla.jpg" alt="Spring Cars Toyota Corolla" loading="lazy">
</div>
```

**5. Do not make it look AI-generated.**
This is an explicit client requirement and the main thing separating it from
competitors. Avoid: gradient blobs, emoji icons, generic three-up card grids
with circular icons, glassmorphism everywhere, "Elevate Your Journey" copy,
`border-radius` on everything, purple-to-blue gradients.

What it does instead: numbered `01–05` services, a drawn CSS hero, hairline
rules rather than badge pills, tight negative letter-spacing on a real grotesk
(Archivo), and copy with specific local texture — *"airport runs at 3am"*,
*"a clean saloon for the baraat"*, Ring Road, M2/M3/M4, rukhsati, "bohat aala".

Keep copy concrete and slightly understated. Never write marketing filler.

## Design system

Tokens are in `css/tokens.css` and nothing else declares design values.

- **Palette** — taken from their actual storefront signage: near-black `#0a0c0b`
  with a lime green accent `#a8ff35`. The green is loud, so it is an accent
  only, never a large background area.
- **Type** — Archivo via Google Fonts, with a system sans fallback that carries
  the design if the font request fails. Every size is a `clamp()` interpolating
  between a 360px and 1400px viewport, so nothing snaps at breakpoints.
- **Motion** — reveals are staggered by a `--d` delay set inline in the markup.
  `prefers-reduced-motion` is fully respected.
- **Failsafe** — `<html>` ships with `class="no-js"`, which `app.js` removes on
  load. If JS never runs, `.no-js .reveal` keeps everything visible rather than
  leaving a blank page.

## Booking flow

There is no server, no database, no mail provider. The form composes a
pre-filled WhatsApp message and hands it to `wa.me`; nothing sends until the
user presses send inside WhatsApp.

This is how bookings actually happen in this market and how every competitor
studied does it. It also means the prototype is **fully functional on first
load**, which is the strongest thing to demo on a call.

Rebranding constants live at the top of `js/app.js`:

```js
var WHATSAPP_NUMBER = "923010461493";  // digits only, country code, no "+"
var BUSINESS_NAME   = "Spring Cars";
```

The number also appears in `index.html` in `wa.me` links, `tel:` links, the
contact block, the footer, and the JSON-LD schema. Changing it means changing
all of them — see the find/replace table in `README.md`.

## Verification

Chrome MCP has repeatedly been blocked on `127.0.0.1` and on Google domains in
this project, so **do not rely on screenshots**. Validate structurally instead —
this catches tag imbalance, broken JS wiring and dead anchors:

```bash
cd Prototypes/Transport/spring-cars && python3 - <<'PY'
import re
from html.parser import HTMLParser
html=open('index.html',encoding='utf-8').read(); js=open('js/app.js',encoding='utf-8').read()
VOID={'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
class P(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=True); s.stack=[]; s.err=[]
    def handle_starttag(s,t,a):
        if t not in VOID: s.stack.append((t,s.getpos()[0]))
    def handle_endtag(s,t):
        if t in VOID: return
        if not s.stack: s.err.append(f'stray </{t}> line {s.getpos()[0]}'); return
        top,ln=s.stack.pop()
        if top!=t: s.err.append(f'</{t}> line {s.getpos()[0]} closes <{top}> from line {ln}')
p=P(); p.feed(html)
print('TAGS:', 'OK' if not p.err and not p.stack else 'PROBLEM')
[print('  !',e) for e in p.err]
[print(f'  ! <{t}> line {ln} never closed') for t,ln in p.stack]
ids=set(re.findall(r'\bid="([^"]+)"',html))
print('JS ids missing:', sorted(set(re.findall(r'getElementById\("([^"]+)"\)',js))-ids) or 'none')
print('dead anchors:', sorted({a for a in re.findall(r'href="#([^"]+)"',html) if a}-ids) or 'none')
PY
```

Then open it and look at it: `open http://127.0.0.1:8941/`.

## Current state

Built and structurally validated. Total weight ~66 KB, zero images, one font
request — deliberately far lighter than the competitors' WordPress builds.

**Don't comment out `.header__cta`.** It was commented out once and it broke
two things at the same time: the comment closed before its `</div>`, which
unbalanced the whole document from `<header>` down, and removing `#burger`
left `.nav` at `translateX(100%)` below 860px with no way to open it — mobile
navigation silently unreachable, with nothing thrown because `app.js` guards
on `if (burger && nav)`.

The block is meant to stay as-is. The stylesheet already hides the phone
number and the Book button below 860px and leaves only the burger, so it is
correct at every width. If the header needs slimming, change the CSS rather
than deleting markup the navigation depends on.

**Two layout traps in the header, both already fixed — don't undo them:**

- `.header` carries `backdrop-filter` on desktop, and a non-`none`
  backdrop-filter makes an element the *containing block for fixed-position
  descendants*. The mobile nav panel is `position: fixed; inset: 0`, so with
  the blur active it sizes to the header's 4.5rem strip instead of the
  viewport — painting a band across the top and spilling its links over the
  page. The 860px media query turns the blur off and makes the bar solid.
- `.burger` needs `place-content: center` as well as `place-items: center`.
  Without it `align-content` defaults to stretch, the three implicit rows
  expand to fill the 42px button, and the bars end up ~14px apart while the
  open-state transform only lifts them 5.5px — so the close icon renders as a
  chevron rather than an X.

There are two "Book a car" buttons in the markup by design: one inside `.nav`
for the mobile panel, one in `.header__cta` for desktop. `.nav > .btn` is
hidden above 860px so only one is ever visible.

## Deployment

Live at **https://spring-cars-landing.vercel.app**, hosted on Vercel and
connected to the GitHub repo. **Pushing to `main` is the deploy.** Do not run
`vercel deploy` by hand — it creates a production deployment that does not
correspond to a commit.

The long `…-saqib-ali-javaids-projects.vercel.app` URLs are SSO-protected and
will prompt a stranger to log in. The short alias is the one to share.

`robots.txt`, the `noindex` meta tag in `index.html`, and the `X-Robots-Tag`
header in `vercel.json` are **intentional, not leftovers**. Spring Cars has no
website, so an indexed prototype carrying their real name, address, phone and
LocalBusiness schema could become their de-facto web presence without consent —
and the nine `Rs ——` placeholders are not theirs to publish. Remove all three
only when the client has approved going live.

## Waiting on the client

Ranked by how much each unblocks. Full list and reasoning in `RESEARCH.md`.

1. **Fleet** — exact models and counts. Biggest gap; every competitor leads here.
2. **Airport fares** — fixed by area, or quoted per trip.
3. **Chauffeur-only, or self-drive too?** Signage says "private hire", implying
   chauffeur-only. It frames the entire page.
4. **Photos** of their real cars, drivers and office.
5. Corporate/wedding client names usable as credibility.
6. Whether 24/7 is genuinely staffed — it currently owns the hero.

Also unresolved: **their social media**. US-indexed search engines do not
reliably surface Pakistani small-business Facebook/Instagram pages, so "no
socials" is a weak claim. Check inside the FB and Instagram apps directly. If
they have an active page with a car catalogue, the pitch shifts from "you are
invisible" to "your catalogue is trapped in Facebook" — and it hands over their
fleet photos for free.

## Sibling project

`Prototypes/Restaurants/fortvista/` is the previous prototype (FortVista Eatery
& Lodges). Same WhatsApp-booking idea and token-based theming, but a separate
codebase with its own git repo and Vercel link — Spring Cars was **not** forked
from it, at the user's request. Worth reading for the pattern, not for code to
copy.
