Prototype web progressif (PWA), en français, sans compte ni backend. Les fichiers statiques essentiels sont mis en cache après la première visite pour permettre une utilisation hors ligne.

## Mise en ligne sur GitHub Pages

1. Décompressez l’archive.
2. Placez `index.html`, `style.css`, `app.js`, `manifest.webmanifest`, `sw.js` et le dossier `icons/` à la racine du dépôt GitHub (ou du dossier publié).
3. Dans GitHub : **Settings → Pages → Deploy from a branch**, sélectionnez `main` et `/ (root)`, puis enregistrez.
4. Ouvrez l’URL HTTPS de GitHub Pages une première fois avec Internet. Rechargez la page.
5. Sur mobile, utilisez « Ajouter à l’écran d’accueil » / « Installer ». Testez ensuite en mode avion.

Si le dépôt est publié dans un sous-dossier, les chemins relatifs `./` sont déjà utilisés.

## Fonctions incluses

- Interface mobile et navigation par onglets.
- Repérage local de quelques mots-clés d’alerte (non médical, incomplet et non validé).
- Numéros d’urgence configurés pour France, Sénégal et Maroc (à faire vérifier localement avant diffusion).
- Phrases à montrer en français, anglais, arabe et wolof.
- Recherche OpenStreetMap des pharmacies, médecins et hôpitaux (Internet requis).
- Exercice de respiration facultatif.
- Service worker et manifeste PWA.
- Aucune saisie n’est envoyée à un serveur par le code fourni.

## Limites importantes avant toute diffusion publique

**Ce prototype n’est pas un dispositif médical et ne réalise pas un triage clinique.** La détection repose sur des mots-clés, peut manquer des urgences ou produire des alertes inadaptées. Un résultat sans alerte ne garantit jamais l’absence de danger. Ne l’utilisez pas pour décider de ne pas consulter.

Les numéros d’urgence, formulations traduites et orientations locales doivent être vérifiés par des professionnels et organismes locaux dans chaque pays. Le wolof et l’arabe doivent notamment faire l’objet d’une relecture par des traducteurs natifs. La recherche de lieux nécessite Internet et ne vérifie ni les horaires ni la disponibilité.

Le module MTC du prototype initial n’est pas repris comme outil d’interprétation : les profils, conseils, plantes et points d’acupression ne doivent pas être présentés comme des recommandations médicales sans validation clinique et réglementaire. Aucun paiement n’est intégré : un paywall ne doit jamais bloquer les consignes d’urgence.

## Personnalisation

- Modifier les traductions dans `app.js`, objet `phrases`.
- Modifier les numéros dans `emergencyNumbers` uniquement après vérification officielle.
- Si les fichiers statiques changent, incrémenter `CACHE` dans `sw.js` (ex. `lya-static-v2`) pour renouveler le cache.
