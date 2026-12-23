# Security (BloumeID) <span class="badge-free">✓ Free</span>

> **Free Add-on by [Bloume SAS](https://bloume.fr)**
> Protects **sign-in**, **sign-up** and **password reset** with device fingerprinting, powered by **[BloumeID](https://github.com/BloumeSAS/BloumeID)** — Bloume SAS's open-source anti-fraud SDK.

::: warning A BloumeID instance is required
The add-on bundles no engine: it uses **your** [BloumeID](https://github.com/BloumeSAS/BloumeID) instance (open source, self-hosted). Without its URL and both keys, **nothing is protected**. Requires **UHQ Panel OS 2.16** or later.
:::

## 🎬 Video

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;margin:16px 0">
  <iframe src="https://www.youtube-nocookie.com/embed/kQJuCGh7cV8" title="Security (BloumeID) add-on — install, test and overview" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
</div>

Video: install, test and overview — [watch it on YouTube](https://youtu.be/kQJuCGh7cV8).

## Set up BloumeID

1. Deploy BloumeID (Docker Compose or Coolify) from its open-source repository: **[github.com/BloumeSAS/BloumeID](https://github.com/BloumeSAS/BloumeID)**.
2. In its console, create a **site** and add your panel's domain to the allowed domains.
3. In the panel, **Settings → Extensions → Security (BloumeID)**: instance URL, public key `bid_pub_…`, secret key `bid_sec_…`.
4. **Security (BloumeID)** menu → **Test my browser**: the test must report "Verified by: bloumeid".

Until one verification succeeds with the keys entered, the add-on **only observes**: a wrong key or a missing domain cannot lock everyone out.

## How it works

1. The **Sign in**, **Sign up** and **Forgot password** pages load `sdk.js` from the add-on, which loads the script of your BloumeID instance.
2. BloumeID identifies the browser; the add-on **verifies the result server side** with the secret key, computes a **risk score** (0 to 100) and returns a **single-use token** (10 minutes).
3. The panel attaches the token to the request and asks for a decision: **allowed**, **flagged** or **blocked**.

Sign-in is checked **after** the password: a wrong password reveals nothing, and administrators can be exempted.

::: warning Upgrading from 1.x
ThumbmarkJS, FingerprintJS, Fingerprint.com Pro and the offline mode were removed. After the upgrade, protection stays off until BloumeID is configured.
:::

## What raises the score

| Signal | Default effect |
|---|---|
| Bot / automation tool | +80 (blocking) |
| Spoofed browser (anti-detect, tampered functions) | +45 |
| No token (page bypassed, direct API call) | 100 if "token required" |
| Token from another action / expired | +50 / 100 |
| Too many accounts on the device (sign-up) | +80 |
| Too many sign-ups in 24 h on the device | +60 |
| Banned device | 100 |
| VPN / Tor / proxy / datacenter  | +40 if penalised, otherwise +10 |

Above the **block threshold** (70 by default) the request is refused; above the **flag threshold** (40) it goes through but is marked.

## Settings

As for every official add-on, configuration lives in the panel: **Settings → Extensions → Security (BloumeID)**.

| Setting | Default | Role |
|---|---|---|
| Mode | Active protection | **Observation**: nothing is blocked, everything is logged (ideal to tune thresholds) |
| Protect sign-in / sign-up / password reset | Yes | Checked actions |
| Token required | Yes | A request without a token is suspicious |
| Never block administrators | Yes | Their sign-ins are flagged, never refused |
| Allow if the add-on does not answer | Yes | Otherwise sign-ins are refused while the add-on is unavailable |
| Block / flag thresholds | 70 / 40 | Risk score |
| Max accounts per device / max sign-ups in 24 h | 3 / 2 | 0 = unlimited |
| Block bots / spoofed browsers | Yes / Yes | |
| Penalise VPN, Tor, proxies | No | Your customers often use proxies: enable with care |
| BloumeID instance | — | URL, public key `bid_pub_…`, secret key `bid_sec_…` (**required**) |
| "Protected by BloumeID" badge | Yes | Under the forms |

Secret keys are masked and only revealed after your password. The panel automatically allows your BloumeID instance's domain in its Content Security Policy (CSP).

## Monitoring

**Security (BloumeID)** menu (administrators):

- **Overview**: checks over the last 24 h, blocked, flagged, 14-day chart, most frequent signals, BloumeID connection status;
- **Events**: every analysed sign-in / sign-up, with score, signals and decision (and what active protection would have decided in observation mode);
- **Devices**: accounts seen on each device, **ban** a device;
- **Test**: identifies your browser and shows the analysis.

Every user has an **Account security** page (top menu): their devices, latest sign-ins and a test of their browser.

## For other add-ons

Internal API (panel API key, `X-Panel-Key` header):

- `POST /api/internal/check` `{ action, token, ip, email, user_id, role }` → `{ decision, score, reasons, event_id }`;
- `POST /api/internal/link` `{ event_id, user_id, email }` links a newly created account to the device;
- `GET /api/internal/panel-config`: protected actions and CSP origins.

## Activation

**Extensions → Security → Enable**. Repo: [UHQ-Addon-Security](https://github.com/BloumeSAS/UHQ-Addon-Security).

| Variable | Default | Role |
|---|---|---|
| `PORT` | `3110` | Listening port |
| `PANEL_URL` / `PANEL_API_KEY` | — | Token checks, panel ↔ add-on calls, backup |
| `DB_PATH` | `./security-data.json` | Data file |
