# US-002b — Démarrer un brassin (interface)

**User Story**
> "En tant que brasseur opérationnel, je veux démarrer un brassin depuis l'interface afin de ne pas devoir passer par l'API directement"

**Critères d'acceptance**

### Scénario 1 : Démarrage réussi depuis l'interface
**Given** le brasseur consulte une recette importée et n'a aucun brassin en cours
**When** il démarre un brassin à partir de cette recette
**Then** le brassin est créé
**And** il est redirigé vers une page affichant les informations de ce brassin (recette, date de démarrage, métriques copiées)

### Scénario 2 : Brassin déjà en cours
**Given** le brasseur a déjà un brassin non terminé
**When** il tente d'en démarrer un nouveau depuis l'interface
**Then** la création est refusée
**And** un message explicite l'informe qu'un brassin est déjà en cours
**And** un lien lui permet d'accéder directement à ce brassin en cours

### Scénario 3 : Recette introuvable
**Given** le brasseur tente de démarrer un brassin
**When** la recette sur laquelle s'appuie la demande n'existe plus
**Then** un message d'erreur générique est affiché
**And** aucun brassin n'est créé

### Scénario 4 : Consultation d'un brassin inexistant ou appartenant à un autre utilisateur
**Given** le brasseur accède à la page d'un brassin
**When** ce brassin n'existe pas, ou appartient à un autre utilisateur
**Then** un état d'erreur explicite est affiché
**And** aucune information sur ce brassin n'est révélée

**Notes de cadrage (2026-12-18)**
- Cette US comble le trou laissé par US-002 (démarrage de brassin back-end only) et prépare le terrain pour US-003 (suivi des étapes), qui viendra enrichir la page du brassin avec l'affichage et le marquage des étapes.
- Le démarrage d'un brassin reste une action en ligne uniquement, cohérent avec la décision de cadrage déjà actée sur US-002.
- La page du brassin reste volontairement minimale : elle n'affiche pas encore les ingrédients ni les étapes, réservés à US-003.
- Pendant la création, l'action est désactivée pour empêcher un double démarrage accidentel.
