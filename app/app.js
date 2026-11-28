// DealHound's behaviour: search, filters, sorting, the top-picks strip, the
// compare-across-stores section, and the two hash routes (#/ and #/deal/<id>).
// The deals never leave the browser: everything is filtered from deals.js.

import { deals, CATEGORIES, STORES, CHECKED_AT_28 } from "./deals.js";
import { compareTable, dealPage, dealRows, notFoundPage } from "./render.js";
import { dealScore, money, pctOff, saved } from "./format.js";

const app = document.getElementById("app");
const state = { query: "", category: "All", store: "All", minOff: 0, verdict: "All", sort: "score" };

// A filtered view can be shared as a link: ?q=airpods&category=Audio
// &store=Amazon&minoff=50&verdict=new-low&sort=off seeds the controls.
(function seedFromQuery() {
  const params = new URLSearchParams(location.search);
  const text = (key) => params.get(key) ?? "";
  if (text("q")) state.query = text("q");
  if (CATEGORIES.includes(text("category"))) state.category = text("category");
  if (STORES.includes(text("store"))) state.store = text("store");
  if (["new-low", "strong", "routine", "inflated"].includes(text("verdict"))) state.verdict = text("verdict");
  if (["0", "25", "40", "50"].includes(text("minoff"))) state.minOff = Number(text("minoff"));
  if (["score", "off", "saved", "low"].includes(text("sort"))) state.sort = text("sort");
})();

const SORTS = {
  score: { label: "Best deals first", fn: (a, b) => dealScore(b) - dealScore(a) || saved(b) - saved(a) },
  off: { label: "Biggest % off", fn: (a, b) => pctOff(b) - pctOff(a) || saved(b) - saved(a) },
  saved: { label: "Most dollars saved", fn: (a, b) => saved(b) - saved(a) },
  low: { label: "Lowest price first", fn: (a, b) => a.price - b.price },
};

function applyFilters(list) {
  const q = state.query.trim().toLowerCase();
  return list
    .filter((d) => state.category === "All" || d.category === state.category)
    .filter((d) => state.store === "All" || d.store === state.store)
    .filter((d) => state.verdict === "All" || d.verdict === state.verdict)
    .filter((d) => pctOff(d) >= state.minOff)
    .filter(
      (d) =>
        q === "" ||
        `${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q),
    )
    .sort(SORTS[state.sort].fn);
}

function option(value, label, current) {
  return `<option value="${value}"${value === current ? " selected" : ""}>${label}</option>`;
}

function controls(count, total) {
  return `<section class="controls" aria-label="Search and filter deals">
    <label class="search-label">Search deals
      <input id="search" type="search" placeholder="Try “airpods”, “TV”, “lego”…" value="${state.query.replace(/"/g, "&quot;")}">
    </label>
    <label>Category
      <select id="category">${option("All", "All categories", state.category)}${CATEGORIES.map(
        (c) => option(c, c, state.category),
      ).join("")}</select>
    </label>
    <label>Store
      <select id="store">${option("All", "All stores", state.store)}${STORES.map(
        (s) => option(s, s, state.store),
      ).join("")}</select>
    </label>
    <label>Min. discount
      <select id="minoff">
        ${option("0", "Any discount", String(state.minOff))}
        ${option("25", "25% off or more", String(state.minOff))}
        ${option("40", "40% off or more", String(state.minOff))}
        ${option("50", "50% off or more", String(state.minOff))}
      </select>
    </label>
    <label>Verdict
      <select id="verdict">
        ${option("All", "Any verdict", state.verdict)}
        ${option("new-low", "New low only", state.verdict)}
        ${option("strong", "Strong deals", state.verdict)}
        ${option("routine", "Routine sales", state.verdict)}
        ${option("inflated", "Inflated was-prices", state.verdict)}
      </select>
    </label>
    <label>Sort by
      <select id="sort">${Object.entries(SORTS)
        .map(([k, v]) => option(k, v.label, state.sort))
        .join("")}</select>
    </label>
    <p class="count" role="status">Showing ${count} of ${total} deals</p>
  </section>`;
}

function statsBar() {
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const best = deals.slice().sort(SORTS.score.fn)[0];
  return `<section class="stats" aria-label="Sale at a glance">
    <div><strong>${deals.length}</strong><span>verified deals</span></div>
    <div><strong>${newLows}</strong><span>new lows</span></div>
    <div><strong>${STORES.length}</strong><span>stores</span></div>
    <div><strong>${money(totalSaved)}</strong><span>total savings listed</span></div>
    <div class="stat-best"><strong>${money(best.price)}</strong><span>best deal: ${best.title} at ${best.store}</span></div>
  </section>`;
}

function topPicks() {
  // Top picks only ever come from deals re-checked today (Nov 28): a deal
  // whose price could not be re-confirmed never leads the page.
  const picks = deals
    .filter((d) => d.checked === CHECKED_AT_28)
    .slice()
    .sort(SORTS.score.fn)
    .slice(0, 6);
  return `<section class="picks" aria-label="Top picks">
    <h2>Top picks — the best deals first</h2>
    <p class="section-note">Every pick below was re-checked today, November 28, 2026.</p>
    <ol class="pick-list">
      ${picks
        .map(
          (d, i) => `<li><a href="#/deal/${encodeURIComponent(d.id)}">
            <span class="rank">${i + 1}</span>
            <span class="pick-title">${d.title}</span>
            <span class="pick-price">${money(d.price)} <s>${money(d.was)}</s> · ${pctOff(d)}% off</span>
            <span class="pick-store">${d.store} · score ${dealScore(d)}/100</span>
          </a></li>`,
        )
        .join("")}
    </ol>
  </section>`;
}

function compareSection() {
  const groups = {};
  for (const d of deals) if (d.group) (groups[d.group] ??= []).push(d);
  const multi = Object.values(groups).filter((g) => g.length > 1);
  if (multi.length === 0) return "";
  return `<section class="compares" aria-label="Same product, different stores">
    <h2>Same product, different stores</h2>
    <p class="section-note">Where the same product is on sale at more than one store, here is the honest comparison — cheapest first.</p>
    ${multi.map(compareTable).join("")}
  </section>`;
}

function listPage() {
  const shown = applyFilters(deals);
  const rechecked = deals.filter((d) => d.checked === CHECKED_AT_28).length;
  return `${statsBar()}
  <p class="update-note">Re-checked today, Saturday, November 28, 2026: ${rechecked} of ${deals.length} deals confirmed still live, 14 new deals added, 4 prices updated, and 1 expired deal (the Best Buy $100 gift card, in-store only on Nov 27) removed.</p>
  ${topPicks()}
  ${controls(shown.length, deals.length)}
  ${dealRows(shown)}
  ${compareSection()}
  <section class="method" aria-label="How these deals were checked">
    <h2>How every deal was checked</h2>
    <p>Each deal on this page was found and checked on <strong>Friday, November 27, 2026</strong>, then re-checked on <strong>Saturday, November 28, 2026</strong>, by reading a public source that names the store and the price — a retailer release, a retailer page, or a deals roundup such as 9to5Toys, CNN Underscored, Yahoo Shopping, The Verge, The Shortcut or Best Buy's own Black Friday release. The source and the check time are printed on every deal. Discounts are computed from the two prices shown, never typed in. A few deals could not be re-confirmed on Nov 28: those cards still show their Nov 27 check time and say so in their note — never a guessed price.</p>
    <p>Every deal carries an honest verdict: <strong>New low</strong> (the lowest price seen for the product), <strong>Strong deal</strong> (a genuine cut), <strong>Routine sale</strong> (a real cut the product sees often) or <strong>Inflated was-price</strong> (the “was” price is padded, so the real saving is smaller). Prices move fast during Black Friday week — always confirm the price at the store before you pay.</p>
  </section>`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Deal not found"} | DealHound`;
    app.innerHTML = found
      ? dealPage(found, found.group ? deals.filter((d) => d.group === found.group) : [])
      : notFoundPage();
  } else {
    document.title = "DealHound — Black Friday Deal Finder";
    app.innerHTML = listPage();
    const search = document.getElementById("search");
    const rerender = () => {
      // Re-render only the list and the count, keeping the typed text.
      const shown = applyFilters(deals);
      const grid = app.querySelector(".grid, .empty");
      const count = app.querySelector(".count");
      if (grid) grid.outerHTML = dealRows(shown);
      if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
    };
    search.addEventListener("input", () => {
      state.query = search.value;
      rerender();
    });
    for (const [id, key] of [
      ["category", "category"],
      ["store", "store"],
      ["verdict", "verdict"],
      ["sort", "sort"],
    ]) {
      document.getElementById(id).addEventListener("change", (event) => {
        state[key] = event.target.value;
        render();
      });
    }
    document.getElementById("minoff").addEventListener("change", (event) => {
      state.minOff = Number(event.target.value);
      render();
    });
    // Keep the caret where it was after a re-render of the controls.
    const caret = search.value.length;
    search.focus();
    search.setSelectionRange(caret, caret);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
