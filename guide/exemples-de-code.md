# Exemples de code

Le moteur de UHQ Panel OS est un **proxy HTTP** (avec `CONNECT` pour le HTTPS). Il écoute sur le port `990` (ou sur le port dédié d'un compte) et attend un identifiant et un mot de passe de **compte proxy**. Il n'accepte **pas** de SOCKS5 en entrée.

Dans tous les exemples, remplacez `prx.exemple.com`, `mon-compte` et `mon-mot-de-passe` par les valeurs affichées dans **Mes proxies** (ou le générateur de connexion du panel).

## Session collante (même IP de sortie)

Ajoutez `-session-<texte>` à l'identifiant : tant que la même valeur est utilisée (et pendant la durée de session du compte), la même IP de sortie est réutilisée. Une valeur différente donne une autre IP.

```text
mon-compte-session-abc123
```

## Options dans l'identifiant (facultatif)

Vous pouvez compléter l'identifiant pour une seule connexion, **sans rien changer aux réglages du compte**. Toutes les options sont facultatives et s'ajoutent à la suite de l'identifiant, dans n'importe quel ordre :

| Option | Exemple | Effet |
|---|---|---|
| `-country-xx` | `mon-compte-country-fr` | choisit le pays de sortie (code à 2 lettres) |
| `-session-texte` | `mon-compte-session-abc123` | garde la même IP de sortie |
| `-ttl-secondes` | `mon-compte-session-abc123-ttl-600` | durée de la session, en secondes |

```text
mon-compte-country-fr-session-abc123-ttl-600
```

- Les options **ne peuvent que restreindre** le compte : si le compte a un filtre pays (par exemple `FR,DE`), un pays hors de cette liste est refusé avec l'erreur `UHQ_COUNTRY_NOT_ALLOWED` ; `-ttl-` peut raccourcir la durée de session du compte, jamais l'allonger.
- Un identifiant classique (sans options) fonctionne **exactement comme avant**. La ville et l'ASN ne sont pas encore pris en charge.
- Un administrateur peut désactiver ces options dans **Paramètres → Proxy** (« Options dans l'identifiant »).
- Le générateur de connexion du panel (**Options avancées**) construit l'identifiant à votre place.

## curl

```bash
curl -x http://mon-compte:mon-mot-de-passe@prx.exemple.com:990 https://api.ipify.org
# IP fixe pendant la session :
curl -x http://mon-compte-session-abc123:mon-mot-de-passe@prx.exemple.com:990 https://api.ipify.org
```

## Python (requests)

```python
import requests

proxy = "http://mon-compte-session-abc123:mon-mot-de-passe@prx.exemple.com:990"
r = requests.get("https://api.ipify.org", proxies={"http": proxy, "https": proxy}, timeout=30)
print(r.text)
```

## Node.js (undici)

```js
import { ProxyAgent, fetch } from 'undici';

const dispatcher = new ProxyAgent('http://mon-compte-session-abc123:mon-mot-de-passe@prx.exemple.com:990');
const res = await fetch('https://api.ipify.org', { dispatcher });
console.log(await res.text());
```

## Playwright

```js
import { chromium } from 'playwright';

const browser = await chromium.launch({
  proxy: {
    server: 'http://prx.exemple.com:990',
    username: 'mon-compte-session-abc123',
    password: 'mon-mot-de-passe',
  },
});
const page = await browser.newPage();
await page.goto('https://api.ipify.org');
console.log(await page.textContent('body'));
await browser.close();
```

## Puppeteer

```js
import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({ args: ['--proxy-server=http://prx.exemple.com:990'] });
const page = await browser.newPage();
await page.authenticate({ username: 'mon-compte-session-abc123', password: 'mon-mot-de-passe' });
await page.goto('https://api.ipify.org');
console.log(await page.evaluate(() => document.body.innerText));
await browser.close();
```

## Si ça ne marche pas

Le moteur ne renvoie **jamais** l'erreur réelle d'un amont : toute erreur est un JSON avec l'en-tête `X-UHQ-Error` (voir [Erreurs et fallback](/guide/erreurs-et-fallback)). Un refus d'authentification est volontairement générique. Côté panel, le client voit ses derniers refus dans **Mes proxies**.
