# DESIGN.md · Movie Diary

## 1. Intent

The page is a dark screening room and the posters are the film. The UI stays warm, quiet and low-contrast in its chrome so the poster grid is what you look at. One accent, amber like a cinema marquee bulb, marks the current page, focus, and a saved favourite. Nothing else gets color.

Scope: this file only styles what PLAN.md puts in scope: navbar on both pages, popular movies grid with cards (poster, title, year, favourite button), search form and results dialog, favourite toggle state, journal list with note, save and remove buttons, loading/error/empty/no-results messages, responsive layout. We don't add ratings, trailers, detail views, sorting, filters, pagination, accounts, hero banners, or animation libraries.

## 2. Setup (Tailwind v4 browser CDN)

The template already loads Tailwind v4 from `https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4`. Keep that tag. v4 has no `tailwind.config` script; custom tokens go in a `<style type="text/tailwindcss">` block in `<head>`.

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
<style type="text/tailwindcss">
  @theme {
    --color-canvas: #0E0D0B;
    --color-surface: #171512;
    --color-raised: #1F1C18;
    --color-line: #3A352E;
    --color-field: #7A7264;
    --color-ink: #F1EBDD;
    --color-muted: #A9A091;
    --color-accent: #E8B84A;
    --color-accent-hover: #F2C868;
    --color-on-accent: #14110A;
    --color-danger: #ED6A6E;
    --color-danger-hover: #F49A9C;
    --font-display: "Instrument Serif", Georgia, serif;
    --font-sans: "Instrument Sans", system-ui, sans-serif;
  }
</style>
```

Page shell: `<body class="min-h-screen bg-canvas font-sans text-ink antialiased">`, content in `<main class="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">`.

## 3. Color roles

Each token maps to its Tailwind name: `canvas` #0E0D0B (page), `surface` #171512 (header, journal item, poster fallback), `raised` #1F1C18 (dialog, inputs, textarea), `line` #3A352E (decorative hairlines), `field` #7A7264 (input borders, about 3.6:1 against `raised`), `ink` #F1EBDD (primary text), `muted` #A9A091 (year, placeholders, inactive nav, status), `accent` #E8B84A (active nav, focus ring, saved favourite, primary button), `accent-hover` #F2C868, `on-accent` #14110A (text on amber), `danger` #ED6A6E (errors, remove), `danger-hover` #F49A9C.

Rules: amber is for state and focus only, never as a background wash. No gradients, no blur/glass effects, no glow shadows. Poster colors provide all the variety the page needs.

## 4. Typography

Two families from one superfamily: Instrument Serif for the wordmark and page/dialog headings, Instrument Sans for everything else.

- Wordmark: `font-display text-2xl leading-none tracking-tight text-ink`
- Page heading (h1): `font-display text-4xl leading-[1.1] tracking-tight text-ink sm:text-5xl`
- Dialog heading (h2): `font-display text-2xl leading-tight text-ink`
- Card title (h2): `text-sm font-medium leading-snug text-ink line-clamp-2 sm:text-base`
- Year: `text-sm text-muted tabular-nums`
- Body, inputs, notes: `text-base leading-relaxed` (16px, also stops iOS zoom on focus)
- Buttons, nav links: `text-sm font-medium sm:text-base`

Rules: sentence case everywhere, no uppercase tracked labels, no eyebrow text above headings. Years use `tabular-nums`. Long titles clamp to 2 lines with `line-clamp-2` and keep the full title in the element's text. When a film has no `release_date`, the year element shows an em dash (—), so every card and row keeps the same height.

## 5. Spacing, radius, elevation

- Spacing scale: Tailwind defaults only (4, 8, 12, 16, 24, 32, 48). No arbitrary pixel values except line-heights above.
- Page gutter `px-4 sm:px-6 lg:px-8`; section gap `py-8`; grid gap `gap-x-4 gap-y-6 sm:gap-x-5 sm:gap-y-8`.
- Radius: posters and thumbnails `rounded-md` (6px), buttons/inputs/journal items `rounded-lg` (8px), dialog `rounded-xl` (12px), favourite button `rounded-full`.
- Elevation: no drop shadows on cards. Depth comes from surface steps (canvas, surface, raised) plus 1px `border-line`. The dialog is the only floating layer and uses `shadow-2xl shadow-black/60`.
- Posters get a 1px inner outline so dark posters keep an edge: `outline -outline-offset-1 outline-white/10`.

## 6. Components

Shared focus ring, written as `FOCUS` below: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`.

### 6.1 Header and navbar (FR008, both pages)
The wordmark, the `<nav>` and (on `index.html` only) the search form are siblings inside `<header>`. The form is not part of the nav. DOM order matches visual order: wordmark, links, search.

```html
<header class="border-b border-line bg-surface">
  <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
    <a href="index.html" class="font-display text-2xl leading-none tracking-tight text-ink FOCUS">Movie Diary</a>
    <nav aria-label="Main" class="ml-auto">
      <ul class="flex items-center gap-1">
        <li><a href="index.html" aria-current="page" class="rounded-lg px-3 py-2 text-sm font-medium text-accent underline decoration-2 underline-offset-8 sm:text-base FOCUS">Home</a></li>
        <li><a href="journal.html" class="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-ink sm:text-base FOCUS">Journal</a></li>
      </ul>
    </nav>
    <!-- index only: search form, see 6.2 -->
  </div>
</header>
```

Layout by breakpoint:
- Below `md`: row 1 is wordmark left, links right (`ml-auto` on the nav). The form is `w-full`, so it wraps onto row 2 at full width.
- From `md`: one row. Wordmark left, then links and form together on the right (`md:w-auto`, input `md:w-64`).
- `journal.html` has no form, so it is always one row.

Active link: `aria-current="page"` plus amber text and a 2px amber underline. Inactive: `text-muted`, hover `text-ink`. On `journal.html` the states swap.

### 6.2 Search form (index only)
A screen-reader-only label; the placeholder is the only visible cue.

```html
<form id="search-form" role="search" class="flex w-full items-center gap-2 md:w-auto">
  <label for="search-input" class="sr-only">Search movies</label>
  <input id="search-input" name="query" type="search" placeholder="Search movies" autocomplete="off"
    class="h-10 min-w-0 flex-1 rounded-lg border border-field bg-raised px-3 text-base text-ink placeholder:text-muted focus-visible:border-accent FOCUS md:w-64" />
  <button type="submit"
    class="h-10 shrink-0 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent transition-[color,background-color,scale] duration-150 ease-out hover:bg-accent-hover active:scale-[0.97] sm:text-base FOCUS">Search</button>
</form>
```

### 6.3 Movie grid and card (FR009, FR011)
Grid container: `<section id="movie-grid" aria-label="Popular movies" class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">`.
Breakpoints: 2 columns below 640px, 3 from `sm`, 4 from `md`, 5 from `lg`, 6 from `xl`.

Card, kept inside `<template id="movie-card-template">`:

```html
<article class="flex flex-col gap-2">
  <div class="relative aspect-2/3 overflow-hidden rounded-md bg-surface outline -outline-offset-1 outline-white/10">
    <img class="h-full w-full bg-surface object-cover" src="https://image.tmdb.org/t/p/w342/POSTER_PATH" alt="" loading="lazy" width="342" height="513" />
    <button type="button" data-id="MOVIE_ID" aria-pressed="false" aria-label="Save MOVIE_TITLE to journal"
      class="group absolute bottom-2 right-2 grid size-10 place-items-center rounded-full border border-white/20 bg-canvas/80 text-ink transition-[color,background-color,border-color,scale] duration-150 ease-out hover:border-accent hover:text-accent active:scale-95 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent FOCUS"><!-- heart icon --></button>
  </div>
  <h2 class="text-sm font-medium leading-snug text-ink line-clamp-2 sm:text-base">MOVIE_TITLE</h2>
  <p class="text-sm text-muted tabular-nums">YEAR</p>
</article>
```

The poster `<img>` has `alt=""` because the title heading sits right under it.

Poster fallback when `poster_path` is null: replace the `<img>` with
`<div aria-hidden="true" class="flex h-full w-full items-center justify-center bg-surface p-4 text-center font-display text-xl leading-tight text-muted">MOVIE_TITLE</div>`.
It repeats the title visually, so it is hidden from screen readers. No broken-image icon, no "No image" label.

The card has no hover lift and no overlay. Only the favourite button reacts.

### 6.4 Favourite button (FR012, FR014)
Icon-only round button, 40x40px, over the bottom-right corner of the poster. One inline SVG heart in `currentColor`. It appears on cards only, not in search results.

The accessible name is fixed: "Save MOVIE_TITLE to journal". State lives in `aria-pressed` ("true" when the film is in the journal), which screen readers announce as pressed / not pressed. The script flips `aria-pressed` and nothing else; the label never changes.

The look is tied to the same attribute with the `aria-pressed:` variant, so styling and state can't drift apart: `aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent`. Heart: `<svg class="size-5 fill-none stroke-current stroke-2 group-aria-pressed:fill-current" aria-hidden="true">`.

### 6.5 Search dialog (FR010)
Native `<dialog id="search-dialog">`, centered, max width 36rem, results scroll inside. It is opened with `showModal()` in `main.js` so the backdrop and top layer apply.

```html
<dialog id="search-dialog" aria-labelledby="search-dialog-title"
  class="m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl border border-line bg-raised p-0 text-ink shadow-2xl shadow-black/60 backdrop:bg-canvas/80 open:flex open:max-h-[85dvh] open:flex-col">
  <div class="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-5">
    <h2 id="search-dialog-title" class="font-display text-2xl leading-tight">Search results</h2>
    <form method="dialog">
      <button aria-label="Close search results" class="grid size-10 place-items-center rounded-full text-muted transition-[color,background-color,scale] duration-150 ease-out hover:bg-surface hover:text-ink active:scale-95 FOCUS">
        <!-- x icon, 20px, currentColor, aria-hidden="true" -->
      </button>
    </form>
  </div>
  <p id="search-message" role="status" class="px-4 py-6 text-center text-base leading-relaxed text-muted text-pretty empty:py-0 sm:px-5"></p>
  <ul id="search-results" class="flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-2 py-1 sm:px-3"></ul>
</dialog>
```

The `open:` variants matter: plain `flex` on a `<dialog>` would override the browser's `display: none` and show it while closed. The close button sits in `<form method="dialog">`, so it closes the dialog without any script.

`#search-message` is always in the DOM. It is empty when there are results, and gets the no-results or search-error text otherwise (copy in 6.6). For the error, swap `text-muted` for `text-danger`. `empty:py-0` collapses it while empty.

Result row (one `<li>` per result): thumbnail, title and year only. No favourite button.

```html
<li class="flex items-center gap-3 px-2 py-3 sm:gap-4">
  <img class="aspect-2/3 w-12 shrink-0 rounded-md bg-surface object-cover outline -outline-offset-1 outline-white/10 sm:w-14" src="https://image.tmdb.org/t/p/w92/POSTER_PATH" alt="" loading="lazy" width="92" height="138" />
  <div class="min-w-0 flex-1">
    <p class="truncate text-base font-medium text-ink">MOVIE_TITLE</p>
    <p class="text-sm text-muted tabular-nums">YEAR</p>
  </div>
</li>
```

Thumbnails use the `w92` image size. The row thumbnail has `alt=""` because the title is beside it. Missing poster: a `<div aria-hidden="true">` with the same size and `bg-surface`, no text. Every poster gets `bg-surface` so a slow or broken image never shows the browser's broken-image icon on a light box.

### 6.6 Status, empty and error messages (FR013)
- Index: `<p id="status-message" role="status">`
- Journal: `<p id="journal-empty" role="status">`
- Dialog: `<p id="search-message" role="status">` (6.5)

`role="status"` already implies `aria-live="polite"`, so we don't add it. These elements stay in the DOM the whole time; the script only changes their text, and sets it to an empty string when there is nothing to say. Do not toggle `hidden` or re-create them, or screen readers may miss the update.

Base (page messages): `mx-auto max-w-prose py-12 text-center text-base leading-relaxed text-muted text-pretty empty:py-0`
Error: swap `text-muted` for `text-danger`.

Copy, plain and specific, no "Oops":
- Loading: "Loading popular movies…"
- Load error: "The movies could not be loaded. Check your connection and reload the page."
- No results: "No movies found for “QUERY”. Try another title."
- Search error: "The search did not work. Check your connection and try again."
- Journal empty: "Your journal is empty. Save a movie from the home page to see it here."
- Missing release year: "—" (em dash)
- Note saved: "Saved"

No spinners, skeletons or icons.

### 6.7 Journal item (FR015, FR016, FR017)
List: `<section id="journal-list" aria-label="Favourite movies" class="flex flex-col gap-4">`. Each item is a row: poster left, details right. On small screens everything stacks, full width.

```html
<article class="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:flex-row">
  <img class="aspect-2/3 w-24 shrink-0 self-start rounded-md bg-surface object-cover outline -outline-offset-1 outline-white/10 sm:w-28" src="https://image.tmdb.org/t/p/w342/POSTER_PATH" alt="Poster of MOVIE_TITLE" loading="lazy" />
  <div class="flex min-w-0 flex-1 flex-col gap-3">
    <div>
      <h2 class="text-lg font-medium leading-snug text-ink">MOVIE_TITLE</h2>
      <p class="text-sm text-muted tabular-nums">YEAR</p>
    </div>
    <label for="note-MOVIE_ID" class="text-sm font-medium text-muted">Your note</label>
    <textarea id="note-MOVIE_ID" rows="3" placeholder="Write a note about this movie"
      class="-mt-2 w-full resize-y rounded-lg border border-field bg-raised px-3 py-2 text-base leading-relaxed text-ink placeholder:text-muted focus-visible:border-accent FOCUS"></textarea>
    <div class="flex items-center gap-3">
      <button type="button" data-id="MOVIE_ID"
        class="rounded-lg border border-field px-3 py-2 text-sm font-medium text-ink transition-[color,border-color,scale] duration-150 ease-out hover:border-accent hover:text-accent active:scale-[0.97] FOCUS">Save note</button>
      <p id="note-status-MOVIE_ID" role="status" class="text-sm text-muted"></p>
    </div>
    <button type="button" data-id="MOVIE_ID"
      class="self-start rounded-lg border border-danger/60 px-3 py-2 text-sm font-medium text-danger transition-[color,background-color,border-color,scale] duration-150 ease-out hover:border-danger hover:bg-danger/10 hover:text-danger-hover active:scale-[0.97] FOCUS">Remove from journal</button>
  </div>
</article>
```

Notes are saved with the explicit "Save note" button, a secondary outline button in `ink`. The status `<p>` next to it starts empty and shows "Saved" after a save; it stays in the DOM like the other status elements. Clear it again when the user edits the note.

The remove button is an outline button in danger color, not a filled red block, so a list of favourites doesn't read as a list of warnings. `overview` is stored but not displayed; no requirement needs it.

## 7. Interaction states

- Focus, every interactive element (links, inputs, buttons, textarea): `FOCUS` from section 6. Never remove outlines without this replacement. Inputs also use `focus-visible:border-accent`.
- Hover: color changes only (text, background, border). No scale, lift or shadow on hover. Nothing depends on hover to be understood.
- Active (press): buttons `active:scale-[0.97]`, icon buttons `active:scale-95`, 150ms.
- Transitions: only `color`, `background-color`, `border-color`, `scale`, 150ms `ease-out`, e.g. `transition-[color,background-color,border-color,scale]`. Tailwind v4 `scale-*` sets the `scale` property, not `transform`, so `transform` in the list would do nothing. Never `transition-all`.
- Dialog: no open/close animation. The native `<dialog>` appears instantly, which suits a search used often.
- Reduced motion: add to the theme block
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition-duration: 0.01ms !important; }
  }
  ```

## 8. Responsive behavior

We keep a responsive, mobile-first layout. There is no separate mobile design; the same markup reflows with Tailwind breakpoints.

- Header as in 6.1: wordmark and links on row 1, search full width on row 2 below `md`; one row from `md`.
- Grid as in 6.3. Cards keep the 2:3 poster at every size.
- Dialog: full width minus 1rem gutters on phones, `max-w-xl` from `sm`, max height `85dvh` with internal scroll.
- Journal item stacks vertically below `sm`, row from `sm`.
- Touch targets at least 40x40px (buttons are `h-10`/`size-10` or `py-2` with text).

## 9. Accessibility

- `<html lang="en">`. One `<h1>` per page ("Popular movies" on index, "Journal" on journal). It may be `sr-only` if the layout doesn't show it, but it stays in the DOM. Card and journal titles are `<h2>`.
- Landmarks: `<header>`, `<nav aria-label="Main">`, `<main>`. The search form is `role="search"` inside the header, outside the nav.
- Every input has a `<label>` tied by `for`/`id` (visible on notes, `sr-only` on search).
- Icon-only buttons have `aria-label`; decorative SVGs get `aria-hidden="true"`.
- Favourite state is exposed by `aria-pressed` with a fixed label, not by color alone; the heart also changes from outline to filled.
- Poster `alt`: `alt=""` on cards and search rows (title adjacent); "Poster of TITLE" in the journal. Poster fallbacks are `aria-hidden="true"`.
- Status messages use `role="status"`, stay in the DOM, and change text only.
- Contrast: all text pairs are at least 4.5:1 (muted on canvas 7.5:1, danger on raised 5.6:1, on-accent on accent 10:1). Input borders `border-field` on `bg-raised` are about 3.6:1.
- Keyboard: dialog closes with Esc (native) and its close button; focus order follows DOM order.

## 10. Don'ts

- No purple/blue gradients, glassmorphism, neon glows, or decorative background patterns.
- No ratings, star icons, genre tags, badges, trailers, "Watch" buttons or links to detail pages.
- No uppercase eyebrow labels, middle-dot meta strings, or arrows on buttons.
- No behavior here. Fetching, rendering and storage live in `main.js` and `journal.js`.
