// main.js — Homepage
//
// This file is yours to type. The section markers below are landmarks and
// nothing else: they name each requirement so that the brief, your GitHub
// issues, the agent and this file all use the same words for the same thing.
//
// Nothing depends on them. Move them, rename them, delete them, write your code
// in a different order — the harness looks at what your code *does*, never at
// where these comments are.
//
// Split them into functions however you like. There are no stubs here on
// purpose: how you break the work up is part of the work.
const searchForm = document.querySelector("#search-form");
const searchMsg = document.querySelector("#search-message");
const searchResults = document.querySelector("#search-results");
const statusMessage = document.querySelector("#status-message");
const dialog = document.getElementById("search-dialog");
const closeButton = document.getElementById("close");

// Level 1: Name our favourites are saved under in localStorage
const STORAGE_KEY = "favourites";

// ─── FR009 · Fetch popular movies ────────────────────────────────────────────
// Fetch the popular movies from TMDB and show them on this page.
// ---------- TMDB ----------
// Level 2: Ask TMDB for a list of films; returns [] if something goes wrong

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

// Level 3: Keep only the fields we need from each TMDB film
function toMovie(m) {
  return {
    id: m.id,
    title: m.title,
    release_date: m.release_date,
    poster_path: m.poster_path,
    overview: m.overview,
  };
}


// Level 4: Popular films, 20 per page; TMDB stops at page 500.

const getPage=1
//fetchMovies(`/discover/movie?include_adult=false&include_video=false&language=en-US&page=${getPage}&sort_by=popularity.desc`)
const getPopular = (page = 1) => fetchMovies(`/discover/movie?include_adult=false&include_video=false&language=en-US&page=${page}&sort_by=popularity.desc`);





// ─── FR010 · Search with dialog ──────────────────────────────────────────────
// A search bar. On submit, show the results — or a "nothing found" message — in
// a <dialog>.
// Level 4: Search films by title
const searchMovies = async (query = "", page = 1) => {
    if (!query.trim()) {
        console.log("Type something to search for.");
        return [];
    }
    return fetchMovies(
        `/search/movie?query=${encodeURIComponent(query.trim())}&page=${page}`,
    );
};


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
    // fetchMovies returns the array directly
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





// ─── FR011 · Movie cards ─────────────────────────────────────────────────────
// One card per movie: image, title, and enough info to be worth looking at.
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w342";
const FALLBACK_CLASSES = "flex h-full w-full items-center justify-center bg-surface p-4 text-center font-display text-xl leading-tight text-muted";

/**
 * I draw one card per movie inside the #movie-grid section,
 * using the markup from #movie-card-template.
 * `@param {Array<{id: number, title: string, poster_path: string|null, release_date: string}>} movies - Movies from TMDB`
 */
function renderMovies(movies) {
  const template = document.getElementById("movie-card-template");
  const grid = document.getElementById("movie-grid");

  // I remember the movies on the page so a click can find the movie by its id.
  currentMovies = movies;

  // I clear the grid first so the cards don't show up twice.
  grid.replaceChildren();

  for (const movie of movies) {
    // I copy the template so every movie gets its own card.
    const card = template.content.cloneNode(true);

    const img = card.querySelector("img");
    const title = card.querySelector("h2");
    const yearEl = card.querySelector("[data-year]");
    const button = card.querySelector("button");

    title.textContent = movie.title;

    // I show only the year, or a dash when TMDB has no date.
    yearEl.textContent = movie.release_date ? movie.release_date.slice(0, 4) : "—";

    // I use the poster when there is one, otherwise I show the title in its place.
    if (movie.poster_path) {
      img.src = IMAGE_BASE_URL + movie.poster_path;
    } else {
      const fallback = document.createElement("div");
      fallback.className = FALLBACK_CLASSES;
      fallback.textContent = movie.title;
      fallback.setAttribute("aria-hidden", "true");
      img.replaceWith(fallback);
    }

    // I store the movie id on the button so FR012 and FR014 can find the movie later.
    button.dataset.id = movie.id;
    // I show the button as saved when the movie is already in my journal.
    setButtonState(button, movie.title, isFavourite(movie.id));

    grid.append(card);
  }
}


// ─── FR014 · The favourite button knows ──────────────────────────────────────
// A card's favourite button shows whether that film is already in the journal,
// and flips when clicked, without the whole list being drawn again.

// I keep the movies that are on the page right now.
let currentMovies = [];

// I read my saved favourites. If nothing is saved or the data is broken, I return [].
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

// I write the favourites list back to localStorage.
function saveFavourites(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// I check if a movie is already saved. I compare the ids as text because data-id is always a string and TMDB gives a number.
function isFavourite(id) {
  return readFavourites().some((movie) => String(movie.id) === String(id));
}

// ─── FR012 · Add to favourites ───────────────────────────────────────────────
// An "add to favourites" button. The movie is stored as an object, in an array,
// in localStorage — the Journal page reads it back out from there.


// I add a movie to my favourites, with an empty note for the journal.
function addFavourite(movie) {
  const favourites = readFavourites();
  // I don't save the same movie twice.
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

// I remove a movie from my favourites by its id.
function removeFavourite(id) {
  const favourites = readFavourites().filter((movie) => String(movie.id) !== String(id));
  saveFavourites(favourites);
}

// I set the button to pressed and "Remove" when the movie is saved, otherwise to "Save".
function setButtonState(button, title, saved) {
  button.setAttribute("aria-pressed", saved ? "true" : "false");
  if (saved) {
    button.setAttribute("aria-label", "Remove " + title + " from journal");
  } else {
    button.setAttribute("aria-label", "Save " + title + " to journal");
  }
}

// I use one click listener on the grid to handle the button of every card.
const movieGrid = document.getElementById("movie-grid");

movieGrid.addEventListener("click", (event) => {
  // The click can land on the heart icon, so I look for the button around it.
  const button = event.target.closest("button[data-id]");
  if (!button || !movieGrid.contains(button)) return;

  const id = button.dataset.id;
  const movie = currentMovies.find((m) => String(m.id) === id);
  if (!movie) return;

  // If the movie is already saved I remove it, otherwise I save it.
  if (isFavourite(id)) {
    removeFavourite(id);
    setButtonState(button, movie.title, false);
  } else {
    addFavourite(movie);
    setButtonState(button, movie.title, true);
  }
});



// ─── Start ───────────────────────────────────────────────────────────────────
// Everything that runs on page load lives here, at the end of the file, so all
// functions above already exist.

  async function loadPopularFilms() {
  statusMessage.textContent = "Loading popular movies…";
  movieGrid.replaceChildren();

  try {
  const movies = await getPopular(1);
    renderMovies(movies);


// ─── FR013 · Empty and error states ──────────────────────────────────────────
// When the films cannot be loaded — TMDB is down, the token is wrong, the wifi
// is gone — the page says so instead of sitting empty. Same when a search finds
// nothing.


    statusMessage.textContent = movies.length
      ? ""
      : "No popular movies found.";
  } catch (error) {
    console.error("Could not load popular movies:", error);
    statusMessage.textContent =
      "Could not load popular movies. Check your connection and try again.";
    statusMessage.classList.replace("text-muted", "text-danger");
  }
  }

  loadPopularFilms()