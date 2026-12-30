# Spring Cars: landing page

**Live:** https://springcars.vercel.app

A single-page site for **Spring Cars**, a private hire and chauffeur service on
Canal Park, Gulberg 2, Lahore. Plain HTML, CSS and JavaScript: no framework,
no build step, no dependencies. Open `index.html` and it runs.

Built as a proposal design for the business, which has no website of its own
yet. Designed and developed by [Maltoki Dev](https://maltoki.dev).

**Contact details are placeholders** while the proposal is with the business
for review: phone numbers read `+92 3XX XXXXXXX`, and every call and WhatsApp
link points at `#`, which `js/app.js` swallows so the tap does nothing. The
booking form builds its WhatsApp message but does not open it while
`WHATSAPP_NUMBER` is empty.

**Going live:** set `WHATSAPP_NUMBER` in `js/app.js`, put the real `tel:` and
`wa.me` links back in `index.html` (and the `telephone` in the JSON-LD), fill
in the rates, and remove the three noindex switches described under
Deployment.

```
index.html          All content and structure
css/tokens.css      Every colour, size and easing. Theme lives here.
css/main.css        Layout and components. Reads tokens only: no literal colours.
js/app.js           Mobile nav, scroll reveals, WhatsApp booking
RESEARCH.md         What is known about the business, and what still isn't
```

---

## Deployment

Hosted on Vercel, wired to this repository. **Pushing to `main` deploys** -
there is no manual step, and nothing should ever be shipped with
`vercel deploy` from a laptop, or production stops matching `main`.

The site is deliberately kept out of search while it is an unapproved
prototype: `robots.txt`, a `noindex` meta tag, and an `X-Robots-Tag` header
from `vercel.json`. The URL still works perfectly when sent to someone
directly. Remove all three once the client approves going live.

Note the long `…-saqib-ali-javaids-projects.vercel.app` deployment URLs sit
behind Vercel SSO and will ask a stranger to log in. Always share the short
alias above.

---

## Local preview

```bash
cd Prototypes/Transport/spring-cars
python3 -m http.server 8940
# http://localhost:8940
```

Opening `index.html` over `file://` works too.

`?v=1` on the CSS and JS links is cache-busting: bump it after editing a
stylesheet or a browser may serve a stale copy.

---

## One mode now, two later

The page ships **dark only**. There is no toggle, no `localStorage`, no
theme-switching JavaScript, and no second palette loaded on the page: nothing
to strip out and nothing costing bytes.

It is, however, built so a light mode is a small job rather than a rewrite:

- `css/main.css` contains **no literal colour values**. Every colour resolves
  through a variable declared in `css/tokens.css`.
- `<html>` already carries `data-theme="dark"`.
- `css/tokens.css` ends with a commented `[data-theme="light"]` block with the
  values worked out, including a darkened accent: the signage lime fails
  contrast on white, so the light theme drops it to `#5c9c00`.

To turn it on later:

1. Uncomment that block in `tokens.css`.
2. Add a button that sets `document.documentElement.dataset.theme`.
3. Add an inline script in `<head>` that reads the saved choice before first
   paint, so the page never flashes the wrong theme.

That is the whole job. Nothing else needs to change.

---

## What is real and what is placeholder

**Real, sourced from their Google listing** (see `RESEARCH.md`):

- Name, address, plus code, coordinates, phone, 24-hour opening
- The five services: taken word for word off their own storefront signage
- The brand palette: near-black and lime green, matched from the signage
- 5.0 rating from 1 review, and the review itself, attributed to Malik Wahab
- "Driver in uniform" and the airport pickup angle: both from that review

**Placeholder, needs the client.** Every one of these is marked in the markup
with `class="tbd"` and renders as a dashed `Rs --`, so nothing can ship by
accident. Search the HTML for `tbd`:

- **Day rates** on all four fleet cards
- **Airport fares** for all five destination rows
- **The fleet itself**: Corolla, Civic, Prado and Grand Cabin are the classes
  most asked for in Lahore, used as a working draft. There is a visible note
  under the fleet saying exactly that. Confirm the real models before this goes
  anywhere near a live domain.

**Photography.** There is none, deliberately: no stock images that obviously
are not their cars. Each fleet card has a `.car__shot` slot at a fixed 16:10
ratio with a line-drawing placeholder. To drop in a real photo, replace the
contents of the slot:

```html
<div class="car__shot">
  <img src="images/corolla.jpg" alt="Spring Cars Toyota Corolla" loading="lazy">
</div>
```

No CSS changes needed: the ratio and rounding are already on the container.

---

## Booking

The form composes a pre-filled WhatsApp message from its fields and hands it
to WhatsApp. There is no server, no database and no mail provider, and nothing
is sent until the guest presses send inside WhatsApp. This is how bookings
actually get made in this market, and it means the prototype is fully working
from the moment it loads.

Every competitor studied uses WhatsApp as their primary channel too.

---

## Rebranding for another operator

1. `js/app.js`: the two constants at the top:

```js
var WHATSAPP_NUMBER = "923001234567";  // digits only, country code, no "+"
var BUSINESS_NAME   = "Spring Cars";
```

2. `css/tokens.css`: `--accent`, `--accent-hover` and `--accent-ink`.

3. `index.html`: find and replace:

| Find | What it is |
|---|---|
| `Spring Cars` | Brand name: header, footer, title, schema |
| `href="#"` on call and WhatsApp links | Restore as `tel:+92...` and `https://wa.me/92...` |
| `+92 3XX XXXXXXX` | Display phone number |
| `Canal Park` / `Gulberg 2` | Address, in the contact block and schema |
| `maps.app.goo.gl/...` | Directions link |

The `application/ld+json` block in `<head>` also carries the address, phone,
coordinates and rating: update it or search engines will read the old ones.

---

## Notes

- Responsive from 360px up. Navigation collapses to a full-screen panel at
  860px; the fact rail goes 4 → 2 → 1 column.
- `prefers-reduced-motion` is respected: reveals and the status pulse stop.
- Scroll reveals fail safe: if JavaScript never runs, `.no-js` keeps everything
  visible rather than leaving the page blank.
- No external requests except one Google Fonts stylesheet (Archivo). If it
  fails to load the system sans stack carries the design.
- A `LocalBusiness` schema block is included. Their Google listing has no site
  attached, so this is the first machine-readable description of the business
  that exists anywhere.
