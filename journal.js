// journal.js — Journal page
// I built FR015 (show the journal) and FR016 (save notes).
// FR017 (remove) is my classmate's task, so I left it empty.


// ─── FR015 · Journal page display ────────────────────────────────────────────
// Here I read favourites from localStorage and list them on the page.

// I keep fixed values in constants so I do not repeat magic strings
const STORAGE_KEY = "favourites";
const POSTER_BASE = "https://image.tmdb.org/t/p/w342";
const EMPTY_MESSAGE =
  "Your journal is empty. Save a movie from the home page to see it here.";

// I select the page elements once when the script loads
const journalList = document.querySelector("#journal-list");
const journalEmpty = document.querySelector("#journal-empty");
const journalItemTemplate = document.querySelector("#journal-item-template");

// I read the saved movies. If anything is missing or broken, I return [].
function readFavourites() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];

  try {
    // I parse the string back into data; localStorage only stores text
    const favourites = JSON.parse(saved);
    // I only accept a real array
    return Array.isArray(favourites) ? favourites : [];
  } catch (error) {
    // I catch bad JSON so the page does not crash
    return [];
  }
}

// I turn "2008-07-18" into "2008". If there is no date, I show "—".
function getYear(releaseDate) {
  if (!releaseDate) return "—";
  return releaseDate.slice(0, 4);
}

// When there is no poster, I build a small title block instead of a broken image
function createPosterFallback(title) {
  const fallback = document.createElement("div");
  fallback.setAttribute("aria-hidden", "true");
  fallback.className =
    "flex aspect-2/3 w-24 shrink-0 items-center justify-center self-start rounded-md bg-surface p-2 text-center font-display text-sm leading-tight text-muted outline -outline-offset-1 outline-white/10 sm:w-28 sm:text-base";
  fallback.textContent = title;
  return fallback;
}

// I clone the HTML template and fill one movie into it
function createJournalItem(movie) {
  const item = journalItemTemplate.content.cloneNode(true).querySelector("article");
  const id = String(movie.id);

  // I set the title and the year
  item.querySelector("h2").textContent = movie.title;
  item.querySelector("[data-year]").textContent = getYear(movie.release_date);

  // I set the poster URL, or I swap in my fallback
  const img = item.querySelector("img");
  if (movie.poster_path) {
    img.src = POSTER_BASE + movie.poster_path;
    img.alt = "Poster of " + movie.title;
  } else {
    img.replaceWith(createPosterFallback(movie.title));
  }

  // I put the saved note into the textarea (or leave it empty)
  const noteField = item.querySelector("[data-note]");
  noteField.value = movie.note || "";

  // I replace MOVIE_ID so every row gets unique ids and data-id values
  noteField.id = "note-" + id;
  item.querySelector("label").htmlFor = "note-" + id;
  item.querySelector("[data-status]").id = "note-status-" + id;
  item.querySelector('[data-action="save-note"]').dataset.id = id;
  item.querySelector('[data-action="remove"]').dataset.id = id;

  return item;
}

// I draw the full list from localStorage
function renderJournal() {
  const favourites = readFavourites();
  // I clear old rows before I draw again
  journalList.replaceChildren();

  if (favourites.length === 0) {
    // I keep #journal-empty in the DOM and only set its text
    journalEmpty.textContent = EMPTY_MESSAGE;
    return;
  }
  // When there are movies, I clear the message text so it visually hides
  journalEmpty.textContent = "";

  // I append one item per favourite
  for (const movie of favourites) {
    journalList.appendChild(createJournalItem(movie));
  }
}


// ─── FR016 · Personal notes ───────────────────────────────────────────────────
// Here I let the user save a note on a movie and keep it after reload.

// I write the favourites array back to localStorage as JSON
function writeFavourites(favourites) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favourites));
}

// I use one click listener on the whole list (event delegation)
journalList.addEventListener("click", function (e) {
  // I check if the click was on a "Save note" button
  const saveButton = e.target.closest('[data-action="save-note"]');
  if (!saveButton || !journalList.contains(saveButton)) return;

  // I read which movie from data-id, and I find that row's <article>
  const movieId = saveButton.dataset.id;
  const item = saveButton.closest("article");
  if (!item || !movieId) return;

  // I grab the textarea text and the status element for this row
  const noteField = item.querySelector("[data-note]");
  const statusEl = item.querySelector("[data-status]");
  const note = noteField.value;

  // I load favourites, find this movie, update note, and save again
  const favourites = readFavourites();
  const movie = favourites.find(function (entry) {
    return String(entry.id) === movieId;
  });
  if (!movie) return;

  movie.note = note;
  writeFavourites(favourites);
  // I show "Saved" next to the button
  statusEl.textContent = "Saved";
});

// When the user types again, I clear "Saved" so it does not look stale
journalList.addEventListener("input", function (e) {
  const noteField = e.target.closest("[data-note]");
  if (!noteField || !journalList.contains(noteField)) return;

  const item = noteField.closest("article");
  const statusEl = item && item.querySelector("[data-status]");
  if (statusEl) statusEl.textContent = "";
});


// ─── FR017 · Remove a film ────────────────────────────────────────────────────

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


// ─── Start ────────────────────────────────────────────────────────────────────
// I call renderJournal at the end so all my functions already exist
renderJournal();
