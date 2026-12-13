# Télécommande Freebox Player Révolution pour Home Assistant

<p align="center">
  <img src="https://img.shields.io/badge/Home%20Assistant-Integration%20%26%20Card-41BDF5?logo=home-assistant&logoColor=white" alt="Home Assistant">
  <img src="https://img.shields.io/badge/HACS-Custom%20Repository-orange?logo=home-assistant-community-store&logoColor=white" alt="HACS">
  <img src="https://img.shields.io/badge/Freebox-Player%20R%C3%A9volution-E51923" alt="Freebox Player Révolution">
  <img src="https://img.shields.io/github/license/Sganus/ha-freebox-revolution-remote" alt="Licence">
</p>

Une intégration complète avec carte Lovelace native reproduisant fidèlement l'ergonomie et l'apparence de la télécommande physique du **Freebox Player Révolution** (coque taupe, talon aluminium, croix directionnelle unifiée, touches **5**, **Power**, **VOL** et **PROG** en relief, et logo **free** vectoriel).

<p align="center">
  <img width="320" height="958" alt="image" src="https://github.com/user-attachments/assets/e8652597-6e89-48b4-9eb7-f885b9ff655a" />

</p>

## Sommaire
- [Fonctionnalités](#fonctionnalités)
- [1. Installation via HACS](#1-installation-via-hacs)
- [2. Configuration de l'intégration](#2-configuration-de-lintégration)
- [3. Ajout de la carte sur le tableau de bord](#3-ajout-de-la-carte-sur-le-tableau-de-bord)
- [Utilisation avancée (multi-Players & automatisations)](#utilisation-avancée-multi-players--automatisations)
- [Dépannage](#dépannage)

---

## Fonctionnalités

- **Zéro dépendance externe :** aucune carte supplémentaire (`card-mod`, `button-card`) à installer et aucun fichier à placer dans `/config/www/`.
- **Configuration 100 % graphique :** renseignez uniquement l'adresse IP du Player (`hd1.freebox.fr` ou IP locale) et votre code télécommande lors de l'ajout de l'intégration.
- **Enregistrement automatique :** la carte Lovelace est enregistrée automatiquement dans vos ressources Home Assistant dès le démarrage.
- **Répétition continue en appui long :** maintien sur **VOL + / -** ou **PROG + / -** avec blocage du défilement tactile sur smartphone.

---

## 1. Installation via HACS

1. Ouvrez **HACS** dans Home Assistant, puis allez dans **Intégrations**.
2. Cliquez sur le menu **⋮** en haut à droite > **Dépôts personnalisés**.
3. Collez l'URL de ce dépôt GitHub (`https://github.com/Sganus/ha-freebox-revolution-remote/`), sélectionnez la catégorie **Intégration**, puis cliquez sur **Ajouter**.
4. Recherchez **Télécommande Freebox Player Révolution** dans HACS et cliquez sur **Télécharger**.
5. **Redémarrez Home Assistant** pour charger l'intégration et la ressource de la carte.

---

## 2. Configuration de l'intégration

1. Allez dans **Paramètres > Appareils et services > Ajouter une intégration**.
2. Recherchez **Télécommande Freebox Player Révolution**.
3. Renseignez les deux champs demandés :
   - **Adresse IP ou hôte du Player** : laissez `hd1.freebox.fr` ou saisissez l'adresse IP locale fixe de votre Player (ex. `192.168.1.42`).
   - **Code télécommande réseau** : votre code à 8 chiffres (visible sur votre TV dans **Réglages > Système > Informations Freebox Player et Server**, ligne *Code télécommande réseau*).
4. Validez : l'intégration est prête.

---

## 3. Ajout de la carte sur le tableau de bord

1. Ouvrez votre tableau de bord et cliquez sur **Modifier le tableau de bord** (crayon en haut à droite).
2. Cliquez sur **+ Ajouter une carte**.
3. Sélectionnez directement **Télécommande Freebox Player Révolution** dans la liste des cartes (ou collez le code YAML ci-dessous en mode manuel) :

```yaml
type: custom:freebox-revolution-remote-card
```

---

## Utilisation avancée (multi-Players & automatisations)

### Piloter plusieurs Freebox Players
Si vous possédez plusieurs Players (par exemple Salon et Chambre), ajoutez l'intégration une seconde fois avec l'IP du deuxième Player, puis précisez le paramètre `host` dans la configuration de chaque carte :

```yaml
type: custom:freebox-revolution-remote-card
host: 192.168.1.43
```

### Appeler une touche depuis une automatisation ou un script
L'intégration expose le service `freebox_revolution_remote.send_key` :

```yaml
action: freebox_revolution_remote.send_key
data:
  key: power
```

---

## Dépannage

| Symptôme | Cause probable | Solution |
| :--- | :--- | :--- |
| **La carte n'apparaît pas dans la liste « Ajouter une carte »** | Home Assistant n'a pas été redémarré après le téléchargement HACS ou le cache navigateur est ancien. | Redémarrez Home Assistant, puis videz le cache de votre navigateur (`Ctrl + F5` ou via les paramètres de l'app Companion). |
| **La télécommande s'affiche mais aucun bouton ne réagit** | Le code télécommande ou l'adresse du Player saisi est incorrect. | Supprimez l'entrée dans **Paramètres > Appareils et services > Télécommande Freebox Player Révolution** et ajoutez-la à nouveau avec le bon code à 8 chiffres. |
| **`hd1.freebox.fr` ne répond pas** | Résolution DNS locale bloquée ou plusieurs Players sur le réseau (`hd2.freebox.fr`). | Utilisez directement l'**adresse IP locale fixe** du Freebox Player (ex. `192.168.1.42`). |
| **Le Player en veille ne répond plus** | L'économie d'énergie coupe la carte réseau du Player en veille profonde. | Sur la TV, allez dans **Réglages > Système > Gestion de l'énergie** et activez la **veille rapide** (ou désactivez l'extinction automatique). |

---

## Licence

MIT
