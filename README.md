# ha-freebox-revolution-remote
Télécommande freebox player Revolution
## Télécommande Freebox Player Révolution pour Home Assistant

Une carte Lovelace reproduisant fidèlement l'ergonomie et l'apparence de la télécommande physique du **Freebox Player Révolution** (coque taupe, talon aluminium, croix directionnelle unifiée, touches **5**, **Power**, **VOL** et **PROG** en relief, et logo **free** intégré en vectoriel).

<p align="center">
<img width="375" height="839" alt="telecommande_freebox" src="https://github.com/user-attachments/assets/545ae61c-5aa4-4c83-8dad-b9b37d249561" />
</p>

## Fonctionnalités

- **100 % autonome :** aucun fichier image externe à copier dans `/config/www/`.
- **Sans modification du code de la carte :** l'adresse du Player (`hd1.freebox.fr` ou IP locale) et le code télécommande se renseignent directement via l'interface Home Assistant.
- **Répétition continue en appui long :** maintien sur **VOL + / -** ou **PROG + / -** avec blocage du défilement tactile (`touch-action: none`) sur mobile.

---

## 1. Prérequis (HACS)

Installez ces deux cartes depuis **HACS > Frontend** :
1. [`card-mod`](https://github.com/thomasloven/lovelace-card-mod)
2. [`button-card`](https://github.com/custom-cards/button-card)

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

## Licence

MIT
