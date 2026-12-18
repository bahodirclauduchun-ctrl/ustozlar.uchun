const PREFIX = 'tms_';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (err) {
      // Most likely the storage quota (e.g. large photos). Surface it to the caller.
      console.error('Storage write failed', err);
      return false;
    }
  },
  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },
};
