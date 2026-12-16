# Télécommande Freebox Player Révolution pour Home Assistant

<p align="center">
<a href="https://github.com/Sganus/ha-freebox-revolution-remote/releases"><img src="https://img.shields.io/github/v/release/Sganus/ha-freebox-revolution-remote?color=41BDF5&label=Release" alt="Release"></a>

  <img src="https://img.shields.io/badge/Home%20Assistant-Integration%20%26%20Card-41BDF5?logo=home-assistant&logoColor=white" alt="Home Assistant">
  <img src="https://img.shields.io/badge/HACS-Default-41BDF5?logo=home-assistant-community-store&logoColor=white" alt="HACS">
  <img src="https://img.shields.io/badge/Freebox-Player%20R%C3%A9volution-E51923" alt="Freebox Player Révolution">
  <img src="https://img.shields.io/github/license/Sganus/ha-freebox-revolution-remote" alt="Licence">
</p>

Une intégration complète avec carte Lovelace native reproduisant fidèlement l'ergonomie et l'apparence de la télécommande physique du **Freebox Player Révolution** (coque taupe, talon aluminium, croix directionnelle unifiée, touches **5**, **Power**, **VOL** et **PROG** en relief, et logo **free** vectoriel).

<p align="center">
  <img width="320" height="958" alt="Aperçu de la télécommande" src="https://github.com/user-attachments/assets/e8652597-6e89-48b4-9eb7-f885b9ff655a" />
</p>

## Sommaire
- [Fonctionnalités](#fonctionnalités)
- [1. Installation via HACS](#1-installation-via-hacs)
- [2. Configuration de l'intégration](#2-configuration-de-lintégration)
- [3. Ajout et personnalisation de la carte](#3-ajout-et-personnalisation-de-la-carte)
- [Utilisation avancée (multi-Players & automatisations)](#utilisation-avancée-multi-players--automatisations)
- [Liste des touches disponibles](#liste-des-touches-disponibles)
- [Dépannage](#dépannage)

---

## Fonctionnalités

- **Zéro dépendance externe :** aucune carte supplémentaire (`card-mod`, `button-card`) à installer et aucun fichier à placer dans `/config/www/`.
- **Configuration 100 % graphique :** renseignez uniquement l'adresse IP du Player (`hd1.freebox.fr` ou IP locale) et votre code télécommande lors de l'ajout de l'intégration.
- **Éditeur visuel intégré :** activez ou désactivez le **retour haptique** (vibration) d'un clic et personnalisez l'IP ou le code télécommande directement depuis l'interface de la carte.
- **Enregistrement automatique :** la carte Lovelace est enregistrée automatiquement dans vos ressources Home Assistant dès le démarrage.
- **Répétition continue en appui long :** maintien sur **VOL + / -** ou **PROG + / -** avec blocage du défilement tactile sur smartphone.

---

## 1. Installation via HACS

[![Ouvrir votre instance Home Assistant et afficher le dépôt dans HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Sganus&repository=ha-freebox-revolution-remote&category=integration)

1. Cliquez sur le badge **Open HACS repository on My Home Assistant** ci-dessus, **ou** ouvrez **HACS** dans votre instance Home Assistant et recherchez **Télécommande Freebox Player Révolution**.
2. Cliquez sur **Télécharger** en bas à droite.
3. **Redémarrez Home Assistant** pour charger l'intégration et la ressource de la carte.

> *Note : Si l'intégration n'apparaît pas encore dans la recherche native de HACS (en attendant la validation du catalogue officiel), vous pouvez l'ajouter manuellement via **HACS > ⋮ > Dépôts personnalisés** avec l'URL `https://github.com/Sganus/ha-freebox-revolution-remote` et la catégorie **Intégration**.*

---

## 2. Configuration de l'intégration

1. Allez dans **Paramètres > Appareils et services > Ajouter une intégration**.
2. Recherchez **Télécommande Freebox Player Révolution**.
3. Renseignez les deux champs demandés :
   - **Adresse IP ou hôte du Player** : laissez `hd1.freebox.fr` ou saisissez l'adresse IP locale fixe de votre Player (ex. `192.168.1.42`).
   - **Code télécommande réseau** : votre code à 8 chiffres (visible sur votre TV dans **Réglages > Système > Informations Freebox Player et Server**, ligne *Code télécommande réseau*).
4. Validez : l'intégration est prête.

---

## 3. Ajout et personnalisation de la carte

1. Ouvrez votre tableau de bord et cliquez sur **Modifier le tableau de bord** (crayon en haut à droite).
2. Cliquez sur **+ Ajouter une carte** et sélectionnez **Télécommande Freebox Player Révolution**.
3. Dans l'**éditeur visuel** de la carte (pré-rempli avec les paramètres de votre intégration), vous pouvez régler :
   - **Retour haptique (vibration)** : active ou désactive la vibration sur smartphone à chaque appui (`true` par défaut).
   - **Adresse IP ou hôte du Player** : pré-rempli automatiquement depuis l'intégration (modifiable pour piloter un 2ᵉ Player).
   - **Code télécommande réseau** : pré-rempli automatiquement depuis l'intégration (modifiable pour un 2ᵉ Player).

Exemple de configuration YAML équivalente :

```yaml
type: custom:freebox-revolution-remote-card
haptic: true
host: 192.168.1.42
code: "12345678"
```

---

## Utilisation avancée (multi-Players & automatisations)

### Piloter plusieurs Freebox Players
Vous pouvez ajouter une seconde carte sur votre tableau de bord (par exemple pour une chambre) en modifiant simplement l'adresse `host` et le `code` dans l'éditeur visuel de cette deuxième carte, sans avoir besoin de reconfigurer une nouvelle instance de l'intégration :

```yaml
type: custom:freebox-revolution-remote-card
haptic: true
host: 192.168.1.43
code: "87654321"
```

### Appeler une touche depuis une automatisation ou un script
L'intégration expose l'action `freebox_revolution_remote.send_key` avec les paramètres suivants :
- `key` *(obligatoire)* : code de la touche (voir tableau ci-dessous).
- `long` *(optionnel, défaut `false`)* : passer à `true` pour simuler un appui maintenu.
- `host` *(optionnel)* : IP ou nom d'hôte du Player cible si vous en avez plusieurs.
- `code` *(optionnel)* : code télécommande réseau du Player cible si différent de l'intégration.

```yaml
action: freebox_revolution_remote.send_key
data:
  key: power
  long: false
```

---

## Liste des touches disponibles

### Alimentation et navigation
| Code `key` | Touche physique | Description |
| :--- | :--- | :--- |
| `power` | Power | Allumer / mettre en veille le Freebox Player |
| `home` | Free | Retour à l'écran d'accueil Freebox |
| `tv` | AV | Basculer la source TV / AV |
| `up` | ▲ | Flèche haut |
| `down` | ▼ | Flèche bas |
| `left` | ◀ | Flèche gauche |
| `right` | ▶ | Flèche droite |
| `ok` | OK | Valider |

### Touches de couleur
| Code `key` | Touche physique | Description |
| :--- | :--- | :--- |
| `red` | Rouge (Retour) | Retour / Annuler |
| `green` | Verte (Menu) | Menu contextuel (`M`) |
| `yellow` | Jaune (Info) | Informations sur le programme (`i`) |
| `blue` | Bleue (Recherche) | Recherche |

### Pavé numérique
| Code `key` | Touche physique |
| :--- | :--- |
| `0` à `9` | Chiffres `0`, `1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9` |

### Volume, chaînes et lecture multimédia
| Code `key` | Touche physique | Description |
| :--- | :--- | :--- |
| `vol_inc` | VOL + | Augmenter le volume |
| `vol_dec` | VOL - | Diminuer le volume |
| `mute` | Muet | Couper / rétablir le son |
| `prgm_inc` | PROG + | Chaîne suivante |
| `prgm_dec` | PROG - | Chaîne précédente |
| `play` | Lecture / Pause | Lire ou mettre en pause |
| `rec` | Rec | Lancer un enregistrement |
| `bwd` | ◀◀ | Retour rapide |
| `fwd` | ▶▶ | Avance rapide |
| `prev` | ⏮ | Piste / chapitre précédent |
| `next` | ⏭ | Piste / chapitre suivant |

---

## Dépannage

| Symptôme | Cause probable | Solution |
| :--- | :--- | :--- |
| **La carte n'apparaît pas dans la liste « Ajouter une carte »** | Home Assistant n'a pas été redémarré après le téléchargement HACS ou le cache navigateur est ancien. | Redémarrez Home Assistant, puis videz le cache de votre navigateur (`Ctrl + Shift + R` ou via les paramètres de l'app Companion). |
| **La télécommande s'affiche mais aucun bouton ne réagit** | Le code télécommande ou l'adresse du Player saisi est incorrect. | Vérifiez l'adresse IP et le code à 8 chiffres dans l'éditeur de la carte ou dans **Paramètres > Appareils et services > Télécommande Freebox Player Révolution**. |
| **`hd1.freebox.fr` ne répond pas** | Résolution DNS locale bloquée ou plusieurs Players sur le réseau (`hd2.freebox.fr`). | Utilisez directement l'**adresse IP locale fixe** du Freebox Player (ex. `192.168.1.42`). |
| **Le Player en veille ne répond plus** | L'économie d'énergie coupe la carte réseau du Player en veille profonde. | Sur la TV, allez dans **Réglages > Système > Gestion de l'énergie** et activez la **veille rapide** (ou désactivez l'extinction automatique). |

---

## Licence

MIT
