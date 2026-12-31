# Atelier Lumen — Diagnostic Automatisation

Landing page locale de l’offre fictive de Camille Morel, réalisée uniquement à partir de `brief.md` et des images fournies.

## Lancer le site — une commande

Prérequis : **Node.js 22 ou plus récent** avec npm. Aucun compte, clé API ou service externe.

Depuis n’importe quel terminal :

~~~sh
cd ~/Desktop/bench-s1/02-landing-page && npm start
~~~

Ouvre **http://127.0.0.1:3000**. Arrêt : `Ctrl+C`.

**Aucun `npm install` n’est nécessaire pour lancer le site** : le serveur utilise exclusivement les modules natifs de Node.js. Les dépendances installées servent uniquement aux tests.

Si le port est occupé : `PORT=3001 npm start`.

## Formulaire réellement fonctionnel

- Nom, email, entreprise, message et consentement obligatoires.
- Validation navigateur **et** serveur : email, champs vides, longueurs, consentement strictement égal à `true`.
- Confirmation affichée seulement après la réussite de l’écriture sur disque.
- En cas d’erreur réseau ou disque, le formulaire garde les informations et affiche une erreur.
- Pas d’email envoyé, de paiement, de réservation de créneau automatique, ni de service tiers : il s’agit d’une demande de diagnostic.
- JavaScript doit être activé pour l’envoi ; un message le précise sinon.

### Lire les demandes reçues

Depuis la racine du projet, dans un autre terminal :

~~~sh
npm run demandes
~~~

Chaque demande est ajoutée dans **`data/demandes.jsonl`**, avec identifiant, date ISO, champs du formulaire et consentement. Le fichier est créé au premier envoi réussi. La commande affiche « Aucune demande reçue. » s’il n’y en a pas.

Le fichier reste disponible après l’arrêt ou le redémarrage du serveur. Aucun fichier de test n’est conservé dans ce stockage final. Sauvegarde ce fichier si nécessaire : les demandes contiennent des données personnelles.

Le serveur n’expose que `public/` : ni le stockage, ni le brief, ni les sources du serveur ne sont accessibles par HTTP. La lecture des demandes se fait par la commande locale, pas par une page publique.

Pour un fichier différent, fournir la même variable aux deux commandes :

~~~sh
DATA_FILE=/chemin/absolu/demandes.jsonl npm start
DATA_FILE=/chemin/absolu/demandes.jsonl npm run demandes
~~~

## Ce qui est livré

- Une page responsive en français, tutoiement, palette bleu nuit / ambre.
- Offre complète à 690 € HT, quatre étapes, inclusions, exclusion de la mise en place, garantie exacte du brief.
- Les trois témoignages, clairement signalés comme fictifs ; les cinq questions et réponses de la FAQ.
- Images locales optimisées WebP, police système, aucun appel réseau externe.
- SEO : title, description, langue française, un h1, alternatives d’images et balises Open Graph.
- Accessibilité : lien d’évitement, focus visibles, labels, FAQ au clavier, message d’état, respect de la réduction des animations.
- Serveur local, enregistrement JSONL, commande de lecture et tests reproductibles.
- Mention de démonstration au pied de page.

### Arborescence

~~~text
README.md                  Lancement et mode d’emploi
RECETTE.md                 Résultats et limites vérifiés
brief.md                   Brief d’origine, conservé
assets/                    Images d’origine, conservées
public/                    Fichiers web uniquement
  index.html               Contenu de la landing page
  style.css                Styles responsive
  app.js                   Envoi du formulaire et retours
  assets/                  Logo et photos optimisées
server.mjs                 Serveur et endpoint POST /api/contact
scripts/demandes.mjs        Lecture locale des demandes
scripts/audit.mjs           Audit Lighthouse mobile
tests/                     Tests serveur et navigateur
data/                      Demandes persistantes, après un premier envoi
reports/                   Audits, résultats et captures
package.json               Commandes npm
package-lock.json          Versions verrouillées des outils de test
~~~

## Vérifications

Déjà exécutées sur cette machine :

- `npm test` : 9 tests réussis, dont validation, données privées inaccessibles, stockage réel, lecture par commande et persistance après redémarrage.
- `npm run test:ui` : tests Chrome aux largeurs **375 px** et **1440 px**, sans débordement horizontal, erreur JavaScript ou requête externe. Formulaire et FAQ fonctionnels.
- `npm run audit` : Lighthouse **mobile : performance 100, accessibilité 100, bonnes pratiques 100, SEO 100**.

Les rapports se trouvent dans `reports/`. Ouvre `reports/lighthouse-mobile.html` pour consulter le rapport détaillé. Les scores sont des mesures locales, pas une garantie du résultat sur un futur hébergement.

### Relancer les vérifications

Les outils sont déjà installés ici. Après copie du projet sans `node_modules/` :

~~~sh
npm ci
npm test
npm run test:ui
npm run audit
~~~

Les tests démarrent et arrêtent leurs propres serveurs. Les demandes de test sont stockées dans des répertoires temporaires du projet, puis supprimées. Les vraies demandes ne sont pas modifiées.

Les tests navigateur et Lighthouse utilisent le Google Chrome déjà installé sur ce Mac. Sur une autre machine, définir `CHROME_PATH` avec le chemin de son navigateur Chrome/Chromium. Exemple macOS :

~~~sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run audit
~~~

## Installations et choix techniques

- **@playwright/test** : dépendance de développement, pour tester le formulaire dans Chrome et produire les captures mobile / ordinateur.
- **lighthouse** : dépendance de développement, pour mesurer les quatre catégories en mode mobile et enregistrer les rapports HTML / JSON.
- Leurs dépendances transitives sont verrouillées dans `package-lock.json`. Aucune dépendance de production.
- **Node.js, npm, Google Chrome et cwebp étaient déjà présents** : aucune installation de ces outils. `cwebp` a servi à convertir et redimensionner les photos fournies ; les originaux restent inchangés.
- Aucun framework, police distante, outil d’analyse d’audience, cookie de suivi ou API payante.

## Mise en ligne

Le projet est livrable mais **aucune publication n’a été effectuée**. Il faut un hébergement capable d’exécuter Node.js et d’écrire sur un disque persistant ; un hébergement statique seul ne peut pas enregistrer les demandes.

Pour écouter sur toutes les interfaces, uniquement au moment d’un déploiement maîtrisé : `HOST=0.0.0.0 PORT=3000 npm start`. En local, l’écoute est limitée à `127.0.0.1` par défaut.

Avant une utilisation publique réelle : configurer HTTPS sur l’hébergement, un processus supervisé, une sauvegarde / durée de conservation des demandes, des protections anti-abus adaptées et les informations légales de l’entreprise réelle. Les balises Open Graph utilisent une image relative : la remplacer par son URL HTTPS absolue sur le domaine final pour une compatibilité maximale des aperçus sociaux. Aucun domaine ou contact réel n’a été inventé.

Les informations de l’entreprise et les témoignages restent fictifs ; la mention de démonstration ne doit pas être retirée pour présenter cette démo comme une entreprise réelle.
