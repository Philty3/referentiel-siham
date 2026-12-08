# Version autonome JSON du Référentiel SIHAM

## Résultat attendu

- Transformer le site actuel pour qu’il n’appelle plus aucune base SQL.
- Fournir une archive ZIP contenant un fichier HTML autonome, ouvrable hors ligne par double-clic, les données JSON d’origine et un guide d’utilisation.
- Conserver les écrans, la recherche globale, les favoris, les modifications, les ajouts, les suppressions, l’organigramme, les imports Excel et les exports Excel existants.

## Données et sauvegarde

- Exporter une fois les données actuellement utilisées : contractuels, actes, positions, corps, grades, congés, emplois, modalités, diplômes, UO et favoris.
- Intégrer ces données JSON à la version autonome.
- Enregistrer les changements dans le stockage local du navigateur avec IndexedDB, afin de conserver les modifications après fermeture sans limite de taille trop faible.
- Ajouter dans l’administration une sauvegarde complète au format JSON et une restauration depuis un fichier JSON.

Les données modifiées seront propres à chaque navigateur. Pour transférer les données vers un autre poste, il faudra exporter puis importer le fichier JSON ; la synchronisation automatique entre appareils ne sera plus assurée par une base commune.

## Adaptation technique

- Créer une couche de données locale compatible avec les appels actuels : lecture, tri, pagination, filtres, insertion, mise à jour, suppression et favoris.
- Remplacer toutes les dépendances à la base distante dans les pages, l’organigramme et les outils d’import/export.
- Conserver les fichiers Excel existants pour les imports déjà proposés.
- Utiliser une navigation compatible avec l’ouverture directe du fichier HTML.
- Produire un fichier HTML unique avec les scripts, styles, images, vidéo et JSON intégrés, sans connexion réseau nécessaire.

## Vérifications

- Vérifier la compilation et l’absence d’appels à l’ancienne base.
- Tester la recherche, un ajout, une modification, une suppression et un favori avec rechargement.
- Tester l’organigramme, les filtres UO, les exports Excel et l’import Excel.
- Tester la sauvegarde puis la restauration JSON.
- Ouvrir le fichier HTML téléchargé hors ligne et vérifier qu’il reste entièrement fonctionnel.
