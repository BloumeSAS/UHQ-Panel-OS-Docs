# Système d'addons

Le système d'addons permet d'**étendre UHQ Panel OS** sans modifier son code source.  
Un addon est un **microservice indépendant** qui se connecte au panel via une simple URL.

---

## Principe

```
Panel UHQ                              Addon (externe)
─────────────────────────────────      ────────────────────────────────
GET <addon-url>/uhq-manifest.json  →   Retourne la déclaration JSON
                                   ←
Panel injecte automatiquement :
  • Pages dans la sidebar nav
  • Widgets dans les pages panel
  • Items dans le dropdown topbar
  • Traductions dans le système i18n
```

**Zéro code à toucher côté panel.** Connecter une URL suffit.

---

## Ce qu'un addon peut faire

| Capacité | Description |
|---|---|
| **Pages** | Ajouter des pages pleine fenêtre dans la sidebar |
| **Widgets** | Injecter des iframes sur n'importe quelle page panel |
| **Slots topbar** | Ajouter des items dans le dropdown email/rôle en haut à droite |
| **Traductions** | Fournir ses propres clés i18n (fr, en, et plus) |
| **Backup** | Inclure ses données dans les sauvegardes du panel |
| **Mises à jour** | Notifier automatiquement quand une nouvelle version est disponible |

---

## Stack obligatoire

::: info Requis
Tout addon UHQ Panel OS **doit** être développé avec :
- **Backend** : NestJS 10+
- **Frontend** : React 18+ (Vite recommandé)
:::

Cette contrainte garantit une architecture cohérente et facilite le support.

---

## Flux complet

```
Admin entre : http://localhost:3001
           ↓
Panel fetch GET /uhq-manifest.json
           ↓
Stocke le manifest en cache (DB)
           ↓
┌─────────────────────────────────────────────┐
│  Automatiquement, sans code :               │
│                                             │
│  ✓ Items de nav générés                     │
│  ✓ Traductions fusionnées                   │
│  ✓ Widgets injectés sur les bonnes pages    │
│  ✓ Items topbar dropdown                    │
│  ✓ Inclus dans les backups                  │
└─────────────────────────────────────────────┘
```

---

## Addons officiels

Ces **11 addons** sont **gratuits**, open-source (MIT), publiés par Bloume SAS et visibles directement dans l'onglet **Extensions** du panel (`Admin → Extensions`).

| Addon | Description | Dépend de | Licence |
|---|---|---|---|
| [Wallet](/addons/official/wallet) | Système de solde par compte proxy, recharge en ligne, codes cadeau | — | <span class="badge-free">✓ Gratuit</span> |
| [Orders](/addons/official/orders) | Boutique interne — vente au Go, codes promo, validation admin, renouvellement, PayPal, factures PDF | Wallet | <span class="badge-free">✓ Gratuit</span> |
| [Codes promo](/addons/official/promocodes) | Codes cadeau, bonus de recharge, réductions boutique, 100 % personnalisables | Wallet | <span class="badge-free">✓ Gratuit</span> |
| [Vitrine](/addons/official/vitrine) | Page d’accueil publique : catalogue par catégorie, pays, simulateur de prix | Orders (recommandé) | <span class="badge-free">✓ Gratuit</span> |
| [Analytics](/addons/official/analytics) | Analyse complète du panel — statistiques par compte, catégorie, pool, checker, scraper et heures/jours les plus actifs | — | <span class="badge-free">✓ Gratuit</span> |
| [UHQ.Monster Reseller](/addons/official/reseller) | Achetez et gérez vos proxies UHQ.Monster depuis le panel, avec import automatique dans vos catégories | — | <span class="badge-free">✓ Gratuit</span> |
| [Tickets](/addons/official/tickets) | Support client intégré : tickets, pièces jointes, console Admin + Support, réponses types, notation | — | <span class="badge-free">✓ Gratuit</span> |
| [Parrainage](/addons/official/referral) | Lien et code de parrainage, commission créditée sur le Wallet, bonus de bienvenue, délai de protection | Wallet, Orders | <span class="badge-free">✓ Gratuit</span> |
| [Statut & incidents](/addons/official/status) | Page de statut publique, disponibilité 90 jours, détection automatique des pannes et redéploiements, alertes | — | <span class="badge-free">✓ Gratuit</span> |
| [Sécurité (BloumeID)](/addons/official/security) | Empreinte d'appareil (BloumeID, ThumbmarkJS, FingerprintJS, Fingerprint.com) sur connexion, inscription et mot de passe oublié : robots, navigateurs falsifiés, multi-comptes | — | <span class="badge-free">✓ Gratuit</span> |
| [Nodes](/addons/official/nodes) | Vos serveurs IPv4 / IPv6 transformés en proxies : installation en une commande (Docker), toutes les IP d'un /64 IPv6, supervision et actions à distance, catégorie dédiée | — | <span class="badge-free">✓ Gratuit</span> |

### Déploiement

**Depuis v2.4.42 (recommandé)** : Wallet, Orders et Analytics sont déjà build dans l'image Docker du panel — un bouton **Activer** sur leur carte (Extensions → catalogue officiel) suffit. Le panel les démarre comme de simples processus internes (pas de nouveau conteneur, pas de VPS séparé, pas d'accès au socket Docker), accessibles via un reverse-proxy interne à travers le port déjà exposé. Voir [Wallet](/addons/official/wallet#activation-en-1-clic-depuis-v2-4-42-recommand%C3%A9) / [Orders](/addons/official/orders#activation-en-1-clic-depuis-v2-4-42-recommand%C3%A9).

Alternative — auto-hébergement séparé : chaque addon est aussi livré avec un `Dockerfile` et un `docker-compose.coolify.yml` prêts à l'emploi. Déployez sur Coolify (ou tout hôte Docker), configurez les variables d'environnement, puis connectez l'URL depuis le panel.

Variables communes à tous les addons :

| Variable | Description |
|---|---|
| `PANEL_URL` | URL publique du panel (ex : `https://panel.dom.com`) |
| `PANEL_API_KEY` | Clé API du panel (`Admin → Paramètres → Clé API`) |

---

## Prochaine étape

→ [Démarrage rapide](/addons/getting-started) — créer votre premier addon en 10 minutes.
