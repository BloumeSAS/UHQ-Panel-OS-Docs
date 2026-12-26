# Comparatif : quel panel proxy choisir ?

**UHQ Panel OS** sert à **exploiter et revendre un service de proxies HTTP** : des comptes clients, des quotas, une rotation d'IP et une boutique, dans une seule image Docker. D'autres projets open source répondent à d'autres besoins. Cette page dit lequel choisir, y compris quand ce n'est pas le nôtre.

## En bref

| Votre besoin | Outil adapté |
|---|---|
| Vendre ou distribuer des **proxies HTTP** (rotation, quotas, sessions fixes) | **UHQ Panel OS** |
| Distribuer des accès **VLESS, VMess, Trojan ou Shadowsocks** à des applications VPN | 3X-UI, Remnawave, PasarGuard ou PPanel |
| Piloter un abonnement **Bright Data** | Bright Data Proxy Manager |
| Publier vos **sites et conteneurs** derrière un nom de domaine | Traefik, Caddy ou Nginx (reverse proxies) |
| Un simple serveur proxy, sans interface | 3proxy ou Squid |

## Face aux panels open source

| | UHQ Panel OS | 3X-UI | Remnawave | PasarGuard | PPanel |
|---|---|---|---|---|---|
| Usage principal | Gérer et revendre des proxies HTTP | Panel de serveurs Xray | Gestion de proxies sur Xray | Panel multi-protocoles | Vente d'abonnements multi-protocoles |
| Ce que le client utilise | HTTP / `CONNECT` | Protocoles Xray | Protocoles Xray | VLESS, VMess, Trojan, WireGuard… | 12 protocoles |
| VLESS / WireGuard / OpenVPN | Comme **sorties** du pool | VLESS et WireGuard en entrée | En entrée | En entrée | En entrée |
| Quotas et expiration | Oui | Oui | Oui | Oui | Oui |
| Boutique et paiements | Addons gratuits | — | — | — | Oui |
| Plusieurs serveurs | Addon [Nodes](/addons/official/nodes) | Oui | Oui | Oui | Oui |
| Licence | MIT | GPL-3.0 | AGPL-3.0 | AGPL-3.0 | GPL-3.0 |

« — » : non mis en avant dans la présentation du projet. Informations relevées dans les dépôts publics en décembre 2026 ; vérifiez-les avant de choisir. Une erreur ? [Signalez-la](https://github.com/BloumeSAS/UHQ-Panel-OS/issues).

## Et Traefik, Caddy ou Nginx ?

Ce sont des **reverse proxies** : ils reçoivent les visiteurs d'un site et les envoient vers le bon conteneur. UHQ Panel OS fait l'inverse : il fait **sortir** le trafic de vos clients par une autre adresse IP. Les deux se complètent ; avec Coolify, Traefik sert d'ailleurs le HTTPS du panel.

## Quand ne pas choisir UHQ Panel OS

- Vos clients ont besoin d'une **entrée SOCKS5** ou d'une application VPN : le moteur n'accepte que du proxy HTTP en entrée.
- Vous voulez **plusieurs panels en grappe** : le panel et son moteur tournent dans un seul conteneur.
- Vous cherchez un simple reverse proxy pour vos sites.

## Ce qui est inclus

- **Sécurité** : [double authentification](/guide/configuration), obligatoire pour les admins si vous le voulez, clés API à portée limitée, journal d'audit, IP bannies, anti-VPN.
- **Automatisation** : [API REST](/guide/api-v2) avec spécification OpenAPI et webhooks signés.
- **Addons (plugins)** : 11 addons officiels gratuits et un [format ouvert](/addons/overview) pour créer le vôtre.
- **Sources d'IP** : vos serveurs, des [VPN](/guide/vpn), des listes de proxies ou un fournisseur.

[Installer UHQ Panel OS](/guide/commencer) · [Questions fréquentes](/guide/faq)
