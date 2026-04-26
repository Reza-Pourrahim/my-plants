// ─── Storage helpers ────────────────────────────────────────────────────────
// All watering data lives in localStorage under two keys:
//   plantLog           – { [plantId]: "YYYY-MM-DD" }  (last watered date)
//   plantHistory_<id>  – ["YYYY-MM-DD", ...]          (full history, max 30)

const store = (() => {

  function getLog() {
    try { return JSON.parse(localStorage.getItem("plantLog") || "{}"); }
    catch (e) { return {}; }
  }

  function saveLog(log) {
    try { localStorage.setItem("plantLog", JSON.stringify(log)); }
    catch (e) { console.warn("Storage unavailable", e); }
  }

  function getHistory(plantId) {
    try { return JSON.parse(localStorage.getItem("plantHistory_" + plantId) || "[]"); }
    catch (e) { return []; }
  }

  function recordWatering(plantId) {
    const today = todayStr();
    // Update last-watered log
    const log = getLog();
    log[plantId] = today;
    saveLog(log);
    // Append to history (no duplicates for today)
    const key = "plantHistory_" + plantId;
    let history = getHistory(plantId);
    if (history[history.length - 1] !== today) history.push(today);
    if (history.length > 30) history = history.slice(-30);
    try { localStorage.setItem(key, JSON.stringify(history)); } catch (e) {}
    return today;
  }

  function lastWateredDate(plantId) {
    return getLog()[plantId] || null;
  }

  return { getLog, getHistory, recordWatering, lastWateredDate };
})();

// ─── Date utilities ─────────────────────────────────────────────────────────

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function daysSince(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return Math.floor((now - d) / 86400000);
}

function formatShortDate(str) {
  if (!str) return "";
  return new Date(str).toLocaleDateString("en-NL", { day: "numeric", month: "short" });
}
