# US-002 — Démarrer un brassin

**User Story**
> "En tant que brasseur opérationnel, je veux créer un nouveau brassin à partir d'une recette importée afin de démarrer le suivi en temps réel sans perdre la trace de la recette d'origine"

**Critères d'acceptance**

### Scénario 1 : Démarrage réussi
**Given** le brasseur a importé une recette dans l'application
**When** il crée un nouveau brassin à partir de cette recette
**Then** un brassin est créé avec une copie indépendante des métriques (volume, durée d'ébullition, densité initiale, densité finale), des ingrédients et des étapes de la recette
**And** le brassin est horodaté automatiquement au démarrage

### Scénario 2 : Recette introuvable
**Given** le brasseur tente de créer un brassin
**When** l'identifiant de recette fourni ne correspond à aucune recette existante
**Then** la création échoue avec une erreur explicite (404)

### Scénario 3 : Un seul brassin actif à la fois
**Given** le brasseur a déjà un brassin en cours (non terminé)
**When** il tente de démarrer un nouveau brassin
**Then** la création est refusée avec une erreur explicite (409)

### Scénario 4 : Indépendance de la copie
**Given** un brassin a été créé à partir d'une recette
**When** la recette originale est consultée après coup
**Then** la copie du brassin (ingrédients et étapes) est distincte de la recette d'origine : identifiants propres, aucune clé étrangère partagée avec les lignes de la recette

**Notes de cadrage (2026-12-15)**
- Le démarrage d'un brassin est une action en ligne uniquement (pas de comportement offline pour cette US — décision de cadrage actée lors de la modélisation MVP).
- La copie des métriques scalaires (volume, durée d'ébullition, OG, FG) était déjà implémentée ; cette US ajoute la copie des ingrédients et des étapes.
- Une recette peut servir de base à plusieurs brassins distincts (RG-004) ; chaque brassin a sa propre copie indépendante des ingrédients et étapes (RG-030 : pas de catalogue d'ingrédients partagé).
- La règle « un seul brassin actif par utilisateur » (RG-028) est déjà appliquée au niveau service et renforcée par une contrainte unique partielle en base ; cette US ajoute la gestion explicite de la race condition correspondante (violation de contrainte → 409 au lieu d'une erreur 500 inattendue).
- Hors scope : tout ce qui concerne le suivi des étapes (US-003), les annotations (US-004) et la modification de métriques en cours de brassin (US-005) — la copie est créée mais pas encore manipulée après coup.
- Hors scope également : l'écran de démarrage de brassin côté client — cette US reste back-end only, comme convenu pour garder un périmètre maîtrisé.
