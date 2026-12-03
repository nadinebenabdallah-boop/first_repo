# PetConnect

PetConnect est un petit site responsive de démonstration autour de l'adoption responsable. Les profils, coordonnées et demandes sont fictifs. Le site ne possède pas de serveur et ne transmet aucune donnée.

## Lancer le projet

1. Téléchargez ou décompressez le dossier du projet.
2. Ouvrez `index.html` dans un navigateur récent.
3. Pour le meilleur fonctionnement du stockage local, ouvrez le dossier avec l'extension **Live Server** de VS Code, puis cliquez sur **Go Live**.

Aucune installation ni connexion Internet n'est nécessaire pour le fonctionnement JavaScript. Les polices personnalisées peuvent nécessiter une connexion ; des polices système sont prévues en secours.

## Pages

- `index.html` : accueil, animaux à la une et étapes d'adoption.
- `animaux.html` : catalogue de 12 profils avec recherche, filtres combinés, tri par âge et favoris.
- `animal.html` : profil sélectionné via son identifiant dans l'URL.
- `adoption.html` : formulaire validé côté navigateur, récapitulatif, référence et enregistrement local.
- `favoris.html` : favoris, FAQ et formulaire de contact simulé.
- `style.css` : charte graphique responsive, commune à toutes les pages.
- `animals.js` : données fictives des animaux.
- `app.js` : affichage dynamique, filtres, formulaires et LocalStorage.
- `images/petconnet.png` : logo affiché dans la barre de navigation.
- `images/` : photos locales affichées dans les cartes et les profils. Certaines images sont réutilisées pour plusieurs profils fictifs.

## Stockage local

Les favoris, demandes et messages sont enregistrés dans le stockage local du navigateur sous les clés `petconnect-favorites`, `petconnect-requests` et `petconnect-contact-messages`. Les données restent sur l'appareil utilisé. Pour recommencer la démonstration, ouvrez les outils de développement du navigateur, puis effacez le stockage local du site.

## Démonstration conseillée

1. Ouvrir le catalogue et filtrer, par exemple, les chats disponibles.
2. Ajouter un profil aux favoris et retrouver ce profil dans la page **Favoris**.
3. Ouvrir un profil disponible, démarrer une demande, remplir le formulaire et confirmer le récapitulatif.
4. Tester le formulaire de contact et la FAQ.

Les demandes et messages sont uniquement simulés : aucun email n'est envoyé et aucune adoption réelle n'est organisée.
