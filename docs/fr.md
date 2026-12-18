# InPost Air

Qualité de l'air mesurée par les capteurs des Paczkomats InPost : PM2.5, PM10, température, humidité et pression. Les données viennent de l'API publique des points InPost (en ligne, Pologne uniquement) : ni compte InPost, ni clé d'API.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **InPost Air** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez le code de chaque Paczkomat à suivre (ex. `POZ243M`), séparés par des virgules. Seuls les Paczkomats équipés d'un capteur d'air renvoient des données : le bouton **Tester un Paczkomat** vérifie un code. Vous pouvez aussi régler l'intervalle de rafraîchissement (de 60 s à 1 h) et les seuils d'alerte PM2.5 / PM10 en µg/m³ (25 et 50 par défaut).

## Appareils

Chaque Paczkomat devient un appareil (`InPost Paczkomat <code>`) avec PM2.5, PM10, température, humidité et pression, historisées. Dans l'onglet **Appareils** de l'intégration, lancez la recherche puis créez les appareils.

## Scènes et tableaux de bord

- **Déclencheur** _Alerte qualité de l'air_ : se déclenche une fois quand les PM2.5 ou PM10 dépassent leur seuil (filtres : Paczkomat et polluant ; variables : polluant, valeur, seuil, code).
- **Action** _Actualiser les données d'air_ : lit un Paczkomat immédiatement ; sorties PM2.5, PM10, température et niveau de qualité de l'air.
- **Widget** _Qualité de l'air d'un Paczkomat_ : PM2.5, PM10 et température en direct, avec un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-inpost-air/issues).
