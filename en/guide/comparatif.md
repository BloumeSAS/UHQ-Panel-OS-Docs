# Comparison: which proxy panel should you choose?

**UHQ Panel OS** is made to **run and resell an HTTP proxy service**: customer accounts, quotas, IP rotation and a shop, in a single Docker image. Other open-source projects answer other needs. This page says which one to choose, including when it is not ours.

## In short

| Your need | Suitable tool |
|---|---|
| Sell or hand out **HTTP proxies** (rotation, quotas, sticky sessions) | **UHQ Panel OS** |
| Hand out **VLESS, VMess, Trojan or Shadowsocks** access to VPN apps | 3X-UI, Remnawave, PasarGuard or PPanel |
| Drive a **Bright Data** subscription | Bright Data Proxy Manager |
| Publish your **sites and containers** behind a domain name | Traefik, Caddy or Nginx (reverse proxies) |
| A plain proxy server without an interface | 3proxy or Squid |

## Next to other open-source panels

| | UHQ Panel OS | 3X-UI | Remnawave | PasarGuard | PPanel |
|---|---|---|---|---|---|
| Main purpose | Manage and resell HTTP proxies | Xray server panel | Proxy management on Xray | Multi-protocol panel | Multi-protocol subscription sales |
| What the customer uses | HTTP / `CONNECT` | Xray protocols | Xray protocols | VLESS, VMess, Trojan, WireGuard… | 12 protocols |
| VLESS / WireGuard / OpenVPN | As pool **exits** | VLESS and WireGuard as entry | As entry | As entry | As entry |
| Quotas and expiry | Yes | Yes | Yes | Yes | Yes |
| Shop and payments | Free add-ons | — | — | — | Yes |
| Several servers | [Nodes](/en/addons/official/nodes) add-on | Yes | Yes | Yes | Yes |
| Licence | MIT | GPL-3.0 | AGPL-3.0 | AGPL-3.0 | GPL-3.0 |

"—": not highlighted in the project's presentation. Information taken from the public repositories in December 2026; check it before choosing. Found a mistake? [Report it](https://github.com/BloumeSAS/UHQ-Panel-OS/issues).

## What about Traefik, Caddy or Nginx?

They are **reverse proxies**: they receive a website's visitors and send them to the right container. UHQ Panel OS does the opposite: it lets your customers' traffic **go out** through another IP address. The two work together; with Coolify, Traefik even serves the panel's HTTPS.

## When not to choose UHQ Panel OS

- Your customers need a **SOCKS5 entry** or a VPN app: the engine only accepts HTTP proxy connections.
- You want **several panels in a cluster**: the panel and its engine run in a single container.
- You are looking for a plain reverse proxy for your websites.

## What is included

- **Security**: [two-factor authentication](/en/guide/configuration), mandatory for admins if you want, scoped API keys, audit log, IP bans, anti-VPN.
- **Automation**: [REST API](/en/guide/api-v2) with an OpenAPI specification and signed webhooks.
- **Add-ons (plugins)**: 11 free official add-ons and an [open format](/en/addons/overview) to build your own.
- **IP sources**: your servers, [VPNs](/en/guide/vpn), proxy lists or a provider.

[Install UHQ Panel OS](/en/guide/commencer) · [FAQ](/en/guide/faq)
