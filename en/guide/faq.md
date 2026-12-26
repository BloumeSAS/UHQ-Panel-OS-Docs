# Frequently asked questions

## What is UHQ Panel OS?

An open-source panel you install on your own server to manage, monitor and resell HTTP proxies. A single Docker image contains the API, the interface and the proxy engine. It is developed by Bloume SAS.

## Is it free?

Yes. The code is under the MIT licence and the 11 official add-ons are free. You only pay for your server and, if you buy any, your proxies.

## Is it a reverse proxy like Traefik?

No. Traefik sends visitors to your websites. UHQ Panel OS lets your customers' traffic go out through other IP addresses. See the [comparison](/en/guide/comparatif).

## How do I install it with Docker?

With Docker Compose or Coolify, from the `bloumesas/uhq-panel-os` image, available for amd64 and arm64. The [installation wizard](/en/guide/commencer) gives the commands step by step.

## What server do I need?

At least 2 cores, 4 GB of memory and 20 GB of disk. For production, 4 cores, 8 GB and 40 GB are recommended. See [Installation](/en/guide/installation).

## Can it handle a large deployment?

Yes, on one powerful server: tens of thousands of stored proxies or VPNs, with tunnels grouped to save memory. To add IP addresses, the [Nodes](/en/addons/official/nodes) add-on connects other servers. The panel itself does not spread over several containers.

## Is there two-factor authentication (2FA)?

Yes, with an authenticator app and 10 recovery codes. A setting makes it mandatory for every administrator.

## How do API keys work?

Each key can be limited to certain permissions and to its owner's accounts, then deleted at any time. [API v2](/en/guide/api-v2) is described by an OpenAPI specification.

## Can I add plugins?

Yes, they are called [add-ons](/en/addons/overview). Official add-ons provide a shop, a balance, analytics, tickets, referral, a status page and nodes. A simple `uhq-manifest.json` file is enough to declare your own.

## Which protocols are supported?

Your customers connect with an HTTP proxy, using `CONNECT` for HTTPS. There is no SOCKS5 entry. Pool proxies can be HTTP, SOCKS4 or SOCKS5, and OpenVPN, WireGuard or V2Ray VPNs can be used as exits.

## Can I use VPNs as proxies?

Yes. Import a file, an address or a subscription: each VPN becomes a proxy of the chosen category. See [VPN in categories](/en/guide/vpn).

## How do I sell proxies with it?

Enable the Orders and Wallet add-ons: pay-per-GB, Stripe, PayPal or crypto payments, PDF invoices and automatic delivery. The [reseller guide](/en/guide/revendeurs) describes the whole journey.

## How do I update without losing data?

Redeploy the latest image: the data stays in PostgreSQL and in the volumes. A backup can be started just before. See [Updates](/en/guide/mises-a-jour).

## Where can I get help or report a vulnerability?

Open an issue on [GitHub](https://github.com/BloumeSAS/UHQ-Panel-OS/issues) for a question or a bug. For a vulnerability, use the private report described in [SECURITY.md](https://github.com/BloumeSAS/UHQ-Panel-OS/blob/main/SECURITY.md).
