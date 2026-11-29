# Nodes <span class="badge-free">✓ Gratuit</span>

> **Free Addon by [Bloume SAS](https://bloume.fr)**
> Transformez **vos propres serveurs IPv4 / IPv6** en proxies : une commande installe tout sur le serveur (Docker compris), le panel le supervise et le pilote ensuite à distance.

::: tip Aucune dépendance
Fonctionne seul. Requiert **UHQ Panel OS 2.17** ou plus récent.
:::

## 🎬 Vidéo

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;margin:16px 0">
  <iframe src="https://www.youtube-nocookie.com/embed/H7gjjAf0CHA" title="Addon Nodes — installation, ajout d’une node et suivi" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
</div>

Vidéo : installation, ajout d'une node et suivi — [la regarder sur YouTube](https://youtu.be/H7gjjAf0CHA).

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
2. Ouvrez la page **Nodes** : la commande d'installation y est affichée directement (usage unique, valable 2 h, renouvelée après chaque installation). L'adresse du panel est **détectée automatiquement** à partir de l'adresse par laquelle vous l'ouvrez.
3. Collez la commande sur le serveur en SSH (root ou sudo) :

```bash
curl -fsSL "https://panel.exemple.fr/addon-proxy/nodes/api/agent/install.sh?t=…" | sudo bash
```

4. Quand la node est **en ligne**, cliquez sur **Créer la catégorie** : ses IP apparaissent dans **Pool de proxies** (fournisseur « Node », IP de sortie affichée). Attribuez cette catégorie aux comptes proxy.

### Ce que fait le script

**1. Vérifications, avant de toucher au système** — le script s'arrête avec un message clair (et ne modifie rien) si :

| Vérification | Condition |
|---|---|
| Droits | exécuté en root |
| Système | Linux, x86_64 ou arm64 |
| Disque | au moins 3 Go libres |
| Mémoire | au moins 256 Mo libres (avertissement sous 512 Mo) |
| Panel | nom résolu (DNS) et joignable en HTTPS, en IPv4 ou en IPv6 — sur un serveur IPv6 seule face à un panel IPv4 seule, l'erreur indique d'ajouter une IPv6 (AAAA) au panel ou un DNS64/NAT64 |
| Sorties | au moins une IPv4 ou une IPv6 publique ; un résumé est affiché : `dual-stack`, `ipv4-only` ou `ipv6-only`, avec les adresses détectées |

**2. Questions** (avec une valeur par défaut, Entrée pour l'accepter) : nom de la node (nom d'hôte), port du proxy, confirmation.
- Si le port est déjà utilisé par un autre service, un autre est proposé.
- Si une node UHQ est déjà installée sur ce serveur, le script propose de la **remplacer** : la même fiche est reprise dans le panel (même catégorie, mêmes lignes du pool).

Sans terminal interactif (installation automatisée), les valeurs par défaut sont utilisées ; variables possibles : `UHQ_NAME`, `UHQ_PORT`, `UHQ_YES=1`.

**3. Installation** : Docker si besoin, construction et démarrage de l'agent (redémarrage automatique), ouverture du port dans `ufw` / `firewalld`. Les étapes longues affichent un indicateur d'attente ; leur détail est écrit dans `/tmp/uhq-node-install.log` et affiché seulement en cas d'échec. Ouvrez aussi le port dans le pare-feu de l'hébergeur s'il en a un.

**Suivi dans le panel** : dès que la commande est lancée, la page Nodes affiche le serveur « en cours d'installation » avec l'étape atteinte (vérifications, configuration, Docker, construction, démarrage). Si l'installation est interrompue sur le serveur (Ctrl+C, session SSH fermée), elle disparaît du panel ; si elle échoue, la raison reste affichée 10 minutes.

::: tip Adresse détectée non joignable depuis les serveurs ?
Si vous ouvrez le panel par une adresse interne, renseignez l'adresse publique dans **Paramètres → Extensions → Nodes** (champ facultatif « Remplacer l'URL du panel »).
:::

::: info Catégorie dédiée
Une node n'a **qu'une** catégorie, créée seulement sur votre clic. Ses IP ne vont jamais dans le stock partagé ni dans une autre catégorie. Si vous supprimez la catégorie dans le panel, les IP sont retirées du pool.
:::

## Les IP utilisées

| Type | Ce que fait la node |
|---|---|
| **IPv4** | toutes les IPv4 publiques du serveur (principale + failover) ; les **IPv4 supplémentaires** saisies sont ajoutées à l'interface automatiquement |
| **IPv6 routé** (/48, /56 ou /64) | tout le préfixe est utilisable : les adresses listées (une ligne du pool chacune) + la ligne rotative qui tire une adresse neuve à chaque connexion |
| **IPv6 « sur le lien »** | `ndppd` (inclus dans l'agent) répond aux demandes de voisinage pour tout le préfixe ; si cela ne suffit pas, les adresses listées sont posées directement sur l'interface (le noyau y répond lui-même) et seules celles-ci sont utilisées |

Les adresses privées, Docker et ULA (`10.x`, `192.168.x`, `fd00::`…) sont ignorées. À chaque démarrage, l'agent :

1. détecte les IPv4 publiques et le préfixe IPv6 le plus large (/48 > /56 > /64) et en déduit le **type de node** : `dual-stack`, `ipv4-only` ou `ipv6-only` ;
2. **répare l'IPv6** si besoin : sans route par défaut, il active `accept_ra=2` pour récupérer la passerelle annoncée par le routeur, puis essaie la passerelle usuelle `fe80::1` ;
3. active `ip_nonlocal_bind` et la route locale du préfixe, puis **teste une sortie** avec une adresse prise au hasard : si elle échoue (préfixe « sur le lien »), il démarre `ndppd` et refait le test ;
4. envoie au panel ses **capacités** (type, IPv4, préfixe, mode IPv6, passerelle, réparation, SMTP), affichées sur la carte de la node.

Une node **IPv6 seule** n'a pas de lignes IPv4 et pas de repli IPv4. Une node dont l'IPv6 est inutilisable affiche une alerte et n'a pas de lignes IPv6.

::: info Persistance
La configuration réseau est réappliquée par l'agent à chaque démarrage ; Docker relance l'agent au démarrage du serveur. Aucune unité systemd n'est installée sur l'hôte.
:::

- **Une ligne du pool par IP** (nombre d'IPv6 listées réglable, jusqu'à 50 000).
- **Rotation** (option « Lignes rotatives ») : **chaque connexion sort par une autre IP**, lignes par IP comprises — une IP utilisée laisse la place à la suivante (en mode « adresses posées », elle est même remplacée sur le serveur par une adresse neuve du préfixe). Ajoute aussi une ligne rotative IPv4 et une IPv6. Désactivée, chaque ligne garde son IP fixe.
- **Lignes IPv4** (option par node) : désactivée, la ou les IPv4 de la node ne sont pas ajoutées au pool (sortie IPv6 seulement).
- **Catégorie commune** : réglez son nom dans Paramètres → Extensions → Nodes, puis bouton « Catégorie commune » sur chaque node : plusieurs nodes (et pays) dans une seule catégorie. Chaque node peut aussi garder sa propre catégorie.
- **Mise à jour** : la carte affiche « Mise à jour en cours… » jusqu'à ce que le nouvel agent ait démarré ET préparé le réseau (ne vous fiez pas aux redémarrages intermédiaires).
- **Repli IPv4** (option) : une ligne IPv6 qui vise un site sans IPv6 sort par l'IPv4 de la node.

::: warning IPv6 et sites
Seuls les sites joignables en IPv6 voient les adresses IPv6. Les grands sites bloquent souvent un /64 entier d'un coup.
:::

### IPv6 bloquée par l'hébergeur

Certains hébergeurs (notamment des VPS Proxmox avec un /64 « sur le lien » et la passerelle `fe80::1`) ne laissent sortir que l'**adresse principale** du serveur : toute autre adresse du préfixe est filtrée (anti-usurpation), même posée sur l'interface. La carte de la node l'indique (« IPv6 bloquée par l'hébergeur ») et l'IPv4 continue de fonctionner. Aucun réglage du serveur ne peut le contourner : demandez à l'hébergeur de **router le préfixe vers le serveur** (le mieux) ou de **lever le filtrage IPv6** de la machine. L'agent réessaie seul toutes les 30 minutes (ou tout de suite avec « Relire le réseau »).

Si l'interface porte un préfixe plus large que /64 (/48, /56), l'agent essaie d'abord tout ce préfixe, puis le /64 de l'adresse principale.

Vérification manuelle sur le serveur (remplacez le préfixe) :

```bash
ip -6 addr add 2001:db8:1:2::1234/128 dev eth0 nodad; sleep 2
curl -6 -sS -m 8 --interface 2001:db8:1:2::1234 https://api6.ipify.org; echo " code=$?"
ip -6 addr del 2001:db8:1:2::1234/128 dev eth0
```

Si cette commande expire (code 28) alors que l'adresse principale fonctionne, c'est un filtrage de l'hébergeur.

## Supervision et actions

Chaque node affiche : état (en ligne / hors ligne / en attente), CPU, RAM, disque, charge, connexions actives et totales, trafic, durée de fonctionnement, version de l'agent, nombre d'IPv4 / IPv6, état de la synchronisation avec le pool. Le détail ajoute des **graphiques sur 24 h**, la liste des IP, la configuration, les identifiants du proxy et les **journaux de l'agent**.

| Action | Effet |
|---|---|
| Redémarrer | redémarre le conteneur de l'agent (quelques secondes) |
| Arrêter / démarrer le proxy | la node reste connectée mais n'accepte plus de connexions ; ses IP ne sont plus utilisées |
| Mettre à jour | l'agent est reconstruit sur le serveur puis remplacé (30 s à 2 min) ; l'ancien n'est retiré qu'après une construction réussie |
| Relire le réseau | redétecte les IP et le préfixe IPv6 |
| Diagnostic réseau | état IPv6 détaillé (adresses, routes, réglages du noyau, ndppd, test de sortie avec l'adresse principale puis une adresse au hasard), dans l'onglet Journaux |
| Régénérer les IPv6 / changer le mot de passe | les lignes du pool sont mises à jour automatiquement |
| Supprimer | retire les IP du pool ; option : désinstaller l'agent du serveur, supprimer la catégorie |

Une node hors ligne (plus de nouvelles depuis 30 s par défaut) voit ses IP mises hors service dans le pool, puis remises en service à son retour. **Mise à jour automatique** des nodes en option.

## Réglages (Paramètres → Extensions → Nodes)

| Réglage | Défaut | Rôle |
|---|---|---|
| Adresse utilisée par les nodes | détectée | adresse du panel (ou de l'addon déployé séparément), détectée automatiquement |
| Remplacer l'URL du panel / de l'addon | — | facultatif, si l'adresse détectée n'est pas joignable depuis les serveurs |
| Port du proxy | 28900 | pour les nouvelles nodes |
| Adresses IPv6 listées | 256 | pour les nouvelles nodes (0 à 50 000) |
| Catégorie commune | — | nom de la catégorie partagée par plusieurs nodes (vide = désactivé) |
| Lignes rotatives | oui | chaque connexion sort par une autre IP |
| Proxy réservé au panel | oui | la node n'accepte que les IP publiques du panel (détectées) + la liste en plus |
| Mise à jour automatique | non | |
| Hors ligne après | 30 s | |
| Repli IPv4 pour l'IPv6 | oui | |

## Sécurité

- **Commande d'installation à usage unique**, valable 2 h ; ensuite chaque node a son **propre secret** (seule son empreinte est stockée). Réinstaller une node invalide l'ancien secret.
- Le proxy de la node exige ses identifiants **et** (par défaut) n'accepte que les IP du panel. Il refuse toute destination vers le serveur lui-même ou un réseau privé.
- **SMTP sortant bloqué** (ports 25, 465, 587, en IPv4 et IPv6) à deux niveaux : le proxy de la node refuse ces ports, et une chaîne `iptables` / `ip6tables` dédiée (`UHQ_NODE_SMTP`) les rejette pour les IP de la node uniquement (le reste du serveur n'est pas touché). Elle est retirée à la désinstallation.
- Les identifiants ne sont jamais montrés aux clients : ils se connectent au panel.
- L'agent tourne en conteneur **privilégié** sur le réseau de l'hôte : nécessaire pour utiliser toutes les adresses IP. Utilisez un serveur dédié à cet usage.

## Prérequis

| | |
|---|---|
| Serveur | Linux x86_64 / arm64 (Ubuntu, Debian, AlmaLinux, Rocky…), accès root, HTTPS sortant vers le panel |
| IPv6 | un /48, /56 ou /64 attribué au serveur (routé de préférence) |

Repo : [UHQ-Addon-Nodes](https://github.com/BloumeSAS/UHQ-Addon-Nodes) — port interne `3111`.
