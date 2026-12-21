---
title: API v2
---

<script setup>
import ApiReference from '../../.vitepress/theme/components/ApiReference.vue'
</script>

# API v2

v2 covers everything v1 does, with REST routes, pagination, search, bulk actions and errors that always have the same shape.
**v1 keeps working unchanged.**

## Authentication: the API key, nothing else

```bash
curl -H "X-API-Key: YOUR_KEY" https://your-panel.example/api/v2/accounts
```

`Authorization: Bearer YOUR_KEY` is accepted too. Basic auth (user / password) is refused by v2.

- **Master key**: sees and manages everything.
- **Scoped key**: only its owner's accounts; it can only change allowed IPs, blocked domains and sessions.

## Errors

```json
{ "status": "error", "error": { "code": "conflict", "message": "Username already taken" } }
```

## All routes

Your panel serves the specification too: `/api/v2/openapi.json`.

<ApiReference />
