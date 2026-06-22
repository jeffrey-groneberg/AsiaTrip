# Asia Trip 2027 ✈️ Helsinki › Singapore › Phú Quốc

A small, static itinerary site for our family trip (19 March – 4 April 2027), built to be hosted on **GitHub Pages**.

## What's inside
- **Overview** — day‑by‑day timeline and a "good to know" note about the inter‑Asia flights.
- **Flights** — the Finnair legs plus the two Singapore ↔ Phú Quốc hops to book separately.
- **Helsinki** — hotel + an 8‑hour, kid‑friendly walking loop (one Google Maps link).
- **Singapore** — hotel + two day routes (Marina Bay and Sentosa).
- **Phú Quốc** — hotel, **3 must‑do family trips**, and a **grocery guide** (with map links).

All sightseeing buttons open a ready‑made route in **Google Maps**, so you can adjust the order or travel mode on the day.

## Files
| File | Purpose |
|------|---------|
| `index.html` | The page content |
| `styles.css` | Styling (responsive, color‑coded per city) |
| `script.js` | Mobile menu, active‑section highlight, back‑to‑top |
| `.nojekyll` | Tells GitHub Pages to serve the files as‑is |

## View locally
Just open `index.html` in a browser, or run a tiny server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Publish on GitHub Pages
1. Push this folder to a GitHub repository.
2. Repo **Settings → Pages**.
3. Under **Build and deployment**, set **Source: Deploy from a branch**, **Branch: `main` / `/ (root)`**, then **Save**.
4. After a minute the site is live at `https://<your-username>.github.io/<repo>/`.

> ℹ️ A GitHub Pages site is public. This page contains travel dates and hotels, so keep that in mind (or use a private repo with GitHub Pro if you'd rather it stay private).
