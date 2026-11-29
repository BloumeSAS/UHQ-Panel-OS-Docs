# Nodes <span class="badge-free">✓ Free</span>

> **Free Add-on by [Bloume SAS](https://bloume.fr)**
> Turn **your own IPv4 / IPv6 servers** into proxies: one command installs everything on the server (Docker included), then the panel monitors and manages it remotely.

::: tip No dependency
Works on its own. Requires **UHQ Panel OS 2.17** or later.
:::

## 🎬 Video

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;margin:16px 0">
  <iframe src="https://www.youtube-nocookie.com/embed/H7gjjAf0CHA" title="Nodes add-on — install, add a node and monitoring" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
</div>

Video: install, adding a node and monitoring — [watch it on YouTube](https://youtu.be/H7gjjAf0CHA) (in French).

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
2. Open the **Nodes** page: the install command is shown right there (single use, valid 2 h, renewed after each install). The panel address is **detected automatically** from the address you open it with.
3. Paste the command on the server over SSH (root or sudo):

```bash
curl -fsSL "https://panel.example.com/addon-proxy/nodes/api/agent/install.sh?t=…" | sudo bash
```

4. When the node is **online**, click **Create the category**: its IPs appear in **Proxy pool** ("Node" provider, exit IP shown). Assign that category to proxy accounts.

### What the script does

**1. Checks, before touching the system** — the script stops with a clear message (and changes nothing) if:

| Check | Condition |
|---|---|
| Rights | run as root |
| System | Linux, x86_64 or arm64 |
| Disk | at least 3 GB free |
| Memory | at least 256 MB free (warning below 512 MB) |
| Panel | name resolved (DNS) and reachable over HTTPS, over IPv4 or IPv6 — on an IPv6-only server facing an IPv4-only panel, the error says to add an IPv6 (AAAA) to the panel or a DNS64/NAT64 |
| Exits | at least one public IPv4 or IPv6; a summary is shown: `dual-stack`, `ipv4-only` or `ipv6-only`, with the detected addresses |

**2. Questions** (with a default value, press Enter to accept): node name (hostname), proxy port, confirmation.
- If the port is already used by another service, another one is offered.
- If a UHQ node is already installed on this server, the script offers to **replace** it: the same node is kept in the panel (same category, same pool lines).

Without an interactive terminal (automated install), defaults are used; available variables: `UHQ_NAME`, `UHQ_PORT`, `UHQ_YES=1`.

**3. Install**: Docker if needed, agent built and started (automatic restart), port opened in `ufw` / `firewalld`. Long steps show a progress indicator; their details go to `/tmp/uhq-node-install.log` and are only shown on failure. Also open the port in your host's firewall if it has one.

**Tracking in the panel**: as soon as the command runs, the Nodes page shows the server "installing" with the current step (checks, configuration, Docker, build, start). If the install is interrupted on the server (Ctrl+C, SSH session closed), it disappears from the panel; if it fails, the reason stays visible for 10 minutes.

::: tip Detected address not reachable from the servers?
If you open the panel through an internal address, enter the public address in **Settings → Extensions → Nodes** (optional "Override the panel URL" field).
:::

::: info Dedicated category
A node has **one** category, created only when you click. Its IPs never go into the shared stock or another category. If you delete the category in the panel, the IPs are removed from the pool.
:::

## IPs used

| Type | What the node does |
|---|---|
| **IPv4** | every public IPv4 of the server (main + failover); the **extra IPv4** you enter are added to the interface automatically |
| **Routed IPv6** (/48, /56 or /64) | the whole prefix is usable: listed addresses (one pool line each) + the rotating line that picks a fresh address on each connection |
| **On-link IPv6** | `ndppd` (bundled in the agent) answers neighbour discovery for the whole prefix; if that is not enough, the listed addresses are added directly to the interface (the kernel answers for them) and only those are used |

Private, Docker and ULA addresses (`10.x`, `192.168.x`, `fd00::`…) are ignored. On every start, the agent:

1. detects the public IPv4 addresses and the widest IPv6 prefix (/48 > /56 > /64) and derives the **node type**: `dual-stack`, `ipv4-only` or `ipv6-only`;
2. **repairs IPv6** if needed: without a default route, it enables `accept_ra=2` to get the gateway announced by the router, then tries the usual `fe80::1` gateway;
3. enables `ip_nonlocal_bind` and the prefix local route, then **tests an exit** with a random address: if it fails (on-link prefix), it starts `ndppd` and tests again;
4. sends its **capabilities** to the panel (type, IPv4, prefix, IPv6 mode, gateway, repair, SMTP), shown on the node card.

An **IPv6-only** node has no IPv4 lines and no IPv4 fallback. A node whose IPv6 is unusable shows a warning and has no IPv6 lines.

::: info Persistence
The agent reapplies the network configuration on every start; Docker restarts the agent when the server boots. No systemd unit is installed on the host.
:::

- **One pool line per IP** (number of listed IPv6 configurable, up to 50,000).
- **Rotation** ("Rotating lines" option): **every connection leaves through another IP**, per-IP lines included — a used IP makes way for the next one (in "assigned addresses" mode it is even replaced on the server by a fresh address of the prefix). Also adds an IPv4 and an IPv6 rotating line. Off, each line keeps its fixed IP.
- **IPv4 lines** (per-node option): off, the node IPv4 address(es) are not added to the pool (IPv6 egress only).
- **Shared category**: set its name in Settings → Extensions → Nodes, then the "Shared category" button on each node: several nodes (and countries) in one category. Each node can also keep its own category.
- **Update**: the card shows "Updating…" until the new agent has started AND prepared the network (don't trust the intermediate restarts).
- **IPv4 fallback** (option): an IPv6 line targeting a site without IPv6 exits through the node IPv4.

::: warning IPv6 and websites
Only sites reachable over IPv6 see IPv6 addresses. Large sites often block a whole /64 at once.
:::

### IPv6 blocked by the host

Some hosts (notably Proxmox VPS with an on-link /64 and the `fe80::1` gateway) only let the server's **main address** out: every other address of the prefix is filtered (anti-spoofing), even when added to the interface. The node card says so ("IPv6 blocked by the host") and IPv4 keeps working. No server setting can work around it: ask the host to **route the prefix to the server** (best) or to **lift the IPv6 filtering** on the machine. The agent retries by itself every 30 minutes (or right away with "Re-read network").

If the interface carries a prefix wider than /64 (/48, /56), the agent first tries the whole prefix, then the /64 of the main address.

Manual check on the server (replace the prefix):

```bash
ip -6 addr add 2001:db8:1:2::1234/128 dev eth0 nodad; sleep 2
curl -6 -sS -m 8 --interface 2001:db8:1:2::1234 https://api6.ipify.org; echo " code=$?"
ip -6 addr del 2001:db8:1:2::1234/128 dev eth0
```

If this times out (code 28) while the main address works, the host is filtering.

## Monitoring and actions

Each node shows: status (online / offline / pending), CPU, RAM, disk, load, active and total connections, traffic, uptime, agent version, IPv4 / IPv6 count, pool sync status. The detail view adds **24-hour charts**, the IP list, configuration, proxy credentials and **agent logs**.

| Action | Effect |
|---|---|
| Restart | restarts the agent container (a few seconds) |
| Stop / start the proxy | the node stays connected but accepts no connections; its IPs are no longer used |
| Update | the agent is rebuilt on the server then replaced (30 s to 2 min); the old one is removed only after a successful build |
| Re-read network | re-detects IPs and the IPv6 prefix |
| Network diagnostics | detailed IPv6 status (addresses, routes, kernel settings, ndppd, exit test with the main address then a random one), in the Logs tab |
| Regenerate IPv6 / change password | pool lines are updated automatically |
| Delete | removes the IPs from the pool; options: uninstall the agent from the server, delete the category |

An offline node (no news for 30 s by default) has its IPs taken out of service in the pool, then back when it returns. Optional **automatic updates** of nodes.

## Settings (Settings → Extensions → Nodes)

| Setting | Default | Role |
|---|---|---|
| Address used by nodes | detected | panel address (or the separately deployed add-on), detected automatically |
| Override the panel / add-on URL | — | optional, if the detected address is not reachable from the servers |
| Proxy port | 28900 | for new nodes |
| Listed IPv6 addresses | 256 | for new nodes (0 to 50,000) |
| Shared category | — | name of the category shared by several nodes (empty = off) |
| Rotating lines | yes | every connection leaves through another IP |
| Proxy reserved to the panel | yes | the node only accepts the panel public IPs (detected) + the extra list |
| Automatic updates | no | |
| Offline after | 30 s | |
| IPv4 fallback for IPv6 | yes | |

## Security

- **Single-use install command**, valid 2 h; afterwards each node has its **own secret** (only its fingerprint is stored). Reinstalling a node invalidates the old secret.
- The node proxy requires its credentials **and** (by default) only accepts panel IPs. It refuses any destination to the server itself or a private network.
- **Outbound SMTP blocked** (ports 25, 465, 587, IPv4 and IPv6) on two levels: the node proxy refuses these ports, and a dedicated `iptables` / `ip6tables` chain (`UHQ_NODE_SMTP`) rejects them for the node IPs only (the rest of the server is untouched). It is removed on uninstall.
- Credentials are never shown to customers: they connect to the panel.
- The agent runs as a **privileged** container on the host network: required to use every IP address. Use a server dedicated to this purpose.

## Requirements

| | |
|---|---|
| Server | Linux x86_64 / arm64 (Ubuntu, Debian, AlmaLinux, Rocky…), root access, outbound HTTPS to the panel |
| IPv6 | a /48, /56 or /64 assigned to the server (routed preferably) |

Repo: [UHQ-Addon-Nodes](https://github.com/BloumeSAS/UHQ-Addon-Nodes) — internal port `3111`.
