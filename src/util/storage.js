const STORAGE_KEY = 'spaceTypingAdventure.stars';

export function getStars() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const value = Number.parseInt(raw, 10);
  return Number.isNaN(value) ? 0 : value;
}

export function addStars(amount) {
  const next = getStars() + amount;
  localStorage.setItem(STORAGE_KEY, String(next));
  return next;
}
