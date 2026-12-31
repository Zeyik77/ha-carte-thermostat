# Carte Thermostat pour Home Assistant

La carte [Equinox](https://github.com/KipK/equinox) de KipK, remise en page sur deux lignes : température, humidité et puissance en haut, consigne avec − et +, mode et préréglage en bas.

![Au repos, en chauffe, en climatisation et verrouillé](images/apercu.png)

## Installation avec HACS

Equinox doit être installé, et le rester : c'est lui qui fait tout fonctionner.

1. HACS : menu ⋮ → Dépôts personnalisés, coller `https://github.com/Zeyik77/ha-carte-thermostat`, type **Tableau de bord**.
2. Télécharger **Carte Thermostat**, puis recharger la page.
3. Dans une carte Equinox existante, remplacer `type: custom:equinox-card` par :

```yaml
type: custom:carte-thermostat
```

Les autres lignes restent valables.

## Mises à jour d'Equinox

La carte ne contient aucune copie d'Equinox : elle affiche celle qui est installée. Une mise à jour d'Equinox dans HACS arrive donc ici sans rien faire : fenêtres, menus, réglages, corrections et nouveaux boutons.

Si une version d'Equinox change la structure de sa carte, la mise en page peut se décaler ; les commandes restent celles d'Equinox. Chaque lundi, un essai automatique avec la dernière version prévient le propriétaire du dépôt.

## Réglages

Ceux d'Equinox, dans son éditeur. La mise en page fixe seulement le thème, l'affichage (compact), les boutons − et +, la position des icônes et l'absence de noms sous les icônes. Le nom du thermostat s'affiche si `name` est renseigné.

Toucher la température, l'humidité ou la puissance ouvre son historique. Toucher la consigne permet de la taper.

## Essai

```bash
npm install && npx playwright install chromium
npm test -- equinox-card.js
```
