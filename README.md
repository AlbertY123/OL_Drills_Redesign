# OL Drills — Oxford Latin Course (Redesigned Edition)
PREVIEW https://clever-starship-647198.netlify.app/ol%20drills
A complete, static, production-ready edition of the **Online Latin Drills** for the
*Oxford Latin Course* — 54 chapters of interactive exercises covering cases and
declensions, tenses and moods, syntax, and vocabulary.

This repository is a **clean redesign** of the original drills: the same Latin content
and exercises, rebuilt as a tidy static site with a modern, responsive interface that
runs entirely in the browser with no build step and no dependencies.
---

## Credits & Attribution

This extensive system of drills was created by:

> **Dr. Margaret B. Phillips**
> University of Missouri–St. Louis, Department of Foreign Languages and Literatures

Dr. Phillips' drills are designed to supplement the **_Oxford Latin Course_** (by Maurice
Balme & James Morwood, Oxford University Press) but may be used by students studying with
any Latin curriculum. They were published online by **CLRC Online**:

> **CLRC Online — Online Latin Drills**
> <https://clrconline.com/online_latin_drills/>

This project is an **independent, redesigned static edition** created for ease of study.
It claims no ownership of the educational material — **all credit for the Latin content,
pedagogy, and exercises belongs to Dr. Phillips, CLRC Online, and the original authors.**
If you are the original creator and would like changes or removal, please open an issue and
I will remove it, don't sue me.

Redesigned, restored, and rebuilt by **Albert Yao**.

---

## What this edition adds

- **Single-page application shell** (`index.html`) with a fixed header, a chapter index
  sidebar, and a content viewer — fully responsive, with a slide-over drawer on mobile.
- **Modern, non-blocking feedback.** The original exercises used blocking `alert()`
  dialogs; a small shared runtime (`assets/js/drills.js`) intercepts these and renders
  elegant toast notifications, an animated **score modal** with a progress ring, a slim
  **progress rail**, and **Enter-to-submit** on typed answers — without altering any of
  the exercises' answer keys.
- **A cohesive “Imperivm” theme** — a Roman-antiquity aesthetic in Cinzel & Cormorant
  Garamond, applied consistently across every page (`assets/css/drills.css`).
- **Correctness & hygiene fixes:** all pages converted to UTF-8 (fixing latent mojibake),
  scrape-corrupted characters repaired, and every external image URL upgraded from
  `http://` to `https://` so nothing is blocked as mixed content on an HTTPS host.
- **Restored exercises.** Seven drills the previous archive omitted (chapters 8, 28, 34,
  35 ×2, 39, 43) and the *Poetic Devices* appendix were re-sourced from the original site
  and re-integrated, so every "next exercise" link now resolves.
- **Self-healing illustrations.** Drill images live on third-party academic servers prone
  to link-rot; any image that fails to load now removes itself gracefully (no broken-image
  icons), so the page always looks intact.
- **Respects `prefers-reduced-motion`** for accessibility.

---

## 📁 Project structure

```
.
├── index.html              # Application root (the shell)
├── pages/
│   ├── welcome.html        # Default view — home, instructions & credits
│   └── toc.html            # Chapter index (sidebar)
├── chapters/
│   ├── chap1.html … chap54.html   # Chapter intro pages
│   ├── aspect.html         # Supplementary note (Ch. 17)
│   ├── latdevices.html     # Poetic & rhetorical devices (Ch. 41+)
│   └── drills/
│       └── ch1a.html …     # 150 interactive drill exercises
├── assets/
│   ├── css/drills.css      # The shared theme + runtime UI styles
│   ├── js/drills.js        # Shared runtime (feedback, keyboard, image fallback)
│   └── favicon.svg
├── .nojekyll               # Serve files verbatim on GitHub Pages
├── .gitattributes          # Normalise line endings
├── .gitignore
└── README.md
```

No frameworks, no bundler, no `node_modules` — just static HTML, CSS, and a single
vanilla-JS file.

---

## Hosting on GitHub Pages

1. Push this repository to GitHub.
2. In **Settings → Pages**, set the source to the `main` branch, root (`/`) folder.
3. Your site will be served at `https://<user>.github.io/<repo>/`, entry point `index.html`.

The included `.nojekyll` file ensures GitHub Pages serves every file as-is.

### Running locally

Because the shell uses `<iframe>`s, open it through a local web server rather than the
`file://` protocol:

```bash
# Python 3
python -m http.server 8000
# then visit http://localhost:8000
```

---

## Browser support

Any modern evergreen browser (Chrome, Edge, Firefox, Safari). Some drill illustrations
link to images on third-party academic servers; if one of those hosts is offline the
image simply removes itself, and the exercise is unaffected.
