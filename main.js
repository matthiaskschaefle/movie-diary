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

// Level 1: Name our favourites are saved under in localStorage
const STORAGE_KEY = "favourites";

// ─── FR009 · Fetch popular movies ────────────────────────────────────────────
// Fetch the popular movies from TMDB and show them on this page.
// ---------- TMDB ----------
// Level 2: Ask TMDB for a list of films; returns [] if something goes wrong

const fetchMovies = async (path) => {
    try {
    const res = await fetch(`https://api.themoviedb.org/3${path}`, {
      headers: { Authorization: `Bearer ${TMDB_TOKEN}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { results, page, total_pages } = await res.json();
    console.log(
      results.length ? `Page ${page} of ${total_pages}` : "No films found.",
    );
    return results.map(toMovie);  
  } catch (error) {
    console.error("Could not load films:", error.message);
    return [];
  }
}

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






// ─── FR011 · Movie cards ─────────────────────────────────────────────────────
// One card per movie: image, title, and enough info to be worth looking at.
const fakeMovies = [
  {
    id: 1,
    title: "The Dark Knight",
    poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    release_date: "2008-07-18",
  },
  {
    id: 2,
    title: "Movie Without Poster",
    poster_path: null,
    release_date: "",
  },
];
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w342";
const FALLBACK_CLASSES = "flex h-full w-full items-center justify-center bg-surface p-4 text-center font-display text-xl leading-tight text-muted";

/**
 * Renders one card per movie into the #movie-grid section,
 * using the #movie-card-template markup.
 * @param {Array<{id: number, title: string, poster_path: string|null, release_date: string}>} movies - Movies from TMDB
 */
function renderMovies(movies) {
  const template = document.getElementById("movie-card-template");
  const grid = document.getElementById("movie-grid");

  for (const movie of movies) {
    // Copy the template so every movie gets its own card
    const card = template.content.cloneNode(true);

    const img = card.querySelector("img");
    const title = card.querySelector("h2");
    const yearEl = card.querySelector("[data-year]");
    const button = card.querySelector("button");

    title.textContent = movie.title;

    // Show only the year, or a dash when TMDB has no date
    yearEl.textContent = movie.release_date ? movie.release_date.slice(0, 4) : "—";

    // Use the poster when there is one, otherwise show the title in its place
    if (movie.poster_path) {
      img.src = IMAGE_BASE_URL + movie.poster_path;
    } else {
      const fallback = document.createElement("div");
      fallback.className = FALLBACK_CLASSES;
      fallback.textContent = movie.title;
      fallback.setAttribute("aria-hidden", "true");
      img.replaceWith(fallback);
    }

    // Store the movie id on the button, so FR012/FR014 can find the movie later
    button.dataset.id = movie.id;
    button.setAttribute("aria-label", "Save " + movie.title + " to journal");

    grid.append(card);
  }
}





// ─── FR012 · Add to favourites ───────────────────────────────────────────────
// An "add to favourites" button. The movie is stored as an object, in an array,
// in localStorage — the Journal page reads it back out from there.




// ─── FR013 · Empty and error states ──────────────────────────────────────────
// When the films cannot be loaded — TMDB is down, the token is wrong, the wifi
// is gone — the page says so instead of sitting empty. Same when a search finds
// nothing.




// ─── FR014 · The favourite button knows ──────────────────────────────────────
// A card's favourite button shows whether that film is already in the journal,
// and flips when clicked, without the whole list being drawn again.



// ─── Start ───────────────────────────────────────────────────────────────────
// Everything that runs on page load lives here, at the end of the file, so all
// functions above already exist. Replace the fake data with
// getPopular().then(renderMovies) once FR009 is merged.
renderMovies(fakeMovies);
