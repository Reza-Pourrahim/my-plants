// ─── App controller ──────────────────────────────────────────────────────────

const app = (() => {

  let currentFilter = "all";
  let currentPlantId = null;

  // ── Water status for a plant ────────────────────────────────────────────
  function waterStatus(plant) {
    const days = daysSince(store.lastWateredDate(plant.id));
    if (days === null)               return { label: "Not tracked",    cls: "tag-warn",   dot: false };
    if (days >= plant.waterDays)     return { label: "💧 Water now!",  cls: "tag-danger", dot: true,  urgent: true  };
    if (days >= plant.waterDays - 2) return { label: "💧 Water soon",  cls: "tag-warn",   dot: true,  urgent: false };
    return                                  { label: "✓ All good",     cls: "tag-ok",     dot: false };
  }

  // ── Render the plant grid ───────────────────────────────────────────────
  function render() {
    const q = (document.getElementById("search").value || "").toLowerCase();
    const grid  = document.getElementById("grid");
    const empty = document.getElementById("empty");

    const filtered = PLANTS.filter(p => {
      const matchQ = !q
        || p.name.toLowerCase().includes(q)
        || p.persian.includes(q)
        || p.cat.toLowerCase().includes(q);

      let matchF = true;
      if      (currentFilter === "easy")     matchF = p.tags.includes("easy");
      else if (currentFilter === "flower")   matchF = p.tags.includes("flowering");
      else if (currentFilter === "succulent")matchF = p.tags.includes("succulent");
      else if (currentFilter === "water") {
        const ws = waterStatus(p);
        matchF = ws.dot;
      }
      return matchQ && matchF;
    });

    // Header stats
    let needWater = 0, allGood = 0;
    PLANTS.forEach(p => {
      const ws = waterStatus(p);
      if (ws.dot)                           needWater++;
      else if (store.lastWateredDate(p.id)) allGood++;
    });
    document.getElementById("stat-water").textContent = needWater;
    document.getElementById("stat-ok").textContent    = allGood;
    document.getElementById("header-sub").textContent = `${PLANTS.length} plants · The Hague`;

    empty.style.display = filtered.length ? "none" : "block";

    grid.innerHTML = filtered.map(p => {
      const ws      = waterStatus(p);
      const cardCls = ws.urgent ? "water-now" : ws.dot ? "needs-water" : "";
      const dotHtml = ws.dot
        ? `<div class="water-badge${ws.urgent ? " urgent" : ""}"></div>`
        : "";
      const diffCls = p.diff === "Easy" ? "tag-easy" : "tag-medium";

      return `<div class="plant-card ${cardCls}" onclick="app.openPlant('${p.id}')">
        <div class="card-top">${p.emoji}${dotHtml}</div>
        <div class="card-body">
          <div class="card-name">${p.name}</div>
          <div class="card-persian">${p.persian}</div>
          <div class="card-tags">
            <span class="tag ${ws.cls}">${ws.label}</span>
            <span class="tag ${diffCls}">${p.diff}</span>
          </div>
        </div>
      </div>`;
    }).join("");
  }

  // ── Open the detail modal ───────────────────────────────────────────────
  function openPlant(id) {
    const p = PLANTS.find(x => x.id === id);
    if (!p) return;
    currentPlantId = id;

    document.getElementById("m-emoji").textContent   = p.emoji;
    document.getElementById("m-name").textContent    = p.name;
    document.getElementById("m-persian").textContent = p.persian;
    document.getElementById("m-latin").textContent   = p.latin;
    document.getElementById("m-cat").textContent     = p.cat;
    document.getElementById("m-water").textContent   = p.waterFull;
    document.getElementById("m-light").textContent   = p.light;
    document.getElementById("m-temp").textContent    = p.temp;
    document.getElementById("m-diff").textContent    = p.diff;
    document.getElementById("m-tips").textContent    = p.tips;

    // Last watered text
    const lastDate = store.lastWateredDate(id);
    const days     = daysSince(lastDate);
    let lastText   = "Never watered — tap below to log it";
    if (lastDate) {
      if      (days === 0) lastText = "✓ Watered today";
      else if (days === 1) lastText = "Last watered yesterday";
      else                 lastText = `Last watered ${days} days ago (${formatShortDate(lastDate)})`;
    }
    document.getElementById("m-last-water").textContent = lastText;

    // Water button state
    const btn = document.getElementById("water-btn");
    if (days === 0) {
      btn.textContent = "✓ Already watered today";
      btn.classList.add("done");
    } else {
      btn.textContent = "💧 Mark as watered today";
      btn.classList.remove("done");
    }

    // History dots
    renderHistory(id);

    document.getElementById("modal-overlay").classList.add("open");
    document.getElementById("modal").scrollTop = 0;
  }

  function renderHistory(id) {
    const history = store.getHistory(id);
    const el      = document.getElementById("m-history");
    if (!history.length) {
      el.innerHTML = `<span class="history-empty">No history yet</span>`;
      return;
    }
    el.innerHTML = history.slice(-10).reverse().map(d => {
      const parts = formatShortDate(d).split(" ");
      return `<div class="history-dot watered" title="${d}">
        <span>${parts[0]}</span><span>${parts[1]}</span>
      </div>`;
    }).join("");
  }

  // ── Log a watering ──────────────────────────────────────────────────────
  function waterPlant() {
    if (!currentPlantId) return;
    store.recordWatering(currentPlantId);

    const btn = document.getElementById("water-btn");
    btn.textContent = "✓ Watered today!";
    btn.classList.add("done");
    document.getElementById("m-last-water").textContent = "✓ Watered today";

    renderHistory(currentPlantId);
    showBanner("💧 Watered! See you next time 🌿");
    render();
  }

  // ── Modal helpers ───────────────────────────────────────────────────────
  function closeModal() {
    document.getElementById("modal-overlay").classList.remove("open");
    currentPlantId = null;
  }

  function handleOverlayClick(e) {
    if (e.target.id === "modal-overlay") closeModal();
  }

  // ── Tab filter ──────────────────────────────────────────────────────────
  function setFilter(el) {
    currentFilter = el.dataset.filter;
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    el.classList.add("active");
    render();
  }

  // ── Banner toast ────────────────────────────────────────────────────────
  function showBanner(msg) {
    const b = document.getElementById("banner");
    b.textContent = msg;
    b.classList.add("show");
    setTimeout(() => b.classList.remove("show"), 2800);
  }

  // ── Swipe-down to close modal ───────────────────────────────────────────
  let touchStartY = 0;
  document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("modal");
    modal.addEventListener("touchstart", e => {
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    modal.addEventListener("touchend", e => {
      const diff = e.changedTouches[0].clientY - touchStartY;
      if (diff > 80 && modal.scrollTop === 0) closeModal();
    }, { passive: true });

    // Boot
    render();
    setTimeout(() => {
      const splash = document.getElementById("splash");
      splash.style.opacity = "0";
      setTimeout(() => {
        splash.style.display = "none";
        document.getElementById("app").style.display = "flex";
      }, 500);
    }, 1200);
  });

  return { render, openPlant, waterPlant, closeModal, handleOverlayClick, setFilter };
})();
