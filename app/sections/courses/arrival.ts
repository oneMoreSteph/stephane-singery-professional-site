// Where the reader came from (DEC-126): a click on a project of the Courses page marks that project's address, for
// this tab only; the project page reads the mark once, on arrival, and clears it. A reload, a shared link or another
// way in leaves no mark.
const KEY = 'obs-from-courses';

/** A project of the Courses page was clicked. */
export function markFromCourses(path: string) {
  try {
    sessionStorage.setItem(KEY, path);
  } catch {
    // Storage blocked: the project page simply does not know.
  }
}

/** Whether the reader arrived at `path` from the Courses page; the mark is cleared. */
export function cameFromCourses(path: string) {
  try {
    // the same address with or without its closing slash
    const bare = (p: string | null) => p?.replace(/\/$/, '');
    const here = bare(sessionStorage.getItem(KEY)) === bare(path);
    if (here) sessionStorage.removeItem(KEY);
    return here;
  } catch {
    return false;
  }
}
