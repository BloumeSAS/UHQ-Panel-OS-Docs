# Nodes <span class="badge-free">✓ Gratuit</span>

> **Free Addon by [Bloume SAS](https://bloume.fr)**
> Transformez **vos propres serveurs IPv4 / IPv6** en proxies : une commande installe tout sur le serveur (Docker compris), le panel le supervise et le pilote ensuite à distance.

::: tip Aucune dépendance
Fonctionne seul. Requiert **UHQ Panel OS 2.17** ou plus récent.
:::

## Fonctionnement

```
Client ──► panel (port 990) ──► proxy de la node (port 28900, IP du panel seulement) ──► Internet, depuis l'IPv4 / IPv6 choisie
                 ▲
Agent ───────────┘ battement toutes les 5 s (stats, IP) ◄── configuration + commandes
```

- Sur chaque serveur tourne un **agent** dans un conteneur Docker (`uhq-node`). Il se connecte **vers** le panel : aucun port d'administration à ouvrir, seulement le port du proxy.
- Vos clients se connectent toujours **au panel** : quotas, comptes, journaux restent gérés par le panel. La node n'est qu'une sortie.

## Installer une node

1. **Extensions → Nodes → Activer**.
2. **Paramètres → Extensions → Nodes** : renseignez l'**URL publique du panel** (ex. `https://panel.exemple.fr`), joignable depuis les serveurs.
3. Page **Nodes** → **Ajouter une node** (nom, port, nombre d'IPv6, IPv4 supplémentaires, préfixe IPv6 si besoin).
4. Copiez la commande et collez-la sur le serveur en SSH (root ou sudo) :

```bash
curl -fsSL "https://panel.exemple.fr/addon-proxy/nodes/api/agent/install.sh?t=…" | sudo bash
```

Le script installe Docker si besoin, construit l'agent **sur le serveur**, le démarre (redémarrage automatique) et ouvre le port dans `ufw` / `firewalld`. Ouvrez aussi le port dans le pare-feu de l'hébergeur s'il en a un.

5. Quand la node est **en ligne**, cliquez sur **Créer la catégorie** : ses IP apparaissent dans **Pool de proxies** (fournisseur « Node », IP de sortie affichée). Attribuez cette catégorie aux comptes proxy.

::: info Catégorie dédiée
Une node n'a **qu'une** catégorie, créée seulement sur votre clic. Ses IP ne vont jamais dans le stock partagé ni dans une autre catégorie. Si vous supprimez la catégorie dans le panel, les IP sont retirées du pool.
:::

## Les IP utilisées

| Type | Ce que fait la node |
|---|---|
| **IPv4** | toutes les IPv4 publiques du serveur ; les **IPv4 supplémentaires** saisies sont ajoutées à l'interface automatiquement |
| **IPv6 /64 routé** | tout le préfixe est utilisable : les adresses listées (une ligne du pool chacune) + la ligne rotative qui tire une adresse neuve à chaque connexion |
| **IPv6 /64 « sur le lien »** | la node répond aux demandes de voisinage (NDP) pour les adresses listées : seules celles-ci sont utilisées |

Le mode est détecté automatiquement (test de sortie avec une adresse prise au hasard dans le préfixe) et affiché sur la carte de la node.

- **Une ligne du pool par IP** (nombre d'IPv6 listées réglable, jusqu'à 5000).
- **Lignes rotatives** (option) : une ligne qui change d'IPv4, une qui change d'IPv6 à chaque connexion.
- **Repli IPv4** (option) : une ligne IPv6 qui vise un site sans IPv6 sort par l'IPv4 de la node.

::: warning IPv6 et sites
Seuls les sites joignables en IPv6 voient les adresses IPv6. Les grands sites bloquent souvent un /64 entier d'un coup.
:::

## Supervision et actions

Chaque node affiche : état (en ligne / hors ligne / en attente), CPU, RAM, disque, charge, connexions actives et totales, trafic, durée de fonctionnement, version de l'agent, nombre d'IPv4 / IPv6, état de la synchronisation avec le pool. Le détail ajoute des **graphiques sur 24 h**, la liste des IP, la configuration, les identifiants du proxy et les **journaux de l'agent**.

| Action | Effet |
|---|---|
| Redémarrer | redémarre le conteneur de l'agent (quelques secondes) |
| Arrêter / démarrer le proxy | la node reste connectée mais n'accepte plus de connexions ; ses IP ne sont plus utilisées |
| Mettre à jour | l'agent est reconstruit sur le serveur puis remplacé (30 s à 2 min) ; l'ancien n'est retiré qu'après une construction réussie |
| Relire le réseau | redétecte les IP et le préfixe IPv6 |
| Régénérer les IPv6 / changer le mot de passe | les lignes du pool sont mises à jour automatiquement |
| Supprimer | retire les IP du pool ; option : désinstaller l'agent du serveur, supprimer la catégorie |

Une node hors ligne (plus de nouvelles depuis 30 s par défaut) voit ses IP mises hors service dans le pool, puis remises en service à son retour. **Mise à jour automatique** des nodes en option.

## Réglages (Paramètres → Extensions → Nodes)

| Réglage | Défaut | Rôle |
|---|---|---|
| URL publique du panel | — | adresse que les nodes appellent (obligatoire) |
| URL de l'addon | — | seulement si l'addon est déployé séparément |
| Port du proxy | 28900 | pour les nouvelles nodes |
| Adresses IPv6 listées | 256 | pour les nouvelles nodes (0 à 5000) |
| Lignes rotatives | oui | |
| Proxy réservé au panel | oui | la node n'accepte que les IP publiques du panel (détectées) + la liste en plus |
| Mise à jour automatique | non | |
| Hors ligne après | 30 s | |
| Repli IPv4 pour l'IPv6 | oui | |

## Sécurité

- **Commande d'installation à usage unique**, valable 2 h ; ensuite chaque node a son **propre secret** (seule son empreinte est stockée). Réinstaller une node invalide l'ancien secret.
- Le proxy de la node exige ses identifiants **et** (par défaut) n'accepte que les IP du panel. Il refuse toute destination vers le serveur lui-même ou un réseau privé.
- Les identifiants ne sont jamais montrés aux clients : ils se connectent au panel.
- L'agent tourne en conteneur **privilégié** sur le réseau de l'hôte : nécessaire pour utiliser toutes les adresses IP. Utilisez un serveur dédié à cet usage.

## Prérequis

| | |
|---|---|
| Serveur | Linux x86_64 / arm64 (Ubuntu, Debian, AlmaLinux, Rocky…), accès root, HTTPS sortant vers le panel |
| IPv6 | un /64 attribué au serveur (routé de préférence) |

Repo : [UHQ-Addon-Nodes](https://github.com/BloumeSAS/UHQ-Addon-Nodes) — port interne `3111`.
