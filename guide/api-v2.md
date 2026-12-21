---
title: API v2
---

<script setup>
import ApiReference from '../.vitepress/theme/components/ApiReference.vue'
</script>

# API v2

La v2 reprend tout ce que fait la v1, avec des routes REST, de la pagination, de la recherche, des actions groupées et des erreurs
toujours de la même forme. **La v1 continue de fonctionner à l'identique.**

## Authentification : la clé API, rien d'autre

```bash
curl -H "X-API-Key: VOTRE_CLE" https://votre-panel.exemple/api/v2/accounts
```

`Authorization: Bearer VOTRE_CLE` est aussi accepté. L'authentification Basic (utilisateur / mot de passe) est refusée en v2.

- **Clé maître** : voit et gère tout.
- **Clé à portée réduite** : seulement les comptes de son propriétaire ; elle ne peut modifier que les IP autorisées, les domaines
  bloqués et les sessions.

## Erreurs

```json
{ "status": "error", "error": { "code": "conflict", "message": "Username already taken" } }
```

## Toutes les routes

La spécification est aussi servie par votre panel : `/api/v2/openapi.json`.

<ApiReference />
