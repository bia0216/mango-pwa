// Roles (DEMO ONLY): the user picks a role on a welcome page at the start, no password.
// A role only changes what the app SHOWS. It is not security: anyone can pick "Admin".
// Real accounts would need an online login service (e.g. Firebase), which GitHub Pages alone cannot provide.
//
//   Farmer / grower : Overview, Ripeness, Disease. No batches or CSV report; photo tips instead.
//                     Uses the model last chosen by the admin on this phone (the recommended one if nobody changed it).
//   Sorter / seller : + batches (the batch card comes first) and the CSV report.
//   Admin           : everything: + an admin panel (models in use, scans per role), model choice and the Insights tab.
//
// The role is saved on this device (localStorage, key from <script data-key="...">) and written into each scan
// (history + CSV column "role"). This file only adds its own elements; app.js is not changed by it.
(() => {
  const KEY = (document.currentScript && document.currentScript.dataset.key) || "mango.role";
  const PREFIX = KEY.replace(/role$/, "");            // "mango." or "mangoOD." -> same prefix as app.js uses
  const ICON = {
    farmer: '<path d="M12 21c-4.5 0-7-3.2-7-7.2C5 8.6 9 4 13.8 4 18 4 20 7 20 10.6 20 16 16.6 21 12 21Z"/><path d="M14 4c.3-1.2 1.3-2 2.6-2"/>',
    seller: '<path d="M3 7h18l-2 13H5L3 7Z"/><path d="M8 7V5a4 4 0 0 1 8 0v2"/><path d="M9 12h6"/>',
    admin: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  };
  const ROLES = {
    farmer: { name: "Farmer / grower", short: "Farmer", title: "Check your mangoes",
      intro: "For checking the mangoes and leaves on your own trees.",
      gets: ["Ripeness scan: one photo or live", "Disease scan for mangoes and leaves", "Simple results with a heat map"] },
    seller: { name: "Sorter / seller", short: "Sorter", title: "Sort and report",
      intro: "For sorting crates or deliveries before selling.",
      gets: ["Everything the farmer has", "Batches: one per crate or delivery", "Batch summary and CSV report"] },
    admin: { name: "Admin", short: "Admin", title: "Admin overview",
      intro: "For the person who sets up the app on this phone.",
      gets: ["Everything the sorter has", "Choose the ripeness and disease model", "Insights: how the models were tested"] },
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const svg = (k, size) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICON[k]}</svg>`;
  const $ = (id) => document.getElementById(id);

  let role = "";
  try { role = localStorage.getItem(KEY) || ""; } catch (_) { /* storage blocked: ask every time */ }
  if (!ROLES[role]) role = "";

  // ---------- header button: shows the role, tap to switch ----------
  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = "roleBtn";
  btn.className = "btn ghost small role-btn";
  btn.title = "Switch role";
  const actions = document.querySelector(".top-actions");
  const settingsBtn = $("settingsBtn");
  if (actions) actions.insertBefore(btn, settingsBtn && settingsBtn.parentNode === actions ? settingsBtn : null);

  // ---------- the welcome page: a full page, not a pop-up ----------
  const page = document.createElement("div");
  page.id = "roleScreen";
  page.className = "role-screen";
  page.setAttribute("role", "dialog");
  page.setAttribute("aria-modal", "true");
  page.setAttribute("aria-labelledby", "roleTitle");
  page.hidden = true;
  page.innerHTML =
    '<div class="role-wrap">' +
    '<button type="button" class="btn ghost small role-back">← Back to the app</button>' +
    '<div class="role-brand"><img src="icons/icon.svg" alt="" width="56" height="56"><p class="eyebrow">MangoVision</p></div>' +
    '<h1 id="roleTitle">Who is using the app?</h1>' +
    '<p class="muted role-lead">Pick your role. The app then shows only what you need. You can switch later with the role button at the top.</p>' +
    '<div class="role-cards">' +
    Object.entries(ROLES).map(([k, r]) =>
      `<button type="button" class="role-card" data-role="${k}">` +
      `<span class="role-icon">${svg(k, 26)}</span>` +
      `<strong>${esc(r.name)}</strong><span class="muted">${esc(r.intro)}</span>` +
      `<ul>${r.gets.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>` +
      `<span class="role-go">Continue as ${esc(r.short)} →</span></button>`).join("") +
    "</div>" +
    '<p class="muted small-text role-note">Demo only: there is no password. The role changes what you see, not what you are allowed to do.</p>' +
    "</div>";
  document.body.appendChild(page);
  page.querySelectorAll(".role-card").forEach((c) => c.addEventListener("click", () => { setRole(c.dataset.role); closePage(); }));
  page.querySelector(".role-back").addEventListener("click", closePage);
  page.addEventListener("keydown", (e) => { if (e.key === "Escape" && role) closePage(); });

  function openPage() {
    page.hidden = false;
    document.body.classList.add("role-picking");
    window.scrollTo(0, 0);
    const on = page.querySelector(`.role-card[data-role="${role}"]`) || page.querySelector(".role-card");
    on.focus({ preventScroll: true });
  }
  function closePage() {
    if (!role) return;                                  // first visit: a role must be picked
    page.hidden = true;
    document.body.classList.remove("role-picking");
    btn.focus();
  }

  // ---------- Overview extras: farmer photo tips, admin panel ----------
  const batchCard = document.querySelector('[data-view="overview"] .card.batch');
  const tips = document.createElement("section");
  tips.className = "card role-tips";
  tips.innerHTML =
    '<p class="eyebrow">Tips for good results</p>' +
    "<ul>" +
    "<li>One mango fills most of the photo</li>" +
    "<li>Daylight, no strong shadow or flash glare</li>" +
    "<li>Plain background, mango in focus</li>" +
    "<li>Disease: show the spots; for stem-end rot, also the stem end</li>" +
    "<li>Leaf: one leaf, flat, the whole leaf in the photo</li>" +
    "</ul>";
  if (batchCard) batchCard.after(tips);

  const firstGrid = document.querySelector('[data-view="overview"] .grid3');
  const panel = document.createElement("section");
  panel.className = "card admin-panel";
  panel.innerHTML =
    '<div class="card-head"><h3>Admin panel</h3><span class="chip">This phone</span></div>' +
    '<div class="admin-grid">' +
    '<div><p class="eyebrow">Models in use</p>' +
    '<p class="admin-line"><span>Ripeness</span><strong id="admRipe">—</strong></p>' +
    '<p class="admin-line"><span>Disease</span><strong id="admDis">—</strong></p>' +
    '<div class="row"><button type="button" class="btn ghost small" data-adm="ripeness">Change ripeness model</button>' +
    '<button type="button" class="btn ghost small" data-adm="disease">Change disease model</button></div></div>' +
    '<div><p class="eyebrow">Scans saved on this phone</p><ul id="admRoles" class="admin-roles"></ul></div>' +
    '<div><p class="eyebrow">Model results</p><p class="muted small-text">Test scores, confusion and heat-map checks of every model.</p>' +
    '<div class="row"><button type="button" class="btn secondary small" data-adm="insights">Open Insights</button></div></div>' +
    "</div>";
  if (firstGrid) firstGrid.before(panel);
  panel.querySelectorAll("[data-adm]").forEach((b) => b.addEventListener("click", () => { location.hash = "#" + b.dataset.adm; }));

  function chosen(id) {
    const s = $(id);
    if (!s || !s.options.length) return "not loaded yet";
    return s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : "not loaded yet";
  }
  function refreshAdmin() {
    if (role !== "admin") return;
    $("admRipe").textContent = chosen("modelSelect");
    $("admDis").textContent = chosen("dModelSelect");
    let scans = [];
    try { scans = JSON.parse(localStorage.getItem(PREFIX + "history") || "[]"); } catch (_) { /* ignore */ }
    const n = {};
    for (const s of scans) { const k = s.role || "no role"; n[k] = (n[k] || 0) + 1; }
    const rows = Object.values(ROLES).map((r) => [r.name, n[r.name] || 0]);
    if (n["no role"]) rows.push(["Before roles", n["no role"]]);
    $("admRoles").innerHTML = rows.map(([k, v]) => `<li><span>${esc(k)}</span><strong>${v}</strong></li>`).join("");
  }
  ["modelSelect", "dModelSelect"].forEach((id) => {
    const s = $(id);
    if (!s) return;
    s.addEventListener("change", refreshAdmin);
    new MutationObserver(refreshAdmin).observe(s, { childList: true });
  });

  // ---------- apply the role ----------
  const viewHead = document.querySelector('[data-view="overview"] .view-head');
  const defaultTitle = viewHead ? viewHead.querySelector("h2").textContent : "";
  let prevRole = null;
  function apply() {
    document.body.dataset.role = role || "none";
    const r = ROLES[role];
    btn.innerHTML = r ? `<span class="role-dot"></span>${esc(r.short)}` : "Pick a role";
    btn.setAttribute("aria-label", "Role: " + (r ? r.name : "none") + ". Tap to switch.");
    page.querySelectorAll(".role-card").forEach((c) => c.classList.toggle("on", c.dataset.role === role));
    page.querySelector(".role-back").hidden = !role;
    if (viewHead) {
      viewHead.querySelector(".eyebrow").textContent = r ? "Overview · " + r.short : "Overview";
      viewHead.querySelector("h2").textContent = r ? r.title : defaultTitle;
    }
    // farmers have no batches: their summary always shows all scans
    const scope = role === "farmer" ? $("scopeAll") : (prevRole === "farmer" ? $("scopeBatch") : null);
    if (scope && !scope.classList.contains("on")) scope.click();
    prevRole = role;
    if (role !== "admin" && location.hash === "#insights") location.hash = "#overview";   // tab hidden for this role
    refreshAdmin();
    refreshAdvice();
  }
  function setRole(r) {
    role = ROLES[r] ? r : "";
    try { localStorage.setItem(KEY, role); } catch (_) { /* ignore */ }
    apply();
  }
  btn.addEventListener("click", openPage);
  window.addEventListener("hashchange", () => {
    if (role !== "admin" && location.hash === "#insights") location.hash = "#overview";
    refreshAdmin();
  });
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".nav, .tab")) setTimeout(refreshAdmin, 0); });
  window.addEventListener("storage", refreshAdmin);
  setInterval(refreshAdmin, 4000);                    // new scans are saved by app.js; cheap to recount

  // ---------- farmer: what to do when the disease scan says "Disease found" ----------
  // General advice only (not a diagnosis); shown at the top of the Disease tab's "Good to know" card.
  const ADVICE = [
    { match: /anthracnose/i, name: "Anthracnose", tips: [
      "Keep this mango away from healthy ones.",
      "Remove fallen and infected fruit, leaves and twigs, then burn or bury them.",
      "Prune the tree so air and sun can get in. The fungus spreads in wet weather.",
      "A fungicide spray during flowering and fruit growth can help. Ask your agriculturist which one and how much.",
      "After harvest, a hot-water dip can protect the fruit. Ask for the right temperature and time."] },
    { match: /stem.?end/i, name: "Stem-end rot", tips: [
      "Keep this mango away from healthy ones.",
      "Harvest with a short piece of stalk on the fruit, and do not drop or bruise it.",
      "Remove dead twigs and branches from the tree.",
      "After harvest, a hot-water dip and quick cooling help. Ask your agriculturist for the right method."] },
    { match: /canker/i, name: "Bacterial canker (leaf)", tips: [
      "Cut off infected leaves and twigs, and burn them.",
      "Clean your pruning tools after each tree, so the disease does not spread.",
      "Avoid wounding the tree. Windbreaks help where the wind is strong.",
      "Copper-based sprays are often used. Ask your agriculturist which one and when."] },
    { match: /leaf/i, name: "Leaf disease", tips: [
      "Remove the badly affected leaves.",
      "Show a sample leaf to your agriculturist to find out which disease it is."] },
    { match: /./, name: "This disease", tips: [
      "Keep this mango away from healthy ones.",
      "Show it to your agriculturist before you treat the tree."] },
  ];
  const notes = document.querySelector('[data-view="disease"] .card.notes');
  const advice = document.createElement("div");
  advice.className = "farmer-advice";
  advice.hidden = true;
  advice.setAttribute("aria-live", "polite");
  if (notes) notes.insertBefore(advice, notes.querySelector("ul"));
  function refreshAdvice() {
    const verdict = ($("gTitle") && $("gTitle").textContent) || "";
    const card = $("dVerdictCard");
    const label = ($("dLabel") && $("dLabel").textContent) || "";
    const show = role === "farmer" && verdict === "Disease found" && card && !card.hidden;
    advice.hidden = !show;
    if (!show) return;
    const a = ADVICE.find((x) => x.match.test(label));
    advice.innerHTML = `<p class="eyebrow">What you can do: ${esc(a.name)}</p>` +
      `<ul>${a.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` +
      '<p class="muted small-text">General advice, not a diagnosis. Ask your local agriculturist (municipal agriculture office) before using any chemical.</p>';
  }
  ["gTitle", "dLabel", "dVerdictCard"].forEach((id) => {
    const el = $(id);
    if (el) new MutationObserver(refreshAdvice).observe(el, { childList: true, characterData: true, subtree: true, attributes: true });
  });

  window.MangoRoles = { get: () => role, name: () => (role ? ROLES[role].name : "") };
  apply();
  openPage();                                         // always start on the role page (last role stays highlighted)
})();
