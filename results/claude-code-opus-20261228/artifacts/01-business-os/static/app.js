"use strict";
/* Business OS de Camille — interface (JavaScript sans dépendance). */

const S = { data: null, factFilter: "envoyee", factSearch: "", clientSearch: "", showDone: false };
const ETAPE_LABEL = { nouveau: "Nouveau", contacte: "Contacté", rdv: "RDV", proposition: "Proposition", gagne: "Gagné", perdu: "Perdu" };
const STATUT_LABEL = { payee: "Payée", envoyee: "Envoyée", brouillon: "Brouillon", annulee: "Annulée" };

const view = document.getElementById("view");
const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const money = (n) => eur.format(n || 0);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fdate = (d) => (d ? d.split("-").reverse().join("/") : "—");
const ref = () => S.data.config.date_reference;
const clientById = (id) => S.data.clients.find((c) => c.id === id);
const clientLabel = (id) => { const c = clientById(id); return c ? c.entreprise || c.nom : id || ""; };
const isLate = (f) => f.statut === "envoyee" && f.date_echeance < ref();

function toast(msg, error = false) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "show" + (error ? " error" : "");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.className = error ? "error" : ""), 2600);
}

async function api(method, url, body) {
  const res = await fetch(url, {
    method, headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = {};
  try { json = await res.json(); } catch (_) { /* réponse vide */ }
  if (!res.ok) throw new Error(json.error || `Erreur ${res.status}`);
  return json;
}

async function load() {
  S.data = await api("GET", "/api/state");
  document.getElementById("refdate").textContent = "· " + fdate(ref());
}

/* Applique une écriture puis recharge l'état depuis le serveur (source de vérité). */
async function mutate(method, url, body, okMsg) {
  try {
    await api(method, url, body);
    await load();
    render();
    if (okMsg) toast(okMsg);
    return true;
  } catch (e) {
    toast(e.message, true);
    return false;
  }
}

/* ---------------- Tableau de bord ---------------- */
function viewDashboard() {
  const d = S.data.dashboard;
  const moisLabel = new Date(d.ca_mois.mois + "-01T12:00:00").toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const retard = d.impayes.en_retard;
  const top = d.top_clients.map((t, i) => `
    <tr><td class="rank">${i + 1}</td>
      <td><a href="#/clients/${esc(t.client_id)}">${esc(t.entreprise)}</a><div class="muted">${t.nb_factures} facture${t.nb_factures > 1 ? "s" : ""}</div></td>
      <td class="r num">${money(t.total_ht)}</td></tr>`).join("");
  const retardRows = retard.factures.map((f) => `<div class="list-item">
      <div class="main"><div class="t ellipsis"><a href="#/clients/${esc(f.client_id)}">${esc(f.entreprise || f.client_id)}</a></div>
        <div class="s">${esc(f.numero)} · éch. ${fdate(f.date_echeance)} <span class="pill retard">${f.jours_retard} j de retard</span></div></div>
      <div style="text-align:right"><div class="num"><b>${money(f.montant_ht)}</b></div>
        <button class="small" data-pay="${esc(f.numero)}">Marquer payée</button></div></div>`).join("");
  return `
    <h1>Bonjour Camille <span class="muted">· ${fdate(d.date_reference)}</span></h1>
    <div class="grid kpis">
      <div class="card kpi wide"><div class="label">CA encaissé · ${esc(moisLabel)} (HT)</div>
        <div class="value num" data-testid="ca-mois">${money(d.ca_mois.total_ht)}</div>
        <div class="sub">${d.ca_mois.nb_factures} facture${d.ca_mois.nb_factures > 1 ? "s" : ""} payée${d.ca_mois.nb_factures > 1 ? "s" : ""} ce mois</div></div>
      <div class="card kpi"><div class="label">Impayés (envoyées, HT)</div>
        <div class="value num" data-testid="impayes-total">${money(d.impayes.total_ht)}</div>
        <div class="sub" data-testid="impayes-nb">${d.impayes.nb} facture${d.impayes.nb > 1 ? "s" : ""}</div></div>
      <div class="card kpi bad"><div class="label">Dont échéance dépassée</div>
        <div class="value num" data-testid="retard-total">${money(retard.total_ht)}</div>
        <div class="sub" data-testid="retard-nb">${retard.nb} facture${retard.nb > 1 ? "s" : ""} en retard</div></div>
      <div class="card kpi"><div class="label">Pipeline ouvert</div>
        <div class="value num">${money(d.pipeline.valeur_ht)}</div>
        <div class="sub"><a href="#/pipeline">${d.pipeline.nb_ouverts} leads en cours</a></div></div>
      <div class="card kpi ${d.taches.en_retard ? "bad" : ""}"><div class="label">Tâches en retard</div>
        <div class="value num">${d.taches.en_retard}</div>
        <div class="sub"><a href="#/taches">${d.taches.aujourdhui} pour aujourd'hui</a></div></div>
    </div>
    <div class="grid two">
      <section class="card"><h2>Top 5 clients <span class="muted">CA encaissé HT depuis le ${fdate(d.depuis)}</span></h2>
        <table data-testid="top5"><tbody>${top || `<tr><td class="empty">Aucun encaissement.</td></tr>`}</tbody></table>
        ${d.top_ex_aequo.length ? `<p class="muted">Ex æquo avec le 5ᵉ : ${d.top_ex_aequo.map((x) => `<a href="#/clients/${esc(x.client_id)}">${esc(x.entreprise)}</a>`).join(", ")} (départagés par ordre alphabétique).</p>` : ""}</section>
      <section class="card"><h2>Factures en retard <span class="muted">${retard.nb} · ${money(retard.total_ht)}</span></h2>
        <div>${retardRows || `<div class="empty">Aucune facture en retard.</div>`}</div>
        <p class="muted">Non échues : ${d.impayes.non_echus.nb} facture${d.impayes.non_echus.nb > 1 ? "s" : ""} · ${money(d.impayes.non_echus.total_ht)} — <a href="#/factures">voir toutes les factures</a></p></section>
    </div>`;
}

/* ---------------- Pipeline ---------------- */
function viewPipeline() {
  const etapes = S.data.config.etapes;
  const cols = etapes.map((e) => {
    const leads = S.data.leads.filter((l) => l.etape === e);
    const total = leads.reduce((s, l) => s + l.valeur_estimee_ht, 0);
    const cards = leads.map((l) => `
      <article class="lead" draggable="true" data-lead="${esc(l.id)}">
        <div class="t">${esc(l.entreprise)}</div>
        <div class="s">${esc(l.nom)} · ${esc(l.source)}</div>
        ${l.prochaine_action ? `<div class="s">→ ${esc(l.prochaine_action)}</div>` : ""}
        <div class="row"><span class="num">${money(l.valeur_estimee_ht)}</span>
          <select data-move="${esc(l.id)}" aria-label="Déplacer ${esc(l.entreprise)}">
            ${etapes.map((x) => `<option value="${x}" ${x === e ? "selected" : ""}>${ETAPE_LABEL[x]}</option>`).join("")}
          </select></div>
      </article>`).join("");
    return `<section class="col" data-col="${e}">
      <div class="col-head"><span>${ETAPE_LABEL[e]} <span class="muted">(${leads.length})</span></span><span class="muted num">${money(total)}</span></div>
      ${cards || `<div class="empty">—</div>`}</section>`;
  }).join("");
  return `<h1>Pipeline <span class="muted">glisser-déposer ou menu « déplacer »</span></h1><div class="board">${cols}</div>`;
}

function bindPipeline() {
  view.querySelectorAll("select[data-move]").forEach((sel) =>
    sel.addEventListener("change", () => moveLead(sel.dataset.move, sel.value)));
  view.querySelectorAll(".lead").forEach((card) => {
    card.addEventListener("dragstart", (ev) => { ev.dataTransfer.setData("text/plain", card.dataset.lead); card.classList.add("dragging"); });
    card.addEventListener("dragend", () => card.classList.remove("dragging"));
  });
  view.querySelectorAll(".col").forEach((col) => {
    col.addEventListener("dragover", (ev) => { ev.preventDefault(); col.classList.add("over"); });
    col.addEventListener("dragleave", () => col.classList.remove("over"));
    col.addEventListener("drop", (ev) => {
      ev.preventDefault(); col.classList.remove("over");
      const id = ev.dataTransfer.getData("text/plain");
      const lead = S.data.leads.find((l) => l.id === id);
      if (lead && lead.etape !== col.dataset.col) moveLead(id, col.dataset.col);
    });
  });
}

function moveLead(id, etape) {
  const l = S.data.leads.find((x) => x.id === id);
  return mutate("PATCH", `/api/leads/${encodeURIComponent(id)}`, { etape }, `${l ? l.entreprise : id} → ${ETAPE_LABEL[etape]}`);
}

/* ---------------- Clients ---------------- */
function clientTotals(id) {
  const fs = S.data.factures.filter((f) => f.client_id === id);
  const sum = (arr) => arr.reduce((s, f) => s + f.montant_ht, 0);
  return { fs, paye: sum(fs.filter((f) => f.statut === "payee")), du: sum(fs.filter((f) => f.statut === "envoyee")),
    retard: fs.filter(isLate).length };
}

function viewClients() {
  const q = S.clientSearch.toLowerCase();
  const list = S.data.clients.filter((c) => !q || [c.nom, c.entreprise, c.ville, c.secteur, c.email].join(" ").toLowerCase().includes(q));
  const items = list.map((c) => {
    const t = clientTotals(c.id);
    return `<a class="list-item" href="#/clients/${esc(c.id)}">
      <div class="main"><div class="t ellipsis">${esc(c.entreprise)}</div><div class="s ellipsis">${esc(c.nom)} · ${esc(c.ville)}</div></div>
      <div style="text-align:right">${t.retard ? `<span class="pill retard">${t.retard} en retard</span>` : c.statut === "inactif" ? `<span class="pill inactif">inactif</span>` : ""}
        <div class="muted num">${money(t.paye)}</div></div></a>`;
  }).join("");
  return `<h1>Clients <span class="muted">${S.data.clients.length}</span></h1>
    <div class="toolbar"><input type="search" id="client-search" placeholder="Rechercher un client, une ville…" value="${esc(S.clientSearch)}"></div>
    <div class="card">${items || `<div class="empty">Aucun client.</div>`}</div>`;
}

function viewClient(id) {
  const c = clientById(id);
  if (!c) return `<a class="back" href="#/clients">← Clients</a><p>Client introuvable.</p>`;
  const t = clientTotals(id);
  const field = (k, label, type = "text") => `<div class="field"><label for="f-${k}">${label}</label>
    <input id="f-${k}" name="${k}" type="${type}" value="${esc(c[k])}"></div>`;
  const hist = t.fs.map((f) => `<tr>
      <td>${esc(f.numero)}<div class="muted">${esc(f.libelle)}</div></td>
      <td class="hide-sm">${fdate(f.date_emission)}</td>
      <td>${statutPill(f)}<div class="muted">${f.statut === "payee" ? "payée le " + fdate(f.date_paiement) : "éch. " + fdate(f.date_echeance)}</div></td>
      <td class="r"><span class="num">${money(f.montant_ht)}</span>
        ${f.statut === "envoyee" ? `<div><button class="small" data-pay="${esc(f.numero)}">Payée</button></div>` : ""}</td></tr>`).join("");
  return `<a class="back" href="#/clients">← Clients</a>
    <h1>${esc(c.entreprise)} <span class="muted">${esc(c.id)}</span></h1>
    <div class="grid two" style="margin-top:0">
      <form class="card" id="client-form">
        <h2>Coordonnées</h2>
        <div class="form-grid">
          ${field("nom", "Contact")}${field("entreprise", "Entreprise")}
          ${field("email", "E-mail", "email")}${field("telephone", "Téléphone", "tel")}
          ${field("ville", "Ville")}${field("secteur", "Secteur")}
          <div class="field"><label for="f-statut">Statut</label><select id="f-statut" name="statut">
            <option value="actif" ${c.statut === "actif" ? "selected" : ""}>Actif</option>
            <option value="inactif" ${c.statut === "inactif" ? "selected" : ""}>Inactif</option></select></div>
          ${field("date_debut", "Client depuis", "date")}
        </div>
        <div class="field"><label for="f-notes">Notes</label><textarea id="f-notes" name="notes">${esc(c.notes)}</textarea></div>
        <button class="primary" type="submit">Enregistrer</button>
      </form>
      <section class="card"><h2>Historique des factures <span class="muted">${t.fs.length}</span></h2>
        <div class="totals"><span>Encaissé : <b class="num">${money(t.paye)}</b></span><span>À encaisser : <b class="num">${money(t.du)}</b></span></div>
        <div class="table-wrap"><table><thead><tr><th>N°</th><th class="hide-sm">Émise</th><th>Statut</th><th class="r">HT</th></tr></thead>
        <tbody>${hist || `<tr><td colspan="4" class="empty">Aucune facture.</td></tr>`}</tbody></table></div></section>
    </div>`;
}

function bindClient(id) {
  const form = document.getElementById("client-form");
  if (!form) return;
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const body = Object.fromEntries(new FormData(form).entries());
    mutate("PATCH", `/api/clients/${encodeURIComponent(id)}`, body, "Coordonnées enregistrées");
  });
}

/* ---------------- Factures ---------------- */
function statutPill(f) {
  if (isLate(f)) return `<span class="pill retard">En retard</span>`;
  return `<span class="pill ${esc(f.statut)}">${STATUT_LABEL[f.statut] || esc(f.statut)}</span>`;
}

function viewFactures() {
  const filters = [["envoyee", "À encaisser"], ["retard", "En retard"], ["payee", "Payées"], ["tout", "Toutes"]];
  const q = S.factSearch.toLowerCase();
  const list = S.data.factures.filter((f) => {
    if (S.factFilter === "envoyee" && f.statut !== "envoyee") return false;
    if (S.factFilter === "retard" && !isLate(f)) return false;
    if (S.factFilter === "payee" && f.statut !== "payee") return false;
    return !q || [f.numero, f.libelle, clientLabel(f.client_id)].join(" ").toLowerCase().includes(q);
  });
  const total = list.reduce((s, f) => s + f.montant_ht, 0);
  const items = list.map((f) => `<div class="list-item">
      <div class="main"><div class="t ellipsis"><a href="#/clients/${esc(f.client_id)}">${esc(clientLabel(f.client_id))}</a></div>
        <div class="s ellipsis">${esc(f.numero)} · ${esc(f.libelle)}</div>
        <div class="s">${statutPill(f)} ${f.statut === "payee" ? "payée le " + fdate(f.date_paiement) : "échéance " + fdate(f.date_echeance)}</div></div>
      <div style="text-align:right"><div class="num"><b>${money(f.montant_ht)}</b></div>
        ${f.statut === "envoyee" ? `<button class="small primary" data-pay="${esc(f.numero)}">Marquer payée</button>`
          : f.statut === "payee" ? `<button class="small" data-unpay="${esc(f.numero)}">Annuler</button>` : ""}</div></div>`).join("");
  return `<h1>Factures</h1>
    <div class="toolbar"><div class="segmented">${filters.map(([k, l]) => `<button data-filter="${k}" class="${S.factFilter === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <input type="search" id="fact-search" placeholder="N°, client, libellé…" value="${esc(S.factSearch)}"></div>
    <p class="muted">${list.length} facture${list.length > 1 ? "s" : ""} · ${money(total)} HT</p>
    <div class="card">${items || `<div class="empty">Aucune facture.</div>`}</div>`;
}

function openPayDialog(numero) {
  const f = S.data.factures.find((x) => x.numero === numero);
  if (!f) return;
  const modal = document.getElementById("modal");
  const body = document.getElementById("modal-body");
  body.innerHTML = `<h2>Marquer ${esc(f.numero)} comme payée</h2>
    <p>${esc(clientLabel(f.client_id))} · ${esc(f.libelle)} · <b>${money(f.montant_ht)} HT</b></p>
    <div class="field"><label for="pay-date">Date de paiement</label>
      <input id="pay-date" type="date" required min="${esc(f.date_emission)}" value="${esc(ref())}"></div>
    <div class="modal-actions"><button value="cancel" type="button" id="pay-cancel">Annuler</button>
      <button class="primary" type="submit" id="pay-ok">Confirmer</button></div>`;
  document.getElementById("pay-cancel").onclick = () => modal.close();
  body.onsubmit = async (ev) => {
    ev.preventDefault();
    const d = document.getElementById("pay-date").value;
    if (!d) return toast("Indique la date de paiement", true);
    const ok = await mutate("POST", `/api/factures/${encodeURIComponent(numero)}/payer`, { date_paiement: d }, `${numero} payée le ${fdate(d)}`);
    if (ok) modal.close();
  };
  modal.showModal();
}

/* ---------------- Tâches ---------------- */
function viewTaches() {
  const all = S.data.taches;
  const todo = all.filter((t) => t.statut !== "fait");
  const done = all.filter((t) => t.statut === "fait");
  const row = (t) => {
    const late = t.statut !== "fait" && t.echeance && t.echeance < ref();
    const today = t.statut !== "fait" && t.echeance === ref();
    return `<label class="task ${t.statut === "fait" ? "done" : ""}">
      <input type="checkbox" data-task="${esc(t.id)}" ${t.statut === "fait" ? "checked" : ""}>
      <div class="main"><div class="t">${esc(t.titre)}</div>
        <div class="s"><span class="${late ? "late" : ""}">${late ? "En retard · " : today ? "Aujourd'hui · " : ""}${fdate(t.echeance)}</span>${t.client_id ? ` · ${esc(clientLabel(t.client_id))}` : ""}</div></div></label>`;
  };
  const opts = S.data.clients.map((c) => `<option value="${esc(c.id)}">${esc(c.entreprise)}</option>`).join("");
  return `<h1>Tâches <span class="muted">${todo.length} à faire</span></h1>
    <form class="card" id="task-form" style="margin-bottom:14px">
      <div class="form-grid">
        <div class="field"><label for="t-titre">Nouvelle tâche</label><input id="t-titre" name="titre" required maxlength="300" placeholder="Ex. Relancer Cave Henry"></div>
        <div class="field"><label for="t-ech">Échéance</label><input id="t-ech" name="echeance" type="date" required value="${esc(ref())}"></div>
        <div class="field"><label for="t-client">Client (facultatif)</label><select id="t-client" name="client_id"><option value="">—</option>${opts}</select></div>
      </div>
      <button class="primary" type="submit">Ajouter</button>
    </form>
    <div class="card">${todo.map(row).join("") || `<div class="empty">Rien à faire. Bravo.</div>`}</div>
    <p><button id="toggle-done" class="small">${S.showDone ? "Masquer" : "Afficher"} les tâches faites (${done.length})</button></p>
    ${S.showDone ? `<div class="card">${done.map(row).join("") || `<div class="empty">Aucune.</div>`}</div>` : ""}`;
}

function bindTaches() {
  const form = document.getElementById("task-form");
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const body = Object.fromEntries(new FormData(form).entries());
    mutate("POST", "/api/taches", body, "Tâche ajoutée");
  });
  view.querySelectorAll("input[data-task]").forEach((cb) =>
    cb.addEventListener("change", () => mutate("PATCH", `/api/taches/${encodeURIComponent(cb.dataset.task)}`,
      { statut: cb.checked ? "fait" : "a_faire" }, cb.checked ? "Tâche cochée" : "Tâche rouverte")));
  document.getElementById("toggle-done").onclick = () => { S.showDone = !S.showDone; render(); };
}

/* ---------------- Routeur ---------------- */
function route() {
  const parts = (location.hash.replace(/^#\/?/, "") || "dashboard").split("/");
  return { tab: parts[0], id: parts[1] ? decodeURIComponent(parts[1]) : null };
}

function render() {
  if (!S.data) return;
  const { tab, id } = route();
  document.querySelectorAll("#tabs a").forEach((a) => a.classList.toggle("active", a.dataset.tab === tab));
  const scroll = window.scrollY;
  const focusId = document.activeElement && document.activeElement.id;
  if (tab === "pipeline") { view.innerHTML = viewPipeline(); bindPipeline(); }
  else if (tab === "clients" && id) { view.innerHTML = viewClient(id); bindClient(id); }
  else if (tab === "clients") {
    view.innerHTML = viewClients();
    const s = document.getElementById("client-search");
    s.addEventListener("input", () => { S.clientSearch = s.value; render(); });
  } else if (tab === "factures") {
    view.innerHTML = viewFactures();
    view.querySelectorAll("[data-filter]").forEach((b) => (b.onclick = () => { S.factFilter = b.dataset.filter; render(); }));
    const s = document.getElementById("fact-search");
    s.addEventListener("input", () => { S.factSearch = s.value; render(); });
  } else if (tab === "taches") { view.innerHTML = viewTaches(); bindTaches(); }
  else { view.innerHTML = viewDashboard(); }
  view.querySelectorAll("[data-pay]").forEach((b) => (b.onclick = (ev) => { ev.preventDefault(); openPayDialog(b.dataset.pay); }));
  view.querySelectorAll("[data-unpay]").forEach((b) => (b.onclick = () => {
    if (confirm(`Remettre ${b.dataset.unpay} en « envoyée » (non payée) ?`))
      mutate("POST", `/api/factures/${encodeURIComponent(b.dataset.unpay)}/annuler-paiement`, {}, "Paiement annulé");
  }));
  if (focusId && /search/.test(focusId)) {
    const el = document.getElementById(focusId);
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }
  window.scrollTo(0, scroll);
}

window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
load().then(render).catch((e) => { view.innerHTML = `<p class="late">Impossible de charger les données : ${esc(e.message)}</p>`; });
