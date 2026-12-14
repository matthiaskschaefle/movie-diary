// main.js — Homepage
//
// HOW TO READ THIS FILE
// Follow the STEP numbers. They follow what happens on the page, not the order
// of the lines, so search for "STEP 2", "STEP 3" and so on to jump around.
// FR numbers are the requirements from the brief.
//
// PART 1 · Page load: popular movies
//   STEP 1   Setup: page elements and storage key
//   STEP 2   Start: load popular movies (bottom of the file)   FR009, FR013
//   STEP 3   Ask for the popular movies                        FR009
//   STEP 4   Fetch from TMDB                                   FR009
//   STEP 5   Keep only the fields we need                      FR009
//   STEP 6   Draw one card per movie                           FR011
//
// PART 2 · Favourites
//   STEP 7   Read and check saved favourites                   FR014
//   STEP 8   Show the button as saved or not saved             FR014
//   STEP 9   Handle a click on the favourite button            FR014
//   STEP 10  Add or remove a favourite                         FR012
//
// PART 3 · Search
//   STEP 11  Handle the search form                            FR010, FR013
//   STEP 12  Search TMDB by title                              FR010
//   STEP 13  Show the results in the dialog                    FR010


// ═══ PART 1 · PAGE LOAD ═════════════════════════════════════════════════

// ─── STEP 1 · Setup ────────────────────────────────────────────────────────────
// The page elements the script works with.
// Next: STEP 2 (bottom of the file).
const searchForm = document.querySelector("#search-form");
const searchMsg = document.querySelector("#search-message");
const searchResults = document.querySelector("#search-results");
const statusMessage = document.querySelector("#status-message");
const dialog = document.getElementById("search-dialog");
const closeButton = document.getElementById("close");

// Name the favourites are saved under in localStorage.
const STORAGE_KEY = "favourites";

// ─── STEP 4 · Fetch from TMDB (FR009) ──────────────────────────────────────────
// Used by both popular movies and search. Throws if the request fails.
// Next: STEP 5.

const fetchMovies = async (path) => {
  const res = await fetch(`https://api.themoviedb.org/3${path}`, {
    headers: { Authorization: `Bearer ${TMDB_TOKEN}` },
  });

  if (!res.ok) {
    throw new Error(`TMDB request failed (${res.status})`);
  }

  const data = await res.json();
  const results = data.results || [];
  const movies = results.map(toMovie);
  return movies;
};

// ─── STEP 5 · Keep only the fields we need (FR009) ─────────────────────────────
// Next: back to STEP 2, which passes the movies to STEP 6.
function toMovie(m) {
  return {
    id: m.id,
    title: m.title,
    release_date: m.release_date,
    poster_path: m.poster_path,
    overview: m.overview,
  };
}


// ─── STEP 3 · Ask for the popular movies (FR009) ───────────────────────────────
// 20 movies per page; TMDB stops at page 500.
// Next: STEP 4.

const getPopular = (page = 1) => fetchMovies(`/discover/movie?include_adult=false&include_video=false&language=en-US&page=${page}&sort_by=popularity.desc`);





// ═══ PART 3 · SEARCH ════════════════════════════════════════════════════

// ─── STEP 12 · Search TMDB by title (FR010) ────────────────────────────────────
// Returns an empty list if nothing was typed. Uses STEP 4.
// Next: STEP 13.
const searchMovies = async (query = "", page = 1) => {
    if (!query.trim()) {
        console.log("Type something to search for.");
        return [];
    }
    return fetchMovies(
        `/search/movie?query=${encodeURIComponent(query.trim())}&page=${page}`,
    );
};


// ─── STEP 11 · Handle the search form (FR010, FR013) ───────────────────────────
// Start of the search: runs on submit, opens the dialog and shows loading,
// results, "nothing found" or an error message.
// Next: STEP 12.
searchForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.currentTarget;
  const searchInput = form.querySelector("#search-input").value.trim();

  if (!searchInput) {
    searchMsg.textContent = "Type something to search for.";
    return;
  }

  searchMsg.textContent = "Loading movies…";
  if (!dialog.open) dialog.showModal();

  try {
    // fetchMovies returns the array directly.
    const films = await searchMovies(searchInput, 1);

    renderFilms(films);
    searchMsg.textContent = films.length
      ? `Found ${films.length} movies.`
      : "No movies found.";

    form.reset();
  } catch (error) {
    console.error(error);
    searchMsg.textContent = `Could not load movies: ${error.message}`;
    searchResults.replaceChildren();
  }
});

// ─── STEP 13 · Show the results in the dialog (FR010) ──────────────────────────
// renderFilms fills the list, createFilmCard builds each row.
// The close button shuts the dialog.
function createFilmCard(film) {
  const item = document.createElement("li");
  const article = document.createElement("article");
  article.className = "flex gap-4 px-2 py-4";

  if (film.poster_path) {
    const poster = document.createElement("img");
    poster.src = `https://image.tmdb.org/t/p/w185${film.poster_path}`;
    poster.alt = `Poster for ${film.title || "Untitled"}`;
    poster.loading = "lazy";
    poster.className = "h-24 w-16 shrink-0 rounded object-cover";
    article.appendChild(poster);
  }

  const details = document.createElement("div");
  details.className = "min-w-0";

  const title = document.createElement("h3");
  title.className = "font-medium text-ink";
  title.textContent = film.title || "Untitled";

  const year = document.createElement("p");
  year.className = "mt-1 text-sm text-muted";
  year.textContent = film.release_date?.slice(0, 4) || "Release date unknown";

  const overview = document.createElement("p");
  overview.className = "mt-2 text-sm leading-relaxed text-muted";
  overview.textContent = film.overview || "No description available.";

  details.append(title, year, overview);
  article.appendChild(details);
  item.appendChild(article);

  return item;
}

function renderFilms(filmList) {
  searchResults.replaceChildren(
    ...filmList.map((film) => createFilmCard(film)),
  );
}
closeButton.addEventListener("click", () => {
  dialog.close();
});





// ═══ PART 1 · PAGE LOAD, continued ══════════════════════════════════════

// ─── STEP 6 · Draw one card per movie (FR011) ──────────────────────────────────
// Image, title and year for each movie.
// Next: STEP 7.
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w342";
const FALLBACK_CLASSES = "flex h-full w-full items-center justify-center bg-surface p-4 text-center font-display text-xl leading-tight text-muted";

/**
 * Draws one card per movie inside the #movie-grid section,
 * using the markup from #movie-card-template.
 * @param {Array<{id: number, title: string, poster_path: string|null, release_date: string}>} movies - Movies from TMDB
 */
function renderMovies(movies) {
  const template = document.getElementById("movie-card-template");
  const grid = document.getElementById("movie-grid");

  // Remember the movies on the page so a click can find one by its id.
  currentMovies = movies;

  // Clear the grid first so the cards don't show up twice.
  grid.replaceChildren();

  for (const movie of movies) {
    // Copy the template so every movie gets its own card.
    const card = template.content.cloneNode(true);

    const img = card.querySelector("img");
    const title = card.querySelector("h2");
    const yearEl = card.querySelector("[data-year]");
    const button = card.querySelector("button");

    title.textContent = movie.title;

    // Show only the year, or a dash when TMDB has no date.
    yearEl.textContent = movie.release_date ? movie.release_date.slice(0, 4) : "—";

    // Use the poster when there is one, otherwise show the title in its place.
    if (movie.poster_path) {
      img.src = IMAGE_BASE_URL + movie.poster_path;
    } else {
      const fallback = document.createElement("div");
      fallback.className = FALLBACK_CLASSES;
      fallback.textContent = movie.title;
      fallback.setAttribute("aria-hidden", "true");
      img.replaceWith(fallback);
    }

    // Store the movie id on the button so STEP 9 can find the movie later.
    button.dataset.id = movie.id;
    // Show the button as saved when the movie is already in the journal (STEP 8).
    setButtonState(button, movie.title, isFavourite(movie.id));

    grid.append(card);
  }
}


// ═══ PART 2 · FAVOURITES ════════════════════════════════════════════════

// ─── STEP 7 · Read and check saved favourites (FR014) ──────────────────────────
// Next: STEP 8.

// The movies that are on the page right now.
let currentMovies = [];

// Read saved favourites. Returns [] if nothing is saved or the data is broken.
function readFavourites() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];

  try {
    const favourites = JSON.parse(saved);
    return Array.isArray(favourites) ? favourites : [];
  } catch (error) {
    return [];
  }
}

// Write the favourites list back to localStorage.
function saveFavourites(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// Is this movie already saved? Ids are compared as text because data-id is
// always a string and TMDB gives a number.
function isFavourite(id) {
  return readFavourites().some((movie) => String(movie.id) === String(id));
}

// ─── STEP 10 · Add or remove a favourite (FR012) ───────────────────────────────
// Movies are stored as objects in an array in localStorage.
// The Journal page reads them from there.

// Add a movie, with an empty note for the journal.
function addFavourite(movie) {
  const favourites = readFavourites();
  // Don't save the same movie twice.
  if (isFavourite(movie.id)) return;

  favourites.push({
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    release_date: movie.release_date,
    overview: movie.overview,
    note: "",
  });
  saveFavourites(favourites);
}

// Remove a movie by its id.
function removeFavourite(id) {
  const favourites = readFavourites().filter((movie) => String(movie.id) !== String(id));
  saveFavourites(favourites);
}

// ─── STEP 8 · Show the button as saved or not saved (FR014) ────────────────────
// Sets aria-pressed and the label ("Save" or "Remove").
// Next: STEP 9.
function setButtonState(button, title, saved) {
  button.setAttribute("aria-pressed", saved ? "true" : "false");
  if (saved) {
    button.setAttribute("aria-label", "Remove " + title + " from journal");
  } else {
    button.setAttribute("aria-label", "Save " + title + " to journal");
  }
}

// ─── STEP 9 · Handle a click on the favourite button (FR014) ───────────────────
// One listener on the grid handles every card. Only the clicked button
// changes; the list is not drawn again.
// Next: STEP 10.
const movieGrid = document.getElementById("movie-grid");

movieGrid.addEventListener("click", (event) => {
  // The click can land on the heart icon, so look for the button around it.
  const button = event.target.closest("button[data-id]");
  if (!button || !movieGrid.contains(button)) return;

  const id = button.dataset.id;
  const movie = currentMovies.find((m) => String(m.id) === id);
  if (!movie) return;

  // Already saved: remove it. Otherwise: save it.
  if (isFavourite(id)) {
    removeFavourite(id);
    setButtonState(button, movie.title, false);
  } else {
    addFavourite(movie);
    setButtonState(button, movie.title, true);
  }
});



// ═══ PART 1 · PAGE LOAD, the starting point ═════════════════════════════

// ─── STEP 2 · Start: load popular movies (FR009, FR013) ────────────────────────
// The one thing that runs on page load. It is at the end of the file so that
// everything above already exists. Shows loading, then the movies, "none
// found" or an error.
// Next: STEP 3, then STEP 6.

  async function loadPopularFilms() {
  statusMessage.textContent = "Loading popular movies…";
  movieGrid.replaceChildren();

  try {
  const movies = await getPopular(1);
    renderMovies(movies);


    // Empty state (FR013).
    statusMessage.textContent = movies.length
      ? ""
      : "No popular movies found.";
  } catch (error) {
    // Error state (FR013): TMDB is down, the token is wrong or there is no connection.
    console.error("Could not load popular movies:", error);
    statusMessage.textContent =
      "Could not load popular movies. Check your connection and try again.";
    statusMessage.classList.replace("text-muted", "text-danger");
  }
  }

  loadPopularFilms()
