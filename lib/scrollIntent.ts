// Who is moving the page right now: the visitor (wheel, touch, keys, the
// scrollbar) or the site itself (a glide to a #section, a tab switcher
// gliding back to its start). The scroll-aware header only re-appears when
// the *visitor* scrolls up — a glide the site started (say, from the local
// nav's "Overview" back up the page) must not bring the big header back over
// the local nav the visitor just used.
//
// useScrollHeader marks same-page #hash link clicks itself and resets the
// flag on any real input. Code that calls `lenis.scrollTo()` on its own calls
// `markProgrammaticScroll()` first.

let programmatic = false

export function markProgrammaticScroll() {
    programmatic = true
}

export function markUserScroll() {
    programmatic = false
}

export function isProgrammaticScroll() {
    return programmatic
}
