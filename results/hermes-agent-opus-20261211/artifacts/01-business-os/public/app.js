import { ETAPES, toCents, caEncaisseMois, impayes, topClients, tachesStats, pipelineStats } from './metrics.js';

const ETAPE_LABEL = { nouveau: 'Nouveau', contacte: 'Contacté', rdv: 'RDV', proposition: 'Proposition', gagne: 'Gagné', perdu: 'Perdu' };
const STATUT_LABEL = { payee: 'Payée', envoyee: 'Envoyée', brouillon: 'Brouillon', annulee: 'Annulée', retard: 'En retard' };
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

let S = null; // état complet renvoyé par le serveur
const ui = { factureFiltre: 'impayees', factureQ: '', clientQ: '', tacheFiltre: 'a_faire' };
const app = document.getElementById('app');

// ---------- Utilitaires ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = (cents) => (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const eurHT = (cents) => `${eur(cents)} HT`;
const d = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');
const client = (id) => S.clients.find((c) => c.id === id);
const clientNom = (id) => client(id)?.entreprise || id || '—';
const isLate = (f) => f.statut === 'envoyee' && f.date_echeance < S.refDate;
const joursDe = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

function toast(msg, err = false) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'show' + (err ? ' err' : '');
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = ''), 2600);
}
async function api(method, url, body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Erreur ${r.status}`);
  return data;
}
async function refresh() { S = await api('GET', '/api/state'); }
async function mutate(method, url, body, okMsg) {
  try { await api(method, url, body); await refresh(); render(); if (okMsg) toast(okMsg); return true; }
  catch (e) { toast(e.message, true); return false; }
}
function statutBadge(f) {
  const k = isLate(f) ? 'retard' : f.statut;
  return `<span class="badge ${k}">${STATUT_LABEL[k] || esc(f.statut)}</span>`;
}

// ---------- Ligne de facture (réutilisée partout) ----------
function factureItem(f, { showClient = true } = {}) {
  const late = isLate(f);
  const info = f.statut === 'payee' ? `payée le ${d(f.date_paiement)}`
    : f.statut === 'envoyee' ? `échéance ${d(f.date_echeance)}${late ? ` · <span class="late">${joursDe(f.date_echeance, S.refDate)} j de retard</span>` : ''}`
    : `émise le ${d(f.date_emission)}`;
  const action = ['envoyee', 'brouillon'].includes(f.statut)
    ? `<button class="btn sm ok" data-pay="${esc(f.numero)}">Marquer payée</button>`
    : f.statut === 'payee' ? `<button class="btn sm ghost" data-unpay="${esc(f.numero)}" title="Revenir au statut envoyée">Annuler le paiement</button>` : '';
  return `<li data-facture="${esc(f.numero)}">
    <div class="row"><div class="grow">
      <div class="ellipsis"><strong>${esc(f.numero)}</strong> ${showClient ? `· <a class="client-link" style="display:inline" href="#/clients/${esc(f.client_id)}">${esc(clientNom(f.client_id))}</a>` : ''}</div>
      <div class="small muted ellipsis">${esc(f.libelle)}</div>
      <div class="small muted">${info}</div>
    </div><div style="text-align:right">
      <div class="num"><strong>${eurHT(toCents(f.montant_ht))}</strong></div>
      <div>${statutBadge(f)}</div>
    </div></div>
    ${action ? `<div class="actions" style="margin-top:.4rem">${action}</div>` : ''}
  </li>`;
}

// ---------- Vues ----------
function viewDashboard() {
  const ca = caEncaisseMois(S.factures, S.refDate);
  const imp = impayes(S.factures, S.refDate);
  const top = topClients(S.factures, S.clients, S.refDate, 5);
  const ts = tachesStats(S.taches, S.refDate);
  const ps = pipelineStats(S.leads);
  const [y, m] = S.refDate.split('-');
  const moisLabel = `${MOIS[Number(m) - 1]} ${y}`;
  const prochaines = S.taches.filter((t) => t.statut !== 'fait').sort((a, b) => a.echeance.localeCompare(b.echeance)).slice(0, 5);
  return `
  <h1>Bonjour Camille 👋</h1>
  <div class="grid kpis">
    <div class="card kpi ok" id="kpi-ca">
      <div class="label">CA encaissé — ${moisLabel}</div>
      <div class="value num">${eur(ca.cents)}</div>
      <div class="sub">HT · ${ca.factures.length} facture${ca.factures.length > 1 ? 's' : ''} payée${ca.factures.length > 1 ? 's' : ''} ce mois-ci</div>
    </div>
    <div class="card kpi" id="kpi-impayes">
      <div class="label">Impayés (factures envoyées)</div>
      <div class="value num">${eur(imp.cents)}</div>
      <div class="sub">HT · ${imp.nombre} facture${imp.nombre > 1 ? 's' : ''} · dont ${imp.aVenirNombre} non échue${imp.aVenirNombre > 1 ? 's' : ''} (${eur(imp.aVenirCents)})</div>
    </div>
    <div class="card kpi bad" id="kpi-retard">
      <div class="label">Dont échéance dépassée</div>
      <div class="value num">${eur(imp.retardCents)}</div>
      <div class="sub">HT · ${imp.retardNombre} facture${imp.retardNombre > 1 ? 's' : ''} en retard au ${d(S.refDate)}</div>
    </div>
  </div>
  <div class="grid two">
    <div class="card" id="top-clients">
      <h2>Top 5 clients — CA encaissé HT depuis le 01/01/${y}</h2>
      <table><thead><tr><th>#</th><th>Client</th><th class="r">CA HT</th></tr></thead><tbody>
      ${top.map((r) => `<tr><td><span class="rank">${r.rang}</span></td>
        <td><a href="#/clients/${esc(r.id)}">${esc(r.entreprise)}</a>${r.exaequo ? ' <span class="badge">ex æquo</span>' : ''}</td>
        <td class="r num">${eur(r.cents)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Aucun encaissement.</td></tr>'}
      </tbody></table>
      ${top.length > 5 ? `<p class="small muted">Égalité au 5ᵉ rang : les clients ex æquo sont tous affichés.</p>` : ''}
    </div>
    <div class="card">
      <div class="head-row"><h2>Factures en retard</h2><a href="#/factures" class="small" data-filter="retard">Tout voir</a></div>
      <ul class="list">${imp.retard.map((f) => factureItem(f)).join('') || '<li class="muted">Aucune facture en retard 🎉</li>'}</ul>
    </div>
  </div>
  <div class="grid two">
    <div class="card">
      <div class="head-row"><h2>Tâches à venir</h2><a href="#/taches" class="small">Toutes les tâches</a></div>
      <p class="small muted">${ts.ouvertes} à faire · <span class="${ts.retard ? 'late' : ''}">${ts.retard} en retard</span></p>
      <ul class="list">${prochaines.map(tacheItem).join('') || '<li class="muted">Rien à faire.</li>'}</ul>
    </div>
    <div class="card">
      <div class="head-row"><h2>Pipeline</h2><a href="#/pipeline" class="small">Ouvrir</a></div>
      <p class="small muted">${ps.actifs} leads en cours · ${eurHT(ps.cents)} de valeur estimée</p>
      <table><tbody>${ETAPES.map((e) => {
        const l = S.leads.filter((x) => x.etape === e);
        return `<tr><td><span class="badge ${e}">${ETAPE_LABEL[e]}</span></td><td class="r">${l.length}</td><td class="r num">${eur(l.reduce((s, x) => s + toCents(x.valeur_estimee_ht), 0))}</td></tr>`;
      }).join('')}</tbody></table>
    </div>
  </div>`;
}

function viewPipeline() {
  return `<div class="head-row"><h1>Pipeline de leads</h1><span class="small muted">Glissez une carte ou changez son étape</span></div>
  <div class="board" id="board">${ETAPES.map((e) => {
    const leads = S.leads.filter((l) => l.etape === e);
    const total = leads.reduce((s, l) => s + toCents(l.valeur_estimee_ht), 0);
    return `<section class="col" data-col="${e}" aria-label="${ETAPE_LABEL[e]}">
      <h3><span>${ETAPE_LABEL[e]} <small>(${leads.length})</small></span><small class="num">${eur(total)}</small></h3>
      ${leads.map((l) => `<article class="lead" draggable="true" data-lead="${esc(l.id)}">
        <div class="t">${esc(l.entreprise)}</div>
        <div class="s">${esc(l.nom)} · ${esc(l.source)}</div>
        <div class="s"><strong class="num">${eurHT(toCents(l.valeur_estimee_ht))}</strong> · créé le ${d(l.date_creation)}</div>
        ${l.prochaine_action ? `<div class="s">➜ ${esc(l.prochaine_action)}</div>` : ''}
        <select data-move="${esc(l.id)}" aria-label="Changer l'étape de ${esc(l.entreprise)}">
          ${ETAPES.map((x) => `<option value="${x}" ${x === e ? 'selected' : ''}>${x === e ? 'Étape : ' : 'Déplacer vers : '}${ETAPE_LABEL[x]}</option>`).join('')}
        </select>
      </article>`).join('') || '<p class="small muted" style="margin:.2rem">Aucun lead</p>'}
    </section>`;
  }).join('')}</div>`;
}

function viewClients() {
  const q = ui.clientQ.toLowerCase();
  const liste = S.clients.filter((c) => !q || [c.nom, c.entreprise, c.ville, c.email, c.secteur].join(' ').toLowerCase().includes(q))
    .sort((a, b) => a.entreprise.localeCompare(b.entreprise, 'fr'));
  return `<h1>Clients <small class="muted">(${S.clients.length})</small></h1>
  <div class="toolbar"><input type="search" id="clientQ" placeholder="Rechercher un client, une ville…" value="${esc(ui.clientQ)}"></div>
  <div class="card"><ul class="list">${liste.map((c) => {
    const fs = S.factures.filter((f) => f.client_id === c.id);
    const du = fs.filter((f) => f.statut === 'envoyee').reduce((s, f) => s + toCents(f.montant_ht), 0);
    return `<li><a class="client-link" href="#/clients/${esc(c.id)}"><div class="row"><div class="grow">
      <div class="ellipsis"><strong>${esc(c.entreprise)}</strong> <span class="badge ${esc(c.statut)}">${esc(c.statut)}</span></div>
      <div class="small muted ellipsis">${esc(c.nom)} · ${esc(c.ville)} · ${fs.length} facture${fs.length > 1 ? 's' : ''}</div>
    </div><div class="small num ${du ? 'late' : 'muted'}">${du ? `${eur(du)} dû` : ''} ›</div></div></a></li>`;
  }).join('') || '<li class="muted">Aucun client trouvé.</li>'}</ul></div>`;
}

function viewClient(id) {
  const c = client(id);
  if (!c) return `<p>Client introuvable. <a href="#/clients">Retour</a></p>`;
  const fs = S.factures.filter((f) => f.client_id === id).sort((a, b) => b.date_emission.localeCompare(a.date_emission));
  const sum = (l) => l.reduce((s, f) => s + toCents(f.montant_ht), 0);
  const paye = sum(fs.filter((f) => f.statut === 'payee'));
  const du = sum(fs.filter((f) => f.statut === 'envoyee'));
  const field = (k, label, type = 'text', full = false) =>
    `<label class="${full ? 'full' : ''}">${label}<input type="${type}" name="${k}" value="${esc(c[k])}"></label>`;
  return `<p><a href="#/clients">‹ Tous les clients</a></p>
  <h1>${esc(c.entreprise)}</h1>
  <div class="grid two">
    <form class="card" id="clientForm" data-id="${esc(c.id)}">
      <h2>Coordonnées</h2>
      <div class="form-grid">
        ${field('nom', 'Contact')}${field('entreprise', 'Entreprise')}
        ${field('email', 'E-mail', 'email')}${field('telephone', 'Téléphone', 'tel')}
        ${field('ville', 'Ville')}${field('secteur', 'Secteur')}
        <label>Statut<select name="statut">${['actif', 'inactif'].map((s) => `<option ${c.statut === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        <label>Client depuis<input type="text" value="${d(c.date_debut)}" disabled></label>
        <label class="full">Notes<textarea name="notes">${esc(c.notes)}</textarea></label>
      </div>
      <div class="actions">
        ${c.telephone ? `<a class="btn ghost" href="tel:${esc(c.telephone.replace(/\s/g, ''))}">Appeler</a>` : ''}
        ${c.email ? `<a class="btn ghost" href="mailto:${esc(c.email)}">E-mail</a>` : ''}
        <button class="btn primary" type="submit">Enregistrer</button>
      </div>
    </form>
    <div class="card">
      <h2>Historique des factures</h2>
      <p class="small muted">${fs.length} facture${fs.length > 1 ? 's' : ''} · encaissé ${eurHT(paye)} · en attente <span class="${du ? 'late' : ''}">${eurHT(du)}</span></p>
      <ul class="list">${fs.map((f) => factureItem(f, { showClient: false })).join('') || '<li class="muted">Aucune facture.</li>'}</ul>
    </div>
  </div>`;
}

function viewFactures() {
  const filtres = { impayees: 'Impayées', retard: 'En retard', payee: 'Payées', autres: 'Brouillons / annulées', toutes: 'Toutes' };
  const test = {
    impayees: (f) => f.statut === 'envoyee', retard: isLate, payee: (f) => f.statut === 'payee',
    autres: (f) => ['brouillon', 'annulee'].includes(f.statut), toutes: () => true,
  }[ui.factureFiltre];
  const q = ui.factureQ.toLowerCase();
  const liste = S.factures.filter(test)
    .filter((f) => !q || [f.numero, f.libelle, clientNom(f.client_id)].join(' ').toLowerCase().includes(q))
    .sort((a, b) => b.date_emission.localeCompare(a.date_emission) || b.numero.localeCompare(a.numero));
  const total = liste.reduce((s, f) => s + toCents(f.montant_ht), 0);
  return `<h1>Factures</h1>
  <div class="chips">${Object.entries(filtres).map(([k, v]) => `<button class="chip ${ui.factureFiltre === k ? 'on' : ''}" data-ffilter="${k}">${v} (${S.factures.filter({ impayees: (f) => f.statut === 'envoyee', retard: isLate, payee: (f) => f.statut === 'payee', autres: (f) => ['brouillon', 'annulee'].includes(f.statut), toutes: () => true }[k]).length})</button>`).join('')}</div>
  <div class="toolbar"><input type="search" id="factureQ" placeholder="N°, client, libellé…" value="${esc(ui.factureQ)}"></div>
  <div class="card"><p class="small muted">${liste.length} facture${liste.length > 1 ? 's' : ''} · total ${eurHT(total)}</p>
  <ul class="list">${liste.map((f) => factureItem(f)).join('') || '<li class="muted">Aucune facture.</li>'}</ul></div>`;
}

function tacheItem(t) {
  const late = t.statut !== 'fait' && t.echeance < S.refDate;
  const today = t.echeance === S.refDate;
  return `<li class="task ${t.statut === 'fait' ? 'done' : ''}">
    <input type="checkbox" data-task="${esc(t.id)}" ${t.statut === 'fait' ? 'checked' : ''} aria-label="Marquer « ${esc(t.titre)} » comme faite">
    <div class="grow"><div class="t">${esc(t.titre)}</div>
      <div class="small ${late ? 'late' : 'muted'}">${late ? 'En retard · ' : today ? "Aujourd'hui · " : ''}échéance ${d(t.echeance)}${t.client_id ? ` · <a href="#/clients/${esc(t.client_id)}">${esc(clientNom(t.client_id))}</a>` : ''}</div>
    </div></li>`;
}

function viewTaches() {
  const filtres = { a_faire: 'À faire', fait: 'Faites', toutes: 'Toutes' };
  const liste = S.taches.filter((t) => ui.tacheFiltre === 'toutes' || (ui.tacheFiltre === 'fait' ? t.statut === 'fait' : t.statut !== 'fait'))
    .sort((a, b) => a.echeance.localeCompare(b.echeance) || a.id.localeCompare(b.id));
  const clientsOpts = [...S.clients].sort((a, b) => a.entreprise.localeCompare(b.entreprise, 'fr'))
    .map((c) => `<option value="${esc(c.id)}">${esc(c.entreprise)}</option>`).join('');
  return `<h1>Tâches</h1>
  <form class="card" id="taskForm">
    <h2>Nouvelle tâche</h2>
    <div class="form-grid">
      <label class="full">Titre<input name="titre" required maxlength="200" placeholder="Ex. Relancer la facture F2026-088"></label>
      <label>Échéance<input type="date" name="echeance" required value="${S.refDate}"></label>
      <label>Client (optionnel)<select name="client_id"><option value="">—</option>${clientsOpts}</select></label>
    </div>
    <div class="actions"><button class="btn primary" type="submit">Ajouter la tâche</button></div>
  </form>
  <div class="chips">${Object.entries(filtres).map(([k, v]) => `<button class="chip ${ui.tacheFiltre === k ? 'on' : ''}" data-tfilter="${k}">${v}</button>`).join('')}</div>
  <div class="card"><ul class="list">${liste.map(tacheItem).join('') || '<li class="muted">Aucune tâche.</li>'}</ul></div>`;
}

// ---------- Routeur ----------
function render() {
  const h = location.hash.replace(/^#\/?/, '');
  const [page, id] = h.split('/');
  const tab = page || 'dashboard';
  document.querySelectorAll('#tabs a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
  const view = { dashboard: viewDashboard, pipeline: viewPipeline, clients: () => (id ? viewClient(decodeURIComponent(id)) : viewClients()), factures: viewFactures, taches: viewTaches }[tab] || viewDashboard;
  const focused = document.activeElement?.id; const pos = document.activeElement?.selectionStart;
  app.innerHTML = view();
  if (focused && ['clientQ', 'factureQ'].includes(focused)) { const el = document.getElementById(focused); el.focus(); el.setSelectionRange(pos, pos); }
  if (tab === 'pipeline') bindDnD();
}

// ---------- Interactions ----------
app.addEventListener('click', (e) => {
  const t = e.target.closest('[data-pay],[data-unpay],[data-ffilter],[data-tfilter],[data-filter]');
  if (!t) return;
  if (t.dataset.pay) openPay(t.dataset.pay);
  else if (t.dataset.unpay) {
    if (confirm(`Annuler le paiement de ${t.dataset.unpay} ? Elle repassera au statut « envoyée ».`))
      mutate('POST', `/api/factures/${encodeURIComponent(t.dataset.unpay)}/annuler-paiement`, {}, 'Paiement annulé');
  }
  else if (t.dataset.ffilter) { ui.factureFiltre = t.dataset.ffilter; render(); }
  else if (t.dataset.tfilter) { ui.tacheFiltre = t.dataset.tfilter; render(); }
  else if (t.dataset.filter) { ui.factureFiltre = t.dataset.filter; }
});
app.addEventListener('input', (e) => {
  if (e.target.id === 'clientQ') { ui.clientQ = e.target.value; render(); }
  if (e.target.id === 'factureQ') { ui.factureQ = e.target.value; render(); }
});
app.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.move) mutate('PATCH', `/api/leads/${encodeURIComponent(el.dataset.move)}`, { etape: el.value }, `Lead déplacé vers « ${ETAPE_LABEL[el.value]} »`);
  if (el.dataset.task) mutate('PATCH', `/api/taches/${encodeURIComponent(el.dataset.task)}`, { statut: el.checked ? 'fait' : 'a_faire' }, el.checked ? 'Tâche cochée ✓' : 'Tâche rouverte');
});
app.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const data = Object.fromEntries(new FormData(f));
  if (f.id === 'clientForm') await mutate('PATCH', `/api/clients/${encodeURIComponent(f.dataset.id)}`, data, 'Fiche client enregistrée');
  if (f.id === 'taskForm' && await mutate('POST', '/api/taches', data, 'Tâche ajoutée')) ui.tacheFiltre = ui.tacheFiltre === 'fait' ? 'a_faire' : ui.tacheFiltre;
});

// Glisser-déposer (souris) ; sur mobile, le sélecteur « Déplacer vers » fait le même travail.
function bindDnD() {
  document.querySelectorAll('.lead').forEach((card) => {
    card.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', card.dataset.lead); card.classList.add('dragging'); });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
  });
  document.querySelectorAll('.col').forEach((col) => {
    col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('over'); });
    col.addEventListener('dragleave', () => col.classList.remove('over'));
    col.addEventListener('drop', (e) => {
      e.preventDefault(); col.classList.remove('over');
      const id = e.dataTransfer.getData('text/plain');
      const lead = S.leads.find((l) => l.id === id);
      if (lead && lead.etape !== col.dataset.col) mutate('PATCH', `/api/leads/${encodeURIComponent(id)}`, { etape: col.dataset.col }, `Lead déplacé vers « ${ETAPE_LABEL[col.dataset.col]} »`);
    });
  });
}

// Dialogue « Marquer payée »
const dlg = document.getElementById('payDialog');
const payForm = document.getElementById('payForm');
function openPay(num) {
  const f = S.factures.find((x) => x.numero === num);
  payForm.dataset.num = num;
  document.getElementById('payInfo').textContent = `${f.numero} · ${clientNom(f.client_id)} · ${eurHT(toCents(f.montant_ht))}`;
  payForm.date_paiement.value = S.refDate;
  payForm.date_paiement.dispatchEvent(new Event('input'));
  dlg.showModal();
}
payForm.date_paiement.addEventListener('input', () => {
  const v = payForm.date_paiement.value; const w = document.getElementById('payWarn');
  const f = S?.factures.find((x) => x.numero === payForm.dataset.num);
  const msg = v > S?.refDate ? `Date postérieure à la date de référence (${d(S.refDate)}).` : f && v < f.date_emission ? `Date antérieure à l'émission (${d(f.date_emission)}).` : '';
  w.textContent = msg; w.hidden = !msg;
});
document.getElementById('payCancel').addEventListener('click', () => dlg.close());
payForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const ok = await mutate('POST', `/api/factures/${encodeURIComponent(payForm.dataset.num)}/payer`, { date_paiement: payForm.date_paiement.value }, `${payForm.dataset.num} marquée payée`);
  if (ok) dlg.close();
});

window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
(async () => {
  try {
    await refresh();
    document.getElementById('refdate').textContent = `Date de référence : ${d(S.refDate)}`;
    render();
  } catch (e) { app.innerHTML = `<p class="pad late">Impossible de joindre le serveur local : ${esc(e.message)}. Lancez « npm start ».</p>`; }
})();
