# Installer « Maison Pioupiou » sur vos téléphones

L'app est en deux morceaux, tous les deux gratuits et à ton nom :
- **la page** est hébergée sur **GitHub Pages** : c'est ce que vous ouvrez, sans le bandeau de Google ;
- **vos données** restent dans **ton Google Sheet**, grâce à un petit script Google qui fait le lien.

Rien ne dépend de Claude : l'app continue de marcher sans abonnement.

Il te faut ton compte Google et ton compte GitHub. Ta/ton partenaire n'a besoin de rien d'autre que le lien d'installation.
Compte environ 20 minutes, une seule fois, sur un ordinateur.

> **Tu avais déjà installé l'app ?** Garde ton Google Sheet et passe directement à l'étape 2 : tes données ne bougent pas.

Tous les fichiers sont dans ce dépôt : [script/Code.gs](script/Code.gs) pour Google, et les **7 fichiers de l'app**, à la racine, pour GitHub Pages.

---

## 1. Créer le Google Sheet (nouvelle installation seulement)

1. Va sur [sheets.google.com](https://sheets.google.com) et crée une **feuille vierge**.
2. Renomme-la **Maison Pioupiou** (en haut à gauche).
3. Facultatif : partage-la avec ta/ton partenaire pour que vous puissiez tous les deux regarder les chiffres bruts. L'app, elle, n'en a pas besoin.

## 2. Installer le script Google

1. Dans le Google Sheet : menu **Extensions → Apps Script**.
2. En haut à gauche, clique sur le nom du projet (« Projet sans titre » au départ) et renomme-le **Maison Pioupiou**.
3. Dans le fichier `Code.gs`, efface tout et colle le contenu de [script/Code.gs](script/Code.gs) : sur GitHub, le bouton **Copy raw file** au-dessus du code copie tout. Clique sur l'icône **Enregistrer** (disquette).
4. Si la liste des fichiers contient encore **Index** (ancienne version), supprime-le : ⋮ à côté du nom → **Supprimer**. La page n'est plus servie par Google.
5. En haut à droite : **Déployer → Nouveau déploiement**, puis roue dentée → **Application Web**.
   - Description : `Maison Pioupiou`
   - **Exécuter en tant que : Moi**
   - **Qui a accès : Tout le monde**
6. Clique sur **Déployer**. Si Google demande une autorisation : **Autoriser l'accès** → ton compte → **Paramètres avancés** → **Accéder à Maison Pioupiou (non sécurisé)** → **Autoriser**. C'est normal, c'est ton propre script.
7. Copie l'**URL de l'application Web** (elle finit par `/exec`). Elle sert à l'étape 4.

> **Pourquoi « Tout le monde » ?** Pour que la page hébergée sur GitHub puisse parler au script sans connexion Google. Vos données restent protégées : le script refuse toute demande qui n'a pas la clé secrète contenue dans votre lien d'installation. Quelqu'un qui ouvrirait l'adresse `/exec` sans ce lien ne verrait qu'une phrase d'explication.

## 3. Mettre la page sur GitHub Pages

1. Connecte-toi sur [github.com](https://github.com).
2. En haut à droite : **+** → **New repository**.
3. *Repository name* : `maison-pioupiou`. Laisse **Public** (obligatoire pour GitHub Pages gratuit : le dépôt ne contient que l'app, ni données ni lien). Ne coche rien d'autre, puis **Create repository**.
4. Sur la page du dépôt vide, clique sur le lien **uploading an existing file**.
5. Glisse les **7 fichiers de l'app** (les fichiers, pas un dossier) : `index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`. Puis **Commit changes**. Pour les récupérer depuis ce dépôt : bouton vert **Code → Download ZIP**.
6. Onglet **Settings** → **Pages** (menu de gauche). Sous *Build and deployment* : Source **Deploy from a branch**, Branch **main** et **/ (root)**, puis **Save**.
7. Attends une à deux minutes et recharge : GitHub affiche *Your site is live at* `https://ton-pseudo.github.io/maison-pioupiou/`.

## 4. Relier la page à ton Google Sheet (une seule fois)

1. Sur l'ordinateur, ouvre `https://ton-pseudo.github.io/maison-pioupiou/`.
2. Colle l'adresse `/exec` de l'étape 2, puis **Continuer**.
3. L'app affiche **« C'est prêt ! »** et votre **lien d'installation**. Touche **Copier le lien** et envoie-le sur ton téléphone et sur celui de ta/ton partenaire (mail, message…).
4. **Ouvrir l'app ici** te montre tes comptes : si tu avais déjà des données, elles sont là.

> Le lien d'installation contient la clé du foyer : il donne accès à vos comptes. Ne l'envoie qu'à vous deux. Tu le retrouves à tout moment dans **Réglages → Installer sur un autre téléphone**.

## 5. Sur chaque téléphone

1. Ouvre le lien d'installation : l'app s'ouvre directement sur vos comptes.
2. Ajoute-la à l'écran d'accueil, elle aura sa propre icône et s'ouvrira en plein écran :
   - **iPhone (Safari)** : bouton Partager → **Sur l'écran d'accueil**.
   - **Android (Chrome)** : menu ⋮ → **Installer l'application** (ou **Ajouter à l'écran d'accueil**).
3. Si tu avais un ancien raccourci (l'adresse Google avec le bandeau, ou l'icône « Budget »), supprime-le.

**Pour finir, si tu avais déjà installé l'app :** une fois que tout marche sur vos deux téléphones, retourne dans Apps Script → **Déployer → Gérer les déploiements**, sélectionne l'**ancien** déploiement et clique sur **Archiver**. L'ancienne adresse cesse de fonctionner.

---

## Utilisation au quotidien

En haut, trois pages : **ton compte**, **celui de ta/ton partenaire**, et le **compte joint** (en bleu).

- Une dépense payée avec le **compte joint** (loyer, courses, sorties à deux…) se note sur la page **Joint**.
- Une dépense payée avec **ton propre argent** se note sur **ta** page.
- Dans le panneau d'ajout, la ligne **Compte utilisé** permet de choisir le compte sans changer de page.
- Le versement mensuel au joint est compté automatiquement : en sortie sur chaque page perso, en entrée sur la page Joint.
- L'argent mis de côté se note dans la catégorie **Épargne**. Son budget est un objectif à atteindre, pas un plafond.

Les onglets du bas :

- **Mois** : le reste du mois (« Reste à vivre » sur vos pages perso, « Reste sur le joint » sur la page Joint), les budgets par catégorie et les opérations. Le bouton **+** sert à noter une dépense, un revenu ou un remboursement.
- **Fixes** : salaire, loyer, abonnements, versement au joint… Notés une fois, comptés automatiquement chaque mois. Pour une facture ou un revenu qui tombe une fois par an (assurance, impôts, prime…), choisis **Une fois par an** : le montant est compté en entier ce mois-là, puis chaque année le même mois. Le « mois type » en haut montre ce qui reste une fois les charges fixes payées, en mettant de côté un douzième des charges annuelles.
- **Dettes** : argent à rendre ou à récupérer, avec la progression des remboursements.
- **Réglages** : prénoms, versements au joint, budgets, catégories, l'historique, le lien pour installer un autre téléphone, et un bouton pour ouvrir le Google Sheet.
- **Historique** (dans Réglages) : le résumé de chaque mois depuis la première opération notée, pour tout le foyer ou pour un seul compte. Touche un mois pour l'ouvrir. **Exporter en PDF** crée un document avec ces résumés et les dépenses par catégorie de chaque mois.
- Les ‹ › autour du mois permettent de naviguer ; toucher le nom du mois ramène au mois en cours.

Sans réseau, l'app s'ouvre quand même et propose de réessayer : les données, elles, ont besoin d'internet.

## Mettre à jour l'app (quand on l'améliore ensemble)

- **La page** (les 7 fichiers de l'app) : dans ton dépôt `maison-pioupiou` sur GitHub → **Add file → Upload files** → glisse les nouveaux fichiers (ils remplacent les anciens) → **Commit changes**. C'est en ligne une à deux minutes plus tard ; sur le téléphone, ferme l'app et rouvre-la.
- **Le script** ([script/Code.gs](script/Code.gs)) : colle la nouvelle version dans Apps Script, enregistre, puis **Déployer → Gérer les déploiements** → crayon ✏️ → Version : **Nouvelle version** → **Déployer**. L'adresse `/exec` et vos liens ne changent pas. Quand une nouveauté a besoin du nouveau script, **Réglages** l'indique avec la carte « Script Google à mettre à jour ».

## Si un téléphone est perdu (ou si le lien a circulé)

1. Dans Apps Script : ⚙️ **Paramètres du projet** → **Propriétés du script** → **Modifier les propriétés du script** → supprime `CLE_FOYER` → **Enregistrer**. Tous les liens d'installation cessent de marcher.
2. Sur l'ordinateur, ouvre ta page GitHub et colle l'adresse `/exec` : l'app crée un nouveau lien.
3. Envoie ce nouveau lien aux téléphones. Sur iPhone, supprime l'icône de l'écran d'accueil et ajoute-la de nouveau depuis le nouveau lien.

Lien simplement égaré ? Il est dans **Réglages → Installer sur un autre téléphone**, sur n'importe quel appareil déjà installé.

## Si quelque chose coince

- **« Impossible de joindre cette adresse » ou « … votre app Google »** : vérifie la connexion internet, que l'adresse finit bien par `/exec`, et que le déploiement est réglé sur *Exécuter en tant que : Moi* et *Qui a accès : Tout le monde*.
- **« L'app Google a répondu de façon inattendue »** : le nouveau `Code.gs` n'est pas encore déployé. Refais *Gérer les déploiements → Nouvelle version*.
- **« Script Google à mettre à jour » dans Réglages, ou « Une fois par an » grisé** : la page est plus récente que le script. Suis les trois étapes de la carte, puis ferme l'app et rouvre-la.
- **« Cette app Google a déjà son lien d'installation »** : le lien existe déjà. Copie-le depuis Réglages sur un appareil installé, ou suis « Si un téléphone est perdu ».
- **« Ce lien d'installation n'est plus valable »** : la clé a été changée. Demande le nouveau lien (Réglages sur un appareil installé).
- **La page GitHub affiche une erreur 404** : attends deux minutes, vérifie *Settings → Pages*, et vérifie que `index.html` est à la racine du dépôt, pas dans un sous-dossier.
- **Envie de voir l'app sans toucher à vos données ?** Sur l'écran d'accueil, **Voir une démo avec des exemples**.
