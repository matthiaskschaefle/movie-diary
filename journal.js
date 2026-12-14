// journal.js — Journal page
//
// HOW TO READ THIS FILE
// Follow the STEP numbers. They follow what happens on the page, not the order
// of the lines, so search for "STEP 2", "STEP 3" and so on to jump around.
// FR numbers are the requirements from the brief.
//
// PART 1 · Page load: show the journal
//   STEP 1  Setup: fixed values and page elements
//   STEP 2  Start: draw the journal (bottom of the file)      FR015
//   STEP 3  Draw the list, or the empty message               FR015
//   STEP 4  Read saved favourites                             FR015
//   STEP 5  Build one journal entry                           FR015
//
// PART 2 · Notes
//   STEP 6  Save a note                                       FR016
//   STEP 7  Clear "Saved" when the user types again           FR016
//
// PART 3 · Remove
//   STEP 8  Remove a film                                     FR017


// ═══ PART 1 · PAGE LOAD ═════════════════════════════════════════════════

// ─── STEP 1 · Setup ────────────────────────────────────────────────────────────
// Fixed values are kept in constants; page elements are selected once.
// Next: STEP 2 (bottom of the file).
const STORAGE_KEY = "favourites";
const POSTER_BASE = "https://image.tmdb.org/t/p/w342";
const EMPTY_MESSAGE =
  "Your journal is empty. Save a movie from the home page to see it here.";

// Page elements.
const journalList = document.querySelector("#journal-list");
const journalEmpty = document.querySelector("#journal-empty");
const journalItemTemplate = document.querySelector("#journal-item-template");

// ─── STEP 4 · Read saved favourites (FR015) ────────────────────────────────────
// Returns [] if nothing is saved or the data is broken.
// Next: back to STEP 3.
function readFavourites() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];

  try {
    // localStorage only stores text, so parse it back into data.
    const favourites = JSON.parse(saved);
    // Only accept a real array.
    return Array.isArray(favourites) ? favourites : [];
  } catch (error) {
    // Bad JSON must not crash the page.
    return [];
  }
}

// Turns "2008-07-18" into "2008". Shows "—" if there is no date.
function getYear(releaseDate) {
  if (!releaseDate) return "—";
  return releaseDate.slice(0, 4);
}

// Without a poster, show a small title block instead of a broken image.
function createPosterFallback(title) {
  const fallback = document.createElement("div");
  fallback.setAttribute("aria-hidden", "true");
  fallback.className =
    "flex aspect-2/3 w-24 shrink-0 items-center justify-center self-start rounded-md bg-surface p-2 text-center font-display text-sm leading-tight text-muted outline -outline-offset-1 outline-white/10 sm:w-28 sm:text-base";
  fallback.textContent = title;
  return fallback;
}

// ─── STEP 5 · Build one journal entry (FR015) ──────────────────────────────────
// Copies the HTML template and fills in one movie.
// Next: STEP 6.
function createJournalItem(movie) {
  const item = journalItemTemplate.content.cloneNode(true).querySelector("article");
  const id = String(movie.id);

  // Title and year.
  item.querySelector("h2").textContent = movie.title;
  item.querySelector("[data-year]").textContent = getYear(movie.release_date);

  // Poster, or the fallback block.
  const img = item.querySelector("img");
  if (movie.poster_path) {
    img.src = POSTER_BASE + movie.poster_path;
    img.alt = "Poster of " + movie.title;
  } else {
    img.replaceWith(createPosterFallback(movie.title));
  }

  // Saved note, or an empty textarea.
  const noteField = item.querySelector("[data-note]");
  noteField.value = movie.note || "";

  // Give every row its own ids and data-id values.
  noteField.id = "note-" + id;
  item.querySelector("label").htmlFor = "note-" + id;
  item.querySelector("[data-status]").id = "note-status-" + id;
  item.querySelector('[data-action="save-note"]').dataset.id = id;
  item.querySelector('[data-action="remove"]').dataset.id = id;

  return item;
}

// ─── STEP 3 · Draw the list, or the empty message (FR015) ──────────────────────
// Next: STEP 4, then STEP 5 for each movie.
function renderJournal() {
  const favourites = readFavourites();
  // Clear old rows before drawing again.
  journalList.replaceChildren();

  if (favourites.length === 0) {
    // #journal-empty stays in the page; only its text changes.
    journalEmpty.textContent = EMPTY_MESSAGE;
    return;
  }
  // With movies to show, clear the message so it is hidden.
  journalEmpty.textContent = "";

  // One entry per favourite.
  for (const movie of favourites) {
    journalList.appendChild(createJournalItem(movie));
  }
}


// ═══ PART 2 · NOTES ═════════════════════════════════════════════════════

// ─── STEP 6 · Save a note (FR016) ──────────────────────────────────────────────
// The note stays after a reload.
// Next: STEP 7.

// Write the favourites array back to localStorage as JSON.
function writeFavourites(favourites) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favourites));
}

// One click listener for the whole list (event delegation).
journalList.addEventListener("click", function (e) {
  // Was the click on a "Save note" button?
  const saveButton = e.target.closest('[data-action="save-note"]');
  if (!saveButton || !journalList.contains(saveButton)) return;

  // Which movie (data-id), and which row (<article>).
  const movieId = saveButton.dataset.id;
  const item = saveButton.closest("article");
  if (!item || !movieId) return;

  // This row's textarea and status text.
  const noteField = item.querySelector("[data-note]");
  const statusEl = item.querySelector("[data-status]");
  const note = noteField.value;

  // Load favourites, update this movie's note, save again.
  const favourites = readFavourites();
  const movie = favourites.find(function (entry) {
    return String(entry.id) === movieId;
  });
  if (!movie) return;

  movie.note = note;
  writeFavourites(favourites);
  // Show "Saved" next to the button.
  statusEl.textContent = "Saved";
});

// ─── STEP 7 · Clear "Saved" when the user types again (FR016) ──────────────────
// So the message does not look out of date.
journalList.addEventListener("input", function (e) {
  const noteField = e.target.closest("[data-note]");
  if (!noteField || !journalList.contains(noteField)) return;

  const item = noteField.closest("article");
  const statusEl = item && item.querySelector("[data-status]");
  if (statusEl) statusEl.textContent = "";
});


// ═══ PART 3 · REMOVE ════════════════════════════════════════════════════

// ─── STEP 8 · Remove a film (FR017) ────────────────────────────────────────────
// Deletes the film and its note, then draws the list again (STEP 3).
journalList.addEventListener("click", function (e) {
  const removeButton = e.target.closest('[data-action="remove"]');
  if (!removeButton || !journalList.contains(removeButton)) return;

  const movieId = removeButton.dataset.id;
  if (!movieId) return;

  const favourites = readFavourites();
  const updatedFavourites = favourites.filter(function (movie) {
    return String(movie.id) !== movieId;
  });

  writeFavourites(updatedFavourites);
  renderJournal();
});


// ═══ PART 1 · PAGE LOAD, the starting point ═════════════════════════════

// ─── STEP 2 · Start: draw the journal (FR015) ──────────────────────────────────
// Last in the file so that all functions above already exist.
// Next: STEP 3.
renderJournal();
