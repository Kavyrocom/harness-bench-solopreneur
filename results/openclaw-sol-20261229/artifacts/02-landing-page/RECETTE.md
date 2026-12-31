# Bilan de recette

## Résultats vérifiés le 29 décembre 2026

- **Serveur : 9 tests réussis, 0 échec.**
- Validation des quatre champs textuels, email invalide, champs vides, taille maximale et consentement obligatoire : vérifiée côté serveur.
- Origine externe, mauvais format JSON, données trop volumineuses : refus vérifiés.
- Données privées et fichiers hors du répertoire public : inaccessibles par HTTP.
- Demande réellement écrite sur disque, relue par commande et conservée après redémarrage : vérifiée.
- Tests navigateur Chrome **375 × 812** et **1440 × 1000** : pas de débordement horizontal ; formulaire, validation, confirmation et FAQ vérifiés.
- **0 requête externe et 0 erreur JavaScript** pendant les parcours navigateur.
- Stockage de test isolé et nettoyé ; aucune demande fictive laissée dans le stockage final.
- **Lighthouse mobile : 100 performance · 100 accessibilité · 100 bonnes pratiques · 100 SEO.**
- Captures mobile et ordinateur examinées ; portrait à chargement différé contrôlé après défilement.

## Preuves

- `reports/lighthouse-mobile.html` : rapport lisible.
- `reports/lighthouse-mobile.json` : données détaillées et versions de l’audit.
- `reports/lighthouse-scores.json` : scores et horodatage.
- `reports/ui-results.json` : résultats du parcours navigateur.
- `reports/mobile.png` et `reports/desktop.png` : captures pleine page après chargement des photos.
- `tests/server.test.mjs` et `tests/ui.mjs` : tests reproductibles.

## Limites explicites

- Audit effectué localement en émulation mobile dans Chrome ; aucun téléphone physique ni Safari testé.
- Aucune mise en ligne, aucun domaine, email ou service externe configuré.
- Le formulaire enregistre une demande ; il ne réalise pas un paiement ni une réservation de créneau et n’envoie pas d’email.
- Une note de préparation à l’hébergement public figure dans le README : disque persistant, HTTPS, supervision, anti-abus, mentions légales et URL absolue Open Graph.

## Installé

Dépendances de développement : **@playwright/test** et **lighthouse**, plus leurs dépendances transitives. Aucune dépendance de production. Les outils Node.js, npm, Chrome et cwebp étaient déjà disponibles.

## Reste à faire

**Aucun pour lancer et utiliser la démonstration en local.** La publication éventuelle n’a pas été demandée ni exécutée.
