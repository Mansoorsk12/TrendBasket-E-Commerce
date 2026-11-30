// Safe browser Local Storage helper functions

export function getFromStorage(key, fallbackValue) {
  try {
    const rawValue = window.localStorage.getItem(key);
    if (rawValue === null) {
      return fallbackValue;
    }
    return JSON.parse(rawValue);
  } catch {
    return fallbackValue;
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing errors safely
  }
}

export function removeFromStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors safely
  }
}
