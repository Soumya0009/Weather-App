const KEY = "recentPlaces";

// Storage can be blocked (private windows), so never let it break the search
export function loadRecent() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveRecent(place) {
  const list = [place, ...loadRecent().filter((p) => p.id !== place.id)].slice(0, 5);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // not saved; search still works
  }
  return list;
}
