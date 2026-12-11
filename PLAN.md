# PLAN.md — Movie Diary

## What we're building
A two-page movie diary. The homepage shows popular movies from TMDB and lets you search for any film. The journal page keeps your favourite movies with your own notes.

## Who uses it
A movie fan who wants to discover films, save the ones they like and write a short note about each one.

## In scope (for Monday)
-  Homepage with popular movies loaded on start, shown as cards
-  Search with the results
-  Add or remove a favourite from a card (the button shows the current state)
-  Journal page listing the favourites, with personal notes and a remove button
-  Clear messages when movies cannot load or a search finds nothing
-  Navbar on both pages, Tailwind via CDN

## Out of scope (on purpose)
- User accounts or login
- A separate mobile design (the layout is responsive)
- Pagination or infinite scroll
- Movie detail pages, trailers or ratings
- Sorting or filtering the journal

## A favourite in localStorage
- Storage key: `favourites`
- Fields: `id`, `title`, `poster_path`, `release_date`, `overview`, `note`

## Who's in the group
- Matthias Karl Schaefle — 247690463+matthiaskschaefle@users.noreply.github.com
- Dunn Lewis — dunn.lewis.home@gmail.com

## The split
- FR008 Navbar — Matthias
- FR009 Fetch popular movies — Dunn
- FR010 Search + dialog — Dunn
- FR011 Movie cards — Matthias
- FR012 Save to favourites — Dunn
- FR013 Empty & error states — Dunn
- FR014 Favourite toggle — Matthias
- FR015 Journal list — Matthias
- FR016 Personal notes — Matthias
- FR017 Remove favourites — Dunn
