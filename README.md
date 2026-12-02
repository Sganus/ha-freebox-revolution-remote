# Télécommande Freebox Player Révolution pour Home Assistant

<p align="center">
  <img src="https://img.shields.io/badge/Home%20Assistant-Lovelace-41BDF5?logo=home-assistant&logoColor=white" alt="Home Assistant">
  <img src="https://img.shields.io/badge/HACS-card--mod%20%7C%20button--card-orange?logo=home-assistant-community-store&logoColor=white" alt="HACS">
  <img src="https://img.shields.io/badge/Freebox-Player%20R%C3%A9volution-E51923" alt="Freebox Player Révolution">
  <img src="https://img.shields.io/github/license/Sganus/ha-freebox-revolution-remote" alt="Licence">
</p>

Une carte Lovelace reproduisant fidèlement l'ergonomie et l'apparence de la télécommande physique du **Freebox Player Révolution** (coque taupe, talon aluminium, croix directionnelle unifiée, touches **5**, **Power**, **VOL** et **PROG** en relief, et logo **free** intégré en vectoriel).

<p align="center">
<img width="320" alt="telecommande_freebox" src="https://github.com/user-attachments/assets/545ae61c-5aa4-4c83-8dad-b9b37d249561" />
</p>

## Sommaire
- [Fonctionnalités](#fonctionnalités)
- [1. Prérequis (HACS)](#1-prérequis-hacs)
- [2. Configuration Home Assistant](#2-configuration-home-assistant)
- [3. Ajout de la carte Lovelace](#3-ajout-de-la-carte-lovelace)
- [Dépannage](#dépannage)

## Fonctionnalités

- **100 % autonome :** aucun fichier image externe à copier dans `/config/www/`.
- **Sans modification du code de la carte :** l'adresse du Player (`hd1.freebox.fr` ou IP locale) et le code télécommande se renseignent directement via l'interface Home Assistant.
- **Répétition continue en appui long :** maintien sur **VOL + / -** ou **PROG + / -** avec blocage du défilement tactile (`touch-action: none`) sur mobile.

---

## 1. Prérequis (HACS)

Installez ces deux cartes depuis **HACS > Frontend** :
1. [`card-mod`](https://github.com/thomasloven/lovelace-card-mod)
2. [`button-card`](https://github.com/custom-cards/button-card)

**Depuis la version 2026.11 de Home Assistant, card-mod (thomasloven) et button-card (RomRider) peuvent être installés directement depuis le Marketplace de Home Assistant**

<p align="center">
<img width="1695" height="157" alt="image" src="https://github.com/user-attachments/assets/baf2df73-cd13-4358-801d-9c51f5704131" />
</p>

---

## 2. Configuration Home Assistant

### Option A : Via les packages (recommandé)
Copiez le fichier `packages/freebox_remote.yaml` dans votre dossier `/config/packages/` (si `packages: !include_dir_named packages` est actif dans votre `configuration.yaml`).

### Option B : Directement dans `configuration.yaml`
Ajoutez ce bloc dans votre `configuration.yaml` :

```yaml
input_text:
  freebox_player_host:
    name: Freebox Player (IP ou hd1.freebox.fr)
    initial: hd1.freebox.fr
    icon: mdi:television-box
  freebox_remote_code:
    name: Code télécommande Freebox
    mode: password
    icon: mdi:numeric

rest_command:
  freebox_player_key:
    url: "http://{{ states('input_text.freebox_player_host') }}/pub/remote_control?code={{ states('input_text.freebox_remote_code') }}&key={{ key }}{% if long is defined and long %}&long=true{% endif %}"
    method: get
```

Rechargez ensuite la configuration YAML (**Outils de développement > YAML**) puis rendez-vous dans **Paramètres > Appareils et services > Entrées** pour renseigner :
- **Freebox Player** : `hd1.freebox.fr` (ou l'adresse IP locale fixe de votre Player).
- **Code télécommande Freebox** : votre code à 8 chiffres (disponible sur la TV dans **Réglages > Système > Informations Freebox Player et Server**, ligne *Code télécommande réseau*).

---

## 3. Ajout de la carte Lovelace

1. Sur votre tableau de bord, cliquez sur **Modifier le tableau de bord > Ajouter une carte > Manuel**.
2. Copiez-collez l'intégralité du fichier [`lovelace/freebox_remote_card.yaml`](lovelace/freebox_remote_card.yaml) et enregistrez.

---

## Dépannage

| Symptôme | Cause probable | Solution |
| :--- | :--- | :--- |
| **Erreur `Custom element doesn't exist: mod-card` ou `button-card`** | Les cartes HACS ne sont pas installées ou le cache navigateur n'est pas vidé. | Vérifiez l'installation de `card-mod` et `button-card` dans **HACS > Frontend**, puis videz le cache du navigateur (`Ctrl + F5` ou via les paramètres de l'app Companion). |
| **La télécommande s'affiche mais aucun bouton ne réagit** | Le code télécommande ou l'adresse du Player n'est pas renseigné dans les entrées. | Allez dans **Paramètres > Appareils et services > Entrées** et vérifiez les valeurs de `Freebox Player` et `Code télécommande Freebox`. |
| **`hd1.freebox.fr` ne répond pas** | Résolution DNS locale bloquée ou plusieurs Players sur le réseau (`hd2.freebox.fr`). | Remplacez `hd1.freebox.fr` par l'**adresse IP locale fixe** du Freebox Player (ex. `192.168.1.42`). |
| **Le Player allumé ne répond plus après une veille prolongée** | L'option d'économie d'énergie coupe l'interface réseau du Player en veille profonde. | Sur la TV, allez dans **Réglages > Système > Gestion de l'énergie** et activez le **mode veille rapide** (ou désactivez l'extinction automatique). |
| **La page défile sur mobile lors d'un appui long sur VOL ou PROG** | Version ancienne de `button-card` ou cache mobile non actualisé. | Mettez à jour `button-card` via HACS et rechargez l'application Home Assistant. |

---

## Licence

MIT
