# Catégories de proxies (Proxy Pools)

Les **Proxy Pools** permettent de segmenter votre stock de proxies en catégories nommées (ex. Datacenter, Résidentiel, Mobile) et d'y assigner des proxies, des sources de scraping et des comptes sous-utilisateurs.

## Concept

Par défaut, le moteur proxy pioche dans **l'ensemble** des proxies actifs. Avec les pools, chaque sous-utilisateur peut être confiné à un sous-ensemble — ce qui permet de proposer des offres distinctes (datacenter vs. résidentiel) à partir d'une seule instance.

```
Pool "Datacenter"  →  BackendProxy × N  →  ScraperSource × M
                   →  UserProxy (sous-utilisateurs assignés)
                        └─ moteur proxy filtre automatiquement
```

## Créer un pool

Allez dans **Proxy Pools** (menu latéral, icône Layers), puis cliquez **Nouveau pool**.

| Champ | Obligatoire | Description |
|---|---|---|
| Nom | Oui | Identifiant unique (ex. `Datacenter`, `Mobile`) |
| Description | Non | Note interne libre |
| Couleur | Non | Couleur de l'étiquette dans le panel (swatch ou hex) |

::: warning Nom = clé de liaison
Le nom est stocké tel quel sur les proxies, sources et sous-utilisateurs. Renommer un pool ne met **pas** à jour les éléments déjà assignés.
:::

## Assigner des proxies à un pool

### Via l'import

Dans **Pool de proxies → Importer**, le champ **Assigner au pool** permet d'étiqueter toute la liste importée en une seule fois.

### Via le scraper

Sur chaque source de scraping (page **Scraper**), le champ **Pool** indique dans quelle catégorie les proxies scrapés seront rangés. Le `DynamicProvider` applique automatiquement l'étiquette lors de l'ingestion.

### Manuellement (API)

```http
PATCH /api/panel/proxies/:id
X-Authorization: Bearer <jwt>

{ "pool": "Datacenter" }
```

## Assigner un sous-utilisateur à un pool

Dans **Sous-utilisateurs → Créer / Modifier**, sélectionnez un pool dans le champ **Pool**. Laissez vide pour donner accès à tout le stock partagé.

Dès que le sous-utilisateur est assigné :

1. Le moteur proxy filtre `proxyPoolCache` sur `pool === user.pool`.
2. Si le pool est vide ou inexistant, la connexion est rejetée (aucun upstream disponible).
3. Les listes privées (`customProxies`) **ignorent** le pool — elles sont toujours utilisées telles quelles.

## Ports dédiés

En plus du port partagé (`990` par défaut, inchangé), un **pool** ou un **sous-utilisateur** peut recevoir un port TCP dédié, personnalisable entre **9000 et 9999** (plage publiée par Docker — voir [Docker & Coolify](/guide/docker#ports-dédiés)).

### Port dédié à un pool

Dans **Proxy Pools → Créer / Modifier**, renseignez un **Port dédié**. Toute connexion authentifiée sur ce port utilise **cette pool**, même si le compte qui se connecte a une autre catégorie par défaut — un seul compte peut ainsi accéder à plusieurs catégories simplement en changeant de port (ex. `:9001` → Mobile, `:9002` → Datacenter).

### Port dédié à un sous-utilisateur

Dans **Sous-utilisateurs → Créer / Modifier**, renseignez un **Port dédié**. C'est une **voie exclusive** : toute autre identification (même valide ailleurs) est rejetée sur ce port. Le comportement est sinon strictement identique au port partagé (même résolution de pool, mêmes sessions, mêmes quotas) — l'authentification reste obligatoire, ce port ne la contourne pas.

::: warning Plage de ports
Un port hors de 9000-9999 est refusé par l'API. Si vous avez besoin d'une autre plage, élargissez-la dans `docker-compose.yml` (`ports:` + `PROXY_PORT_RANGE`) **avant** de redéployer — voir [Docker & Coolify](/guide/docker#ports-dédiés).
:::

Les ports s'activent et se désactivent **en live** dès l'enregistrement dans le panel, sans redémarrage de l'API.

## Domaine dédié

En plus du port, un **pool** ou un **sous-utilisateur** peut recevoir un **domaine** affiché dans ses listes/connexions (ex. `mobile.example.com`) — utile pour présenter une offre sous votre propre marque/domaine plutôt que l'hôte global.

C'est **purement informatif (DNS)** : contrairement au port, le domaine ne change rien au bind réseau réel du moteur — il faut juste que ce domaine pointe (DNS `A`/`CNAME`) vers la même IP que votre instance, exactement comme `publicProxyHost` aujourd'hui.

### Résolution

Pour un compte qui se connecte, le `host:port` affiché dans une liste sticky (ou via le générateur de format de **Mes Proxies**) est résolu en cascade :

1. Le domaine/port **propre au compte**, si renseigné.
2. Sinon, le domaine/port de **sa pool** (si assignée et renseigné).
3. Sinon, `publicProxyHost`/`publicProxyPort` (Settings > Proxy public).

Exemple : un compte sans domaine propre, assigné à la pool « Mobile » (domaine `mobile.example.com`, port `9114`), reçoit des listes au format `mobile.example.com:9114:user:session:pass` — sans rien configurer sur le compte lui-même.

::: tip Comme le port, mais sans contrainte de plage
Un domaine n'est pas un port : aucune unicité ni plage requise (plusieurs pools/comptes peuvent partager le même domaine s'il pointe vers la même instance).
:::

### Où cette résolution s'applique

La cascade (compte → pool → réglages globaux) est utilisée par **tous** les endpoints qui renvoient une connexion à un compte :

- Panel : `GET /api/panel/subusers/:id/sticky-list`, `GET /api/panel/me/proxies/:id/sticky-list`, ainsi que les listes (`effective_host`/`effective_port` en plus des champs bruts `port`/`domain`).
- API legacy (`/api/v1`) : `GET /api/v1/sub-user/list`, `GET /api/v1/sub-user/get-sticky-proxies`, `GET /api/v1/me/proxies`, `GET /api/v1/me/proxies/sticky-list` — tous renvoient désormais `host`/`port` résolus, jamais juste la valeur globale brute.

Chaque liste sticky inclut aussi un format **rotatif** sans session (`rotating: "username:password@host:port"`), pratique pour les clients qui n'ont pas besoin du format sticky complet.

::: warning Format sticky : 4 champs depuis v2.4.5
`host:port:user:session:pass` (5 champs) était rejeté par la plupart des logiciels proxy, qui n'acceptent que le format classique à 4 champs. Le générateur produit désormais `host:port:user-session-XXXX:pass` : la session est intégrée au nom d'utilisateur via le suffixe `-session-` (convention reconnue par la plupart des logiciels proxy), et le moteur la comprend nativement (`ProxyServerService.authenticate`). Les anciennes listes à 5 champs déjà générées/partagées continuent de fonctionner — le moteur accepte les deux formats.
:::

## Sélection des upstreams (rotation & trust score)

Depuis v2.4.2, le choix du `BackendProxy` utilisé pour une connexion n'est plus un tirage uniforme parmi les "meilleurs" (top-N par succès/latence) : chaque candidat reçoit un **trust score** = taux de succès × 1/latence², et le moteur fait un **tirage pondéré** (roulette wheel) parmi les candidats plutôt qu'un simple `random()` sur un sous-ensemble fixe.

Un proxy qui vient d'être sélectionné reçoit en plus une **pénalité de cooldown** (60s, qui s'estompe progressivement) : il reste favorisé s'il est objectivement le meilleur, mais n'est plus systématiquement réutilisé en boucle H24 — le trafic se répartit davantage sur l'ensemble du stock performant au lieu de marteler toujours les mêmes IP.

::: tip Pourquoi ce changement
Avant, un tirage uniforme dans un top-N fixe favorisait mécaniquement toujours les mêmes quelques proxies (ceux entrés les premiers dans le top), pendant que le reste du stock qualifié ne servait presque jamais. Le trust score + cooldown répartit la charge sans sacrifier la performance moyenne.
:::

::: warning Cache par pool, sans troncature par succès (v2.4.4 / v2.4.5)
Le cache mémoire de sélection était un seul "top-N" global toutes pools confondues, trié par taux de succès — une pool dédiée bien remplie en proxies performants empêchait alors le moteur de jamais "voir" un proxy fraîchement ajouté manuellement (`successCount: 0`) dans cette même pool, même après des milliers de requêtes. Corrigé en deux temps : le cache est construit **par pool** (v2.4.4), puis le tri par succès avant troncature a été supprimé (v2.4.5) — chaque pool voit désormais tout son stock actif, et c'est le trust score qui arbitre au moment du choix, pas une requête qui excluait déjà les nouveaux venus en amont.
:::

## Proxies "pays sélectionnable" (depuis v2.4.13)

Certains fournisseurs (résidentiels ou datacenter) exposent **une seule passerelle** qui sert plusieurs pays selon le username envoyé, plutôt que des IP à pays fixe. Pour ces proxies, le pays réel n'est jamais dans la colonne `country` de la base — il est décidé à la connexion en réécrivant le username.

Deux niveaux, à ne pas confondre :

| Niveau | Où le configurer | Ce que ça affecte |
|---|---|---|
| **Pool** — `fallbackCountryFormat` | Édition d'une pool (Proxy Pools) | UNIQUEMENT le proxy résidentiel de secours unique (`SCRAPER_PROXY`) — un seul format par pool |
| **Proxy** — `countryFormat` | Import manuel (toggle "Proxies pays sélectionnable") ou sélection multiple + barre d'action (Pool de proxies) | Les vrais `BackendProxy` de la pool — **un format différent par proxy**, donc plusieurs fournisseurs avec des conventions différentes peuvent cohabiter dans la même catégorie |

### Gabarit de username

Un gabarit est une chaîne avec des placeholders :

- `{user}` — le username d'origine stocké en base
- `{country}` — le code pays cible, en **minuscule**
- `{COUNTRY}` — le code pays cible, en **MAJUSCULE**

Doit contenir `{country}` ou `{COUNTRY}` (validé au moment de la sauvegarde, sinon erreur explicite) — `{user}` est **optionnel** : un gabarit à remplacement complet comme `dc-{country}` (qui ignore volontairement le username d'origine) est un usage légitime. Exemples réels :

| Gabarit | `user` stocké | Résultat pour FR |
|---|---|---|
| `{user}__country__{country}` (défaut) | `abc123` | `abc123__country__fr` |
| `{user}-country-{country}` | `abc123` | `abc123-country-fr` |
| `dc-{country}` | `dc-any` (ignoré) | `dc-fr` |
| `{user}-{COUNTRY}` | `rotating` | `rotating-FR` |

Le username n'est réécrit **qu'au moment de la connexion** (juste avant le CONNECT/handshake) — que ce soit une sélection normale via le tirage pondéré, ou une session sticky réutilisée. Le username stocké en base reste tel quel.

::: warning Pays multiples : tirage aléatoire (depuis v2.4.17)
Si le filtre pays demandé contient plusieurs codes séparés par virgule (ex. `IT,FR,US` — filtre pays d'un compte), un code est tiré **au hasard** parmi la liste à chaque connexion. Avant v2.4.17, c'était toujours le premier code de la liste, sans jamais varier.
:::

### Éditer le format sur des proxies déjà importés

Depuis v2.4.15, page **Pool de proxies** : cases à cocher par ligne (+ tout sélectionner en en-tête) et une barre d'action groupée apparaît dès qu'une sélection existe — applique ou retire (`countryFormat: null`, repasse en pays fixe classique) un gabarit sur toute la sélection. La colonne "Pays" affiche le gabarit configuré en badge à la place du pays statique quand il est renseigné.

```http
PATCH /api/panel/monitoring/proxies/country-format
Authorization: Bearer <jwt>
Content-Type: application/json

{ "ids": ["id1", "id2"], "countryFormat": "{user}-country-{country}" }
```

## Session statique (identifiants temporaires)

Depuis v2.4.2, en plus du format sticky, **Mes Proxies → Générer** propose un préréglage **Session statique** qui génère des identifiants **temporaires** dédiés :

```
GET /api/panel/me/proxies/:id/static-session?count=10&ttl=1800
```

Chaque ligne renvoyée est un simple `host:port:user:pass` (aucun champ session visible) — mais chaque paire user/pass est **unique**, épinglée sur son propre upstream pendant `ttl` secondes (comme une session sticky), puis expire automatiquement. Utile pour les clients/logiciels qui n'acceptent que le format classique à 4 champs et ne savent pas gérer un champ "session" séparé.

## Domaines bloqués {#domaines-bloqués}

Depuis v2.4.26, chaque compte sous-utilisateur peut avoir une liste de **domaines interdits** — un peu comme la fonctionnalité de blocage de domaines de DataImpulse. Bloque le domaine exact **et** ses sous-domaines (ex. `exemple.com` bloque aussi `api.exemple.com`).

Vérifié en mémoire dès l'établissement de la connexion, **avant même de consommer un slot thread** — CONNECT (HTTPS) comme HTTP en clair, le nom de domaine cible est toujours connu dès la ligne de requête (le moteur n'a pas besoin de voir le contenu chiffré pour ça). Une tentative vers un domaine bloqué reçoit une erreur HTTP 403 immédiate.

Configurable à trois endroits, tous équivalents (même champ en base) :

- **Panel admin** — Sous-utilisateurs → créer/modifier → champ **Domaines bloqués** (un par ligne).
- **Self-service** — Mes Proxies (compte propriétaire) → Modifier.
- **API sub-user** (`/api/v1/sub-user`, X-API-Key) :

```http
POST /api/v1/sub-user/create
Content-Type: application/json

{ "label": "Client A", "blocked_domains": "exemple.com,autre.net" }
```

```http
POST /api/v1/sub-user/update
Content-Type: application/json

{ "id": "subuser_id", "blocked_domains": "exemple.com,autre.net" }
```

```http
POST /api/v1/sub-user/blocked-domains/add
Content-Type: application/json

{ "id": "subuser_id", "domains": ["troisieme-site.com"] }
```

`blocked-domains/add` **fusionne** avec la liste existante (comme `allowed-ips/add`) — pratique pour ajouter un domaine sans avoir à relire puis réécrire toute la liste.

```http
POST /api/v1/sub-user/blocked-domains/remove
Content-Type: application/json

{ "id": "subuser_id", "domains": ["troisieme-site.com"] }
```

Retire les domaines donnés de la liste (depuis v2.4.27) — le pendant de `blocked-domains/add`.

```http
POST /api/v1/sub-user/blocked-domains/set
Content-Type: application/json

{ "id": "subuser_id", "domains": ["exemple.com", "autre.net"] }
```

`blocked-domains/set` (depuis v2.4.27) **remplace intégralement** la liste, contrairement à `add`/`remove` — pratique pour un client qui veut resynchroniser l'état complet en un seul appel plutôt que calculer un diff.

## Toujours en ligne

Une pool peut être marquée **Toujours en ligne** : ses `BackendProxy` ne sont alors jamais testés par le checker (donc jamais marqués KO/morts) — ils restent affichés **OK** dans le Pool de proxies. Ce réglage est **indépendant** des pays/IP en plus ci-dessous : il ne contrôle que le comportement du checker, rien côté stats.

### Comportement du checker

- Les proxies d'une pool `alwaysOnline` sont **exclus** de chaque cycle de vérification (jamais testés en masse).
- Au début de chaque cycle, tout proxy de cette pool encore marqué mort est **forcé** `isWorking = true`.
- Le bouton **Tester** (test manuel par proxy) exécute toujours le vrai test (diagnostic visible), mais le résultat persisté ne marque jamais ce proxy KO si sa pool est `alwaysOnline`.
- Le scraper, lui, ne marque déjà rien mort de son côté (seul le checker teste la connectivité réelle) — aucun changement nécessaire à ce niveau.

## Checker actif

Chaque pool a un toggle **Checker actif** (activé par défaut). Désactivé, il fait complètement ignorer les proxies de cette pool par le cycle automatique du checker :

- Aucun test n'est exécuté sur ces proxies pendant le cycle.
- Leur statut (`isWorking`) reste **figé tel quel** — contrairement à **Toujours en ligne**, ce réglage ne force **rien** : c'est un vrai "hands off", sans mentir sur le statut affiché.
- Le bouton **Tester** manuel continue de fonctionner dans tous les cas (diagnostic à la demande), quel que soit ce réglage.
- Une pool peut combiner les deux réglages (`alwaysOnline` + `checkerEnabled: false`), auquel cas elle est simplement exclue du cycle sans être re-forcée en ligne à chaque passage.

Un badge **Checker désactivé** est affiché dans la liste des catégories quand ce réglage est actif.

## Pays et nombre d'IP en plus (stats simulées)

**Indépendamment de "Toujours en ligne"** (pas besoin de l'activer), n'importe quelle pool peut déclarer des pays et un nombre d'IP **en plus** de ses vraies stats — utile pour présenter une couverture géographique élargie sans dépendre uniquement du stock réel scrapé.

Dans **Proxy Pools → Créer / Modifier** :

| Champ | Description |
|---|---|
| Pays affichés | Codes ISO 2 lettres séparés par des virgules (ex. `FR,DE,US,GB`) — **aucune limite** sur le nombre de pays |
| Pays prioritaires | Optionnel — sous-ensemble des pays ci-dessus à toujours faire tirer plus haut (voir [Pays prioritaires](#pays-prioritaires) ci-dessous) |
| Nombre d'IP | **Valeur fixe** (un nombre) ou **Aléatoire** (une plage, ex. 100 000–300 000) |
| Mode rotatif | Optionnel — intervalle en secondes (voir [Mode rotatif](#mode-rotatif) ci-dessous) |

::: tip Chaque pays a son propre nombre d'IP
Depuis la v2.0.20, la plage configurée n'est **pas** un total partagé réparti entre les pays listés : **chaque pays tire son propre nombre indépendamment** dans `[min, max]`. Ajouter un pays à la liste lui donne immédiatement son propre tirage, sans changer les chiffres déjà affichés pour les autres pays.
:::

En mode aléatoire (rotatif désactivé), le nombre de chaque pays est **tiré une seule fois** et reste stable (pas de valeur qui change à chaque requête) — il n'est re-tiré que si :
- vous modifiez la plage min/max (tous les pays sont alors re-tirés dans la nouvelle plage) ;
- le pays vient d'être ajouté à la liste (lui seul reçoit un nouveau tirage, les autres restent stables) ;
- vous cliquez sur le bouton **Régénérer les IP simulées** (dans le dialogue de modification) — il force un nouveau tirage pour **tous** les pays déjà configurés, sans toucher à la plage.

::: tip Additif, jamais un remplacement
Les pays/IP déclarés ici s'**ajoutent** aux vraies stats de la pool — une pool sans aucun vrai proxy n'affichera donc que les chiffres simulés, tandis qu'une pool avec du vrai stock affichera réel + simulé combinés (par pays).
:::

### Mode rotatif

Depuis la v2.0.21, au lieu d'un nombre stable par pays, vous pouvez activer un **mode rotatif** : renseignez un intervalle en secondes, et l'IP affichée pour chaque pays **change automatiquement** à chaque fenêtre de temps écoulée — sans tâche planifiée ni écriture en base, le nombre est recalculé à la volée à chaque appel de `category-stats` à partir de l'heure courante.

- Nécessite une plage min/max configurée (le mode rotatif tire dans cette plage, exactement comme le mode aléatoire stable).
- Le tirage est déterministe par fenêtre de temps : deux appels dans la même fenêtre de N secondes renvoient exactement le même nombre ; dès que la fenêtre suivante commence, le nombre change.
- Pendant que le mode rotatif est actif, le bouton **Régénérer les IP simulées** est masqué dans le panel (il n'aurait aucun effet visible, puisque la valeur n'est plus celle stockée en base).
- Désactiver le mode rotatif fait retomber sur la dernière valeur stable connue par pays.

### Pays prioritaires

Depuis la v2.0.22, vous pouvez désigner un sous-ensemble des pays affichés qui doit **toujours** tirer un nombre d'IP plus élevé que les pays non listés — utile pour qu'un ou deux pays "phares" (ex. votre marché principal) ressortent systématiquement en tête, sans dépendre du hasard du tirage.

Mécanique : la plage `[min, max]` est découpée en deux moitiés disjointes — les pays prioritaires tirent dans la moitié haute, tous les autres dans la moitié basse. La garantie tient **quel que soit le tirage de chacun** (même la plus basse valeur prioritaire possible reste au-dessus de la plus haute valeur non-prioritaire possible), aussi bien en mode stable qu'en mode rotatif.

::: tip Sans effet en valeur fixe
Une plage `min == max` (mode "Valeur fixe") ne laisse aucune place pour départager deux moitiés — tous les pays reçoivent alors le même nombre, prioritaires ou non. Les pays prioritaires n'ont d'effet qu'en mode "Aléatoire" (plage).
:::

Modifier la liste des pays prioritaires déclenche un nouveau tirage pour **tous** les pays déjà configurés (comme un changement de plage) — la garantie doit rester valide pour l'ensemble, pas seulement pour le pays qu'on vient de (dé)prioriser.

### Impact sur l'API legacy

`GET /api/v1/common/category-stats?pool=<nom>` renvoie, pour une pool ayant des pays/IP en plus configurés, les vraies stats **augmentées** des chiffres simulés (un total indépendant par pays, stable entre les appels) :

```json
{
  "status": "success",
  "pool": "Résidentiel Premium",
  "data": {
    "countries_count": 4,
    "ip_count": 247813,
    "proxy_count": 247813,
    "by_country": { "US": 89421, "FR": 71204, "DE": 52188, "GB": 35000 }
  }
}
```

::: warning Purement déclaratif
Ces stats n'ajoutent ni ne déplacent aucun `BackendProxy` réel — c'est uniquement ce que `category-stats` affiche. Les autres endpoints (`pool_stats`, `countries`, `proxies`) ne sont pas concernés et continuent de refléter les données réelles.
:::

## API REST (admin)

| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/api/panel/proxy-pools` | Lister tous les pools |
| `POST` | `/api/panel/proxy-pools` | Créer un pool |
| `PATCH` | `/api/panel/proxy-pools/:id` | Modifier nom / description / couleur |
| `POST` | `/api/panel/proxy-pools/:id/reroll-fake-ips` | Re-tirer l'IP simulée de chaque pays déjà configuré (plage inchangée) |
| `DELETE` | `/api/panel/proxy-pools/:id` | Supprimer un pool |
| `DELETE` | `/api/panel/proxy-pools/:id/proxies` | **Vider la catégorie** (depuis v2.4.6, en tâche de fond depuis v2.4.7) : déclenche la suppression de tous les `BackendProxy` de cette pool, sans toucher à la pool elle-même |
| `GET` | `/api/panel/proxy-pools/:id/proxies/clear-status` | État du vidage en cours (depuis v2.4.7) — `{running, deleted, error}` |

::: tip Vider une catégorie sans la supprimer
`pool` est une simple string dénormalisée sur `BackendProxy` (pas de FK) — supprimer une pool ne nettoyait jusqu'ici jamais ses proxies (ils restaient avec un `pool` pointant vers un nom qui n'existe plus). Le bouton **Vider la catégorie** (icône gomme, page Proxy Pools) résout ce cas directement : tous les proxies de la catégorie disparaissent, mais son port/domaine/stats simulées restent configurés.
:::

::: warning Suppression en tâche de fond (depuis v2.4.7)
`DELETE /:id/proxies` déclenche la suppression et répond immédiatement (`{started: true}`) — sur une catégorie très fournie (dizaines/centaines de milliers de proxies), attendre la fin dépassait le timeout du reverse-proxy en prod et renvoyait un 500 générique. La suppression réelle tourne en arrière-plan par lots de 5000 ids ; le panel poll `GET /:id/proxies/clear-status` (`{running, deleted, error}`) pour savoir quand c'est fini.
:::

Exemple de création :

```http
POST /api/panel/proxy-pools
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "name": "Résidentiel",
  "description": "IPs résidentielles FR/DE",
  "color": "#10b981",
  "port": 9002,
  "domain": "residential.example.com",
  "alwaysOnline": true,
  "fakeCountries": "FR,DE,US,GB",
  "fakeIpCountMin": 100000,
  "fakeIpCountMax": 300000
}
```

## Les trois origines de la page Pool

La page **Pool de proxies** sépare **Mes proxies** (ajoutés à la main ou par vos nodes), **Scraper** et **VPN** ; des pastilles filtrent par catégorie, et l'import comme l'export suivent la section choisie.

## Anti-VPN (depuis v2.4.36)

Le mode gratuit **Base locale** ne demande aucun compte : depuis la v2.30.0 la base GeoLite2-ASN se télécharge et se renouvelle toute seule.

Chaque pool peut activer l'option **Anti-VPN** (`antiVpnEnabled`, panel → Proxy Pools → créer/modifier). Une fois activée, toute connexion authentifiée sur cette pool dont l'**IP cliente** (pas l'upstream — l'IP de la personne qui se connecte à votre proxy) est identifiée comme VPN/hébergeur est :
1. **Refusée** immédiatement (`403 Forbidden`, avant tout comptage de thread) ;
2. **Bannie automatiquement**, via la même table `BannedIp` que les autres bannissements (manuel, auto-ban anti-brute-force — voir [Sécurité → IP bannies](/guide/configuration#sécurité-durcissement-v2-4-11-v2-4-12)), donc visible et révocable depuis **IP bannies**. Durée configurable : réglage `vpnBanDurationHours` (Paramètres → Sécurité → Anti-VPN, défaut 24h, depuis v2.4.37) ;
3. Notifiée in-app (🛡️ « IP bannie automatiquement (VPN) »).

### Détection : proxycheck.io + base DB-IP Lite (deux signaux combinés)

`VpnDetectionService` combine deux sources — une IP est considérée VPN si **l'une ou l'autre** la détecte :

**1. [proxycheck.io](https://proxycheck.io) (depuis v2.4.37, signal principal)** — une requête réseau par IP (`GET https://proxycheck.io/v2/{ip}?vpn=1`), résultat mis en cache 6h par IP pour limiter le volume de requêtes. Fonctionne sans clé API (quota gratuit réduit) ; une clé gratuite proxycheck.io peut être renseignée dans **Paramètres → Sécurité → Anti-VPN → Clé API proxycheck.io** (`vpnCheckApiKey`, secret) pour augmenter ce quota.

**2. Base ASN locale DB-IP Lite (gratuite, complément/filet de sécurité)** — DB-IP ne publie pas un flag "VPN", seulement l'**organisation ASN** propriétaire de chaque plage d'IP. C'est la même base publique que [tiagozip/cap](https://github.com/tiagozip/cap) utilise pour ses propres vérifications d'IP.
- télécharge le fichier `dbip-asn-lite-{année}-{mois}.csv.gz` (gratuit, sans clé API) une fois par mois (cron le 1er à minuit), avec repli automatique sur le mois précédent si le fichier du mois courant n'est pas encore publié ;
- construit une table triée de plages IP (v4 et v6) en mémoire, recherche binaire à la connexion ;
- marque une IP comme VPN si le nom de son organisation ASN contient un mot-clé d'une liste codée en dur (hébergeurs connus — OVH, Hetzner, DigitalOcean, AWS, Azure, Google Cloud... — et marques de VPN connues — NordVPN, ExpressVPN, Mullvad, ProtonVPN...).
- vérifiée en premier (locale, zéro latence réseau) — l'appel à proxycheck.io n'est fait que si elle ne détecte rien, pour économiser le quota API.

::: warning Heuristique, pas une vérité absolue
Avant v2.4.37, la base ASN seule ratait certains VPN dont l'IP n'est pas hébergée chez un fournisseur reconnaissable par son nom (ex. signalé : `212.119.33.19` passait). proxycheck.io couvre beaucoup mieux ce cas, mais aucun des deux signaux n'est infaillible dans les deux sens : un petit fournisseur mal classé peut être signalé à tort, un VPN très discret peut passer. N'activez cette option que sur les pools qui en ont vraiment besoin (ex. protection anti-fraude sur une offre ciblée), pas par défaut sur tout le stock.
:::

::: tip Fail-open si les deux signaux sont indisponibles
Si proxycheck.io est injoignable/en quota dépassé ET que la base ASN locale est absente/corrompue, `isVpn()` renvoie `false` plutôt que de bloquer tout le trafic — mieux vaut laisser passer un VPN de temps en temps que de couper l'accès à tout le monde.
:::

Le fichier DB-IP téléchargé est mis en cache sur disque (`api/data/geoip/dbip-asn-lite.csv.gz`, ignoré par Git) — un redémarrage ne re-télécharge pas immédiatement si le fichier du mois est déjà présent.

## Schéma Prisma

```prisma
model ProxyPool {
  id             String   @id @default(cuid())
  name           String   @unique
  description    String?
  color          String?  @default("#6366f1")
  port           Int?     @unique
  domain         String?
  alwaysOnline   Boolean  @default(false)
  checkerEnabled Boolean  @default(true)
  antiVpnEnabled Boolean  @default(false)
  fakeCountries          String?
  fakePriorityCountries  String?
  fakeIpCountMin         Int?
  fakeIpCountMax         Int?
  fakeIpCountByCountry   Json     @default("{}")
  fakeIpRotateSeconds    Int?
  createdAt              DateTime @default(now())
}
```

Le champ `pool String?` est ajouté sur `BackendProxy`, `UserProxy` et `ScraperSource`. C'est une **dénormalisation intentionnelle** (le nom est stocké directement, sans FK) pour simplifier les requêtes et les filtres du moteur.

Le champ `port Int? @unique` est ajouté sur `ProxyPool` **et** `UserProxy` (port dédié — voir [Ports dédiés](#ports-dédiés) ci-dessus). `domain String?` (sans contrainte d'unicité) y est également ajouté — voir [Domaine dédié](#domaine-dédié) ci-dessus. `alwaysOnline`/`checkerEnabled`/`fakeCountries`/`fakePriorityCountries`/`fakeIpCountMin`/`fakeIpCountMax`/`fakeIpCountByCountry`/`fakeIpRotateSeconds` sont spécifiques à `ProxyPool` — voir [Toujours en ligne](#toujours-en-ligne), [Checker actif](#checker-actif), [Pays et nombre d'IP en plus](#pays-et-nombre-d-ip-en-plus-stats-simulées), [Mode rotatif](#mode-rotatif) et [Pays prioritaires](#pays-prioritaires) ci-dessus. `null`/`false`/`{}` = pas de valeur dédiée, fallback sur les settings globaux. `fakeIpCountByCountry` est une map `{ "FR": 12345, "DE": 8901 }` (clé = code pays, valeur = IP tirée pour CE pays) — recalculée par pays, jamais comme un total partagé ; ignorée si `fakeIpRotateSeconds` est actif (la valeur est alors calculée à la volée, pas lue en base). `fakePriorityCountries` est un sous-ensemble (mêmes codes) de `fakeCountries`.

## Pays dans le username (passerelles `dc-{country}`)

Certains fournisseurs servent plusieurs pays avec **une seule adresse** : le pays se choisit dans le username (`dc-fr`, `user-country-fr`…). Deux endroits, deux rôles :

| Réglage | Concerne |
|---|---|
| **Format du username par pays** (dialogue de la catégorie) | le **proxy de secours** (fallback) de la catégorie, et — si l'option ci-dessous est cochée — ses proxies |
| **Appliquer ce format aux proxies de la catégorie** (case à cocher, depuis la v2.8.4) | tous les proxies **avec identifiants** de la catégorie qui n'ont pas leur propre format |
| **Proxies « pays sélectionnable »** (Importer / Pool) | un format **par proxy ou par lot importé** (prioritaire sur celui de la catégorie) |

Exemple : catégorie *Mobile Lite*, format `dc-{country}`, case cochée, compte avec le pays **FR** → le proxy reçoit le username `dc-fr` (avec le mot de passe du proxy). À laisser décoché si la catégorie contient des proxies à pays fixe avec identifiants.

## VPN comme proxies

Un VPN (OpenVPN, WireGuard, V2Ray) peut être ajouté à une catégorie comme un proxy, avec une source automatique VPNGate et le choix du pays : voir [VPN dans les catégories](/guide/vpn).
