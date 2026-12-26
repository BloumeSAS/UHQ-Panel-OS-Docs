# Questions fréquentes

## Qu'est-ce qu'UHQ Panel OS ?

Un panel open source, à installer sur votre propre serveur, pour gérer, surveiller et revendre des proxies HTTP. Une seule image Docker contient l'API, l'interface et le moteur proxy. Il est développé par Bloume SAS.

## Est-ce gratuit ?

Oui. Le code est sous licence MIT et les 11 addons officiels sont gratuits. Vous payez seulement votre serveur et, si vous en achetez, vos proxies.

## Est-ce un reverse proxy comme Traefik ?

Non. Traefik envoie les visiteurs vers vos sites. UHQ Panel OS fait sortir le trafic de vos clients par d'autres adresses IP. Voir le [comparatif](/guide/comparatif).

## Comment l'installer avec Docker ?

Avec Docker Compose ou Coolify, à partir de l'image `bloumesas/uhq-panel-os`, disponible pour amd64 et arm64. L'[assistant d'installation](/guide/commencer) donne les commandes pas à pas.

## Quel serveur faut-il ?

Au minimum 2 cœurs, 4 Go de mémoire et 20 Go de disque. Pour la production, 4 cœurs, 8 Go et 40 Go sont recommandés. Voir l'[installation](/guide/installation).

## Peut-il gérer un gros volume ?

Oui, sur un seul serveur puissant : plusieurs dizaines de milliers de proxies ou de VPN en stock et des tunnels regroupés pour économiser la mémoire. Pour ajouter des adresses IP, l'addon [Nodes](/addons/official/nodes) relie d'autres serveurs. Le panel lui-même ne se répartit pas sur plusieurs conteneurs.

## Y a-t-il une double authentification (2FA) ?

Oui, avec une application de codes et 10 codes de secours. Un réglage la rend obligatoire pour tous les administrateurs.

## Comment fonctionnent les clés API ?

Chaque clé peut être limitée à certains droits et aux comptes de son propriétaire, puis supprimée à tout moment. L'[API v2](/guide/api-v2) est décrite par une spécification OpenAPI.

## Peut-on ajouter des plugins ?

Oui, ce sont les [addons](/addons/overview). Les addons officiels ajoutent une boutique, un solde, des statistiques, des tickets, le parrainage, une page d'état et des nodes. Un simple fichier `uhq-manifest.json` suffit pour déclarer le vôtre.

## Quels protocoles sont acceptés ?

Vos clients se connectent en proxy HTTP, avec `CONNECT` pour le HTTPS. Il n'y a pas d'entrée SOCKS5. Les proxies du pool peuvent être en HTTP, SOCKS4 ou SOCKS5, et des VPN OpenVPN, WireGuard ou V2Ray peuvent servir de sorties.

## Peut-on utiliser des VPN comme proxies ?

Oui. Importez un fichier, une adresse ou un abonnement : chaque VPN devient un proxy de la catégorie choisie. Voir [VPN dans les catégories](/guide/vpn).

## Comment vendre des proxies avec ?

Activez les addons Orders et Wallet : vente au Go, paiements Stripe, PayPal ou crypto, factures PDF et livraison automatique. Le [guide du revendeur](/guide/revendeurs) décrit le parcours complet.

## Comment mettre à jour sans perdre de données ?

Redéployez la dernière image : les données restent dans PostgreSQL et dans les volumes. Une sauvegarde peut être lancée juste avant. Voir [Mises à jour](/guide/mises-a-jour).

## Où demander de l'aide ou signaler une faille ?

Ouvrez une issue sur [GitHub](https://github.com/BloumeSAS/UHQ-Panel-OS/issues) pour une question ou un bug. Pour une faille, utilisez le signalement privé décrit dans [SECURITY.md](https://github.com/BloumeSAS/UHQ-Panel-OS/blob/main/SECURITY.md).
