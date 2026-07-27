/* db.js
   Persistence layer backed by IndexedDB — the browser's real embedded
   database, used here instead of localStorage so progress/settings survive
   as structured data with far more headroom than localStorage's ~5MB string
   store. CourseDB is a thin promise-based wrapper around a single key/value
   object store; Store layers an in-memory cache on top so the rest of the
   app can keep reading/writing synchronously after one async boot step. */

const CourseDB = (function () {
  const DB_NAME = "gh-course-db";
  const DB_VERSION = 1;
  const STORE_NAME = "kv";
  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("IndexedDB not available")); return; }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function get(key, fallback) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result === undefined ? fallback : req.result);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return fallback;
    }
  }

  async function set(key, value) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      /* IndexedDB unavailable (e.g. some private-browsing modes) — the app
         still works for the session, it just won't persist across reloads. */
    }
  }

  return { get, set };
})();

const Store = (function () {
  const KEYS = [
    "gh-course-completed",
    "gh-course-quiz-scores",
    "gh-course-practice-progress",
    "gh-course-exam",
    "gh-course-theme",
    "gh-course-muted",
    "gh-course-rate",
    "gh-course-volume",
    "gh-course-pitch",
    "gh-course-voice",
  ];
  const LEGACY_JSON_KEYS = new Set([
    "gh-course-completed",
    "gh-course-quiz-scores",
    "gh-course-practice-progress",
    "gh-course-exam",
  ]);

  let cache = {};
  let readyPromise = null;

  async function init() {
    if (readyPromise) return readyPromise;
    readyPromise = (async () => {
      for (const key of KEYS) {
        cache[key] = await CourseDB.get(key, undefined);
      }
      // One-time migration: pull in anything left over from the old
      // localStorage-based version of the course so nobody loses progress.
      for (const key of KEYS) {
        if (cache[key] !== undefined) continue;
        const legacy = window.localStorage ? localStorage.getItem(key) : null;
        if (legacy === null) continue;
        let value = legacy;
        if (LEGACY_JSON_KEYS.has(key)) {
          try { value = JSON.parse(legacy); } catch { value = undefined; }
        } else if (key === "gh-course-muted") {
          value = legacy === "1";
        } else if (["gh-course-rate", "gh-course-volume", "gh-course-pitch"].includes(key)) {
          value = parseFloat(legacy);
        }
        if (value !== undefined) {
          cache[key] = value;
          await CourseDB.set(key, value);
        }
      }
    })();
    return readyPromise;
  }

  function get(key, fallback) {
    const v = cache[key];
    return v === undefined ? fallback : v;
  }

  function set(key, value) {
    cache[key] = value;
    CourseDB.set(key, value); // fire-and-forget; in-memory cache is already authoritative
  }

  return { init, get, set };
})();

window.CourseDB = CourseDB;
window.Store = Store;
