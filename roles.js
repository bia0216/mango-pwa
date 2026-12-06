// Role picker (DEMO ONLY): the user picks a role at the start, no password.
// A role only changes what the app SHOWS. It is not security: anyone can pick "Admin".
// Real accounts would need an online login service (e.g. Firebase), which GitHub Pages alone cannot provide.
//
//   Farmer / grower : Overview, Ripeness, Disease. No batch report. Uses the model last chosen by the admin
//                     on this phone (the recommended one if nobody changed it).
//   Sorter / seller : + batches and the CSV report.
//   Admin           : everything: + model choice (kept for the other roles) and the Insights tab.
//
// The role is saved on this device (localStorage, key from <script data-key="...">) and written into each scan
// (history + CSV column "role").
(() => {
  const KEY = (document.currentScript && document.currentScript.dataset.key) || "mango.role";
  const ROLES = {
    farmer: { name: "Farmer / grower", text: "Scan your own mangoes and leaves. Simple results; the admin chooses the model." },
    seller: { name: "Sorter / seller", text: "Scan crates in batches, see the batch summary and download the CSV report." },
    admin:  { name: "Admin", text: "Everything: choose the model for this phone, see Insights (model results), all reports." },
  };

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
  const settingsBtn = document.getElementById("settingsBtn");
  if (actions) actions.insertBefore(btn, settingsBtn && settingsBtn.parentNode === actions ? settingsBtn : null);

  // ---------- the picker dialog ----------
  const dlg = document.createElement("dialog");
  dlg.id = "roleDlg";
  dlg.innerHTML =
    '<div class="dialog-body">' +
    '<h2>Who is using the app?</h2>' +
    '<p class="muted small-text">Pick your role. You can switch at any time with the role button at the top.</p>' +
    '<div class="role-list"></div>' +
    '<p class="muted small-text">Demo only: there is no password. The role changes what you see, not what you are allowed to do.</p>' +
    "</div>";
  const list = dlg.querySelector(".role-list");
  for (const [key, r] of Object.entries(ROLES)) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "role-opt";
    b.dataset.role = key;
    b.innerHTML = "<strong></strong><small></small>";
    b.querySelector("strong").textContent = r.name;
    b.querySelector("small").textContent = r.text;
    b.addEventListener("click", () => { setRole(key); dlg.close(); });
    list.appendChild(b);
  }
  dlg.addEventListener("cancel", (e) => { if (!role) e.preventDefault(); });   // first time: a role must be picked
  document.body.appendChild(dlg);

  function apply() {
    document.body.dataset.role = role || "none";
    btn.textContent = role ? ROLES[role].name : "Pick a role";
    btn.setAttribute("aria-label", "Role: " + (role ? ROLES[role].name : "none") + ". Tap to switch.");
    list.querySelectorAll(".role-opt").forEach((b) => b.classList.toggle("on", b.dataset.role === role));
    if (role !== "admin" && location.hash === "#insights") location.hash = "#overview";   // tab hidden for this role
  }
  function setRole(r) {
    role = ROLES[r] ? r : "";
    try { localStorage.setItem(KEY, role); } catch (_) { /* ignore */ }
    apply();
  }
  btn.addEventListener("click", () => dlg.showModal());
  window.addEventListener("hashchange", () => { if (role !== "admin" && location.hash === "#insights") location.hash = "#overview"; });

  window.MangoRoles = { get: () => role, name: () => (role ? ROLES[role].name : "") };
  apply();
  if (!role) dlg.showModal();
})();
