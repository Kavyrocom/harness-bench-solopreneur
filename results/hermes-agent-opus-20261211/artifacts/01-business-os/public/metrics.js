// Calculs métier partagés entre le navigateur et le serveur/tests.
// Tous les montants sont manipulés en centimes pour éviter les erreurs d'arrondi.

export const ETAPES = ['nouveau', 'contacte', 'rdv', 'proposition', 'gagne', 'perdu'];

export const toCents = (v) => Math.round(Number(String(v).replace(',', '.')) * 100) || 0;

/** CA encaissé HT : factures "payee" dont la date de paiement tombe dans le mois de la date de référence. */
export function caEncaisseMois(factures, refDate) {
  const mois = refDate.slice(0, 7); // "2026-11"
  const liste = factures.filter((f) => f.statut === 'payee' && (f.date_paiement || '').slice(0, 7) === mois);
  return { mois, cents: liste.reduce((s, f) => s + toCents(f.montant_ht), 0), factures: liste };
}

/** Impayés : factures "envoyee" ; en retard = échéance strictement antérieure à la date de référence. */
export function impayes(factures, refDate) {
  const toutes = factures.filter((f) => f.statut === 'envoyee');
  const retard = toutes.filter((f) => f.date_echeance && f.date_echeance < refDate);
  const aVenir = toutes.filter((f) => !(f.date_echeance && f.date_echeance < refDate));
  const sum = (l) => l.reduce((s, f) => s + toCents(f.montant_ht), 0);
  return {
    nombre: toutes.length, cents: sum(toutes),
    retardNombre: retard.length, retardCents: sum(retard),
    aVenirNombre: aVenir.length, aVenirCents: sum(aVenir),
    retard: retard.sort((a, b) => a.date_echeance.localeCompare(b.date_echeance)),
  };
}

/**
 * Top N clients par CA encaissé HT depuis le 1er janvier de l'année de référence
 * (paiements entre le 01/01 et la date de référence incluse).
 * Les ex æquo au rang N sont conservés (le classement peut donc dépasser N lignes).
 */
export function topClients(factures, clients, refDate, n = 5) {
  const debut = refDate.slice(0, 4) + '-01-01';
  const parClient = new Map();
  for (const f of factures) {
    if (f.statut !== 'payee' || !f.date_paiement) continue;
    if (f.date_paiement < debut || f.date_paiement > refDate) continue;
    parClient.set(f.client_id, (parClient.get(f.client_id) || 0) + toCents(f.montant_ht));
  }
  const nomDe = (id) => clients.find((c) => c.id === id)?.entreprise || id;
  const tri = [...parClient.entries()]
    .map(([id, cents]) => ({ id, entreprise: nomDe(id), cents }))
    .sort((a, b) => b.cents - a.cents || a.entreprise.localeCompare(b.entreprise, 'fr'));
  if (tri.length <= n) return tri.map((r, i) => ({ ...r, rang: i + 1, exaequo: false }));
  const seuil = tri[n - 1].cents;
  const garde = tri.filter((r, i) => i < n || r.cents === seuil);
  return garde.map((r) => {
    const rang = tri.findIndex((x) => x.cents === r.cents) + 1;
    const exaequo = garde.filter((x) => x.cents === r.cents).length > 1;
    return { ...r, rang, exaequo };
  });
}

export function tachesStats(taches, refDate) {
  const ouvertes = taches.filter((t) => t.statut !== 'fait');
  return {
    ouvertes: ouvertes.length,
    retard: ouvertes.filter((t) => t.echeance && t.echeance < refDate).length,
    aujourdhui: ouvertes.filter((t) => t.echeance === refDate).length,
  };
}

export function pipelineStats(leads) {
  const actifs = leads.filter((l) => !['gagne', 'perdu'].includes(l.etape));
  return { actifs: actifs.length, cents: actifs.reduce((s, l) => s + toCents(l.valeur_estimee_ht), 0) };
}
