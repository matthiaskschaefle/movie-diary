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

// For testing - we will connect this later
//searchMovies("Deadpool",1)





// ─── FR011 · Movie cards ─────────────────────────────────────────────────────
// One card per movie: image, title, and enough info to be worth looking at.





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


