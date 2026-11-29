# Nodes <span class="badge-free">✓ Free</span>

> **Free Add-on by [Bloume SAS](https://bloume.fr)**
> Turn **your own IPv4 / IPv6 servers** into proxies: one command installs everything on the server (Docker included), then the panel monitors and manages it remotely.

::: tip No dependency
Works on its own. Requires **UHQ Panel OS 2.17** or later.
:::

## How it works

```
Customer ──► panel (port 990) ──► node proxy (port 28900, panel IPs only) ──► Internet, from the chosen IPv4 / IPv6
                 ▲
Agent ───────────┘ heartbeat every 5 s (stats, IPs) ◄── configuration + commands
```

- Each server runs an **agent** in a Docker container (`uhq-node`). It connects **out** to the panel: no management port to open, only the proxy port.
- Your customers always connect **to the panel**: quotas, accounts and logs stay managed by the panel. The node is only an exit.

## Install a node

1. **Extensions → Nodes → Enable**.
2. **Settings → Extensions → Nodes**: set the **public panel URL** (e.g. `https://panel.example.com`), reachable from the servers.
3. **Nodes** page → **Add a node** (name, port, number of IPv6, extra IPv4, IPv6 prefix if needed).
4. Copy the command and paste it on the server over SSH (root or sudo):

```bash
curl -fsSL "https://panel.example.com/addon-proxy/nodes/api/agent/install.sh?t=…" | sudo bash
```

The script installs Docker if needed, builds the agent **on the server**, starts it (automatic restart) and opens the port in `ufw` / `firewalld`. Also open the port in your host's firewall if it has one.

5. When the node is **online**, click **Create the category**: its IPs appear in **Proxy pool** ("Node" provider, exit IP shown). Assign that category to proxy accounts.

::: info Dedicated category
A node has **one** category, created only when you click. Its IPs never go into the shared stock or another category. If you delete the category in the panel, the IPs are removed from the pool.
:::

## IPs used

| Type | What the node does |
|---|---|
| **IPv4** | every public IPv4 of the server; the **extra IPv4** you enter are added to the interface automatically |
| **Routed IPv6 /64** | the whole prefix is usable: listed addresses (one pool line each) + the rotating line that picks a fresh address on each connection |
| **On-link IPv6 /64** | the node answers neighbour discovery (NDP) for the listed addresses: only those are used |

The mode is detected automatically (exit test with a random address of the prefix) and shown on the node card.

- **One pool line per IP** (number of listed IPv6 configurable, up to 5000).
- **Rotating lines** (option): one line that changes IPv4, one that changes IPv6 on every connection.
- **IPv4 fallback** (option): an IPv6 line targeting a site without IPv6 exits through the node IPv4.

::: warning IPv6 and websites
Only sites reachable over IPv6 see IPv6 addresses. Large sites often block a whole /64 at once.
:::

## Monitoring and actions

Each node shows: status (online / offline / pending), CPU, RAM, disk, load, active and total connections, traffic, uptime, agent version, IPv4 / IPv6 count, pool sync status. The detail view adds **24-hour charts**, the IP list, configuration, proxy credentials and **agent logs**.

| Action | Effect |
|---|---|
| Restart | restarts the agent container (a few seconds) |
| Stop / start the proxy | the node stays connected but accepts no connections; its IPs are no longer used |
| Update | the agent is rebuilt on the server then replaced (30 s to 2 min); the old one is removed only after a successful build |
| Re-read network | re-detects IPs and the IPv6 prefix |
| Regenerate IPv6 / change password | pool lines are updated automatically |
| Delete | removes the IPs from the pool; options: uninstall the agent from the server, delete the category |

An offline node (no news for 30 s by default) has its IPs taken out of service in the pool, then back when it returns. Optional **automatic updates** of nodes.

## Settings (Settings → Extensions → Nodes)

| Setting | Default | Role |
|---|---|---|
| Public panel URL | — | address nodes call (required) |
| Add-on URL | — | only if the add-on is deployed separately |
| Proxy port | 28900 | for new nodes |
| Listed IPv6 addresses | 256 | for new nodes (0 to 5000) |
| Rotating lines | yes | |
| Proxy reserved to the panel | yes | the node only accepts the panel public IPs (detected) + the extra list |
| Automatic updates | no | |
| Offline after | 30 s | |
| IPv4 fallback for IPv6 | yes | |

## Security

- **Single-use install command**, valid 2 h; afterwards each node has its **own secret** (only its fingerprint is stored). Reinstalling a node invalidates the old secret.
- The node proxy requires its credentials **and** (by default) only accepts panel IPs. It refuses any destination to the server itself or a private network.
- Credentials are never shown to customers: they connect to the panel.
- The agent runs as a **privileged** container on the host network: required to use every IP address. Use a server dedicated to this purpose.

## Requirements

| | |
|---|---|
| Server | Linux x86_64 / arm64 (Ubuntu, Debian, AlmaLinux, Rocky…), root access, outbound HTTPS to the panel |
| IPv6 | a /64 assigned to the server (routed preferably) |

Repo: [UHQ-Addon-Nodes](https://github.com/BloumeSAS/UHQ-Addon-Nodes) — internal port `3111`.
