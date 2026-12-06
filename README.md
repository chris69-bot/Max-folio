# Max folio — édition améliorée

Projet autonome en HTML5, CSS3 et JavaScript Vanilla, sans framework ni installation de dépendances.

## Démarrage dans Visual Studio Code
1. Extraire le ZIP.
2. Ouvrir le dossier dans Visual Studio Code.
3. Installer l’extension **Live Server** puis cliquer avec le bouton droit sur `index.html` → **Open with Live Server**.

L’ouverture directe de `index.html` fonctionne pour l’interface, mais le téléchargement HTML nécessite un serveur local (Live Server, ou `python -m http.server 5500`).

## Fonctionnalités
- Comptes locaux, connexion et déconnexion ; conservation des anciens formats `mf_users`, `mf_pf`, `mf_idx`, `mf_session`.
- Profil, portrait optimisé, présentation, compétences, formation, expérience et coordonnées.
- Ajout, modification, suppression confirmée, recherche et filtrage de projets.
- Sauvegarde explicite du portfolio dans LocalStorage.
- Export du portfolio en HTML autonome et export des données en JSON.
- Thèmes clair / sombre sauvegardés, menu mobile, inclinaison CSS 3D, mouvement réduit.
- Validation des emails et liens ; échappement des contenus ; messages d’erreur.

## Limites importantes
Les comptes et portfolios sont **locaux à un navigateur**. Le mot de passe est haché avec SHA-256, mais ce n’est pas une authentification serveur sécurisée. Ne pas utiliser pour des données sensibles ni réutiliser un vrai mot de passe. Effacer les données du navigateur efface les profils locaux.

Le lien `?u=...` ne partage pas les données entre appareils. Pour partager réellement, télécharger le portfolio HTML et le publier sur un hébergement statique. L’export JSON sert de sauvegarde manuelle ; aucun import n’est proposé. Aucun serveur, service d’email, base de données ou service tiers privé n’est inclus.

Les liens mail et WhatsApp ouvrent les applications correspondantes ; le site n’envoie pas lui-même de message. La police Manrope nécessite Internet, avec une police système en secours. Le portrait est inclus dans l’archive.

## Structure
```
index.html
css/style.css
css/responsive.css
css/animations.css
js/functions.js
js/app.js
js/animations.js
assets/images/portrait.jpg
README.md
```

## Utilisation
Créer un compte local, ouvrir Mon portfolio, commencer un portfolio, compléter la présentation, ajouter les projets, puis cliquer sur Générer mon portfolio. Les modifications de projet sont conservées seulement après cet enregistrement global. Télécharger le HTML pour publier une page indépendante.
