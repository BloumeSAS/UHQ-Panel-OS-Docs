# Exemples de code

Le moteur de UHQ Panel OS est un **proxy HTTP** (avec `CONNECT` pour le HTTPS). Il écoute sur le port `990` (ou sur le port dédié d'un compte) et attend un identifiant et un mot de passe de **compte proxy**. Il n'accepte **pas** de SOCKS5 en entrée.

Dans tous les exemples, remplacez `prx.exemple.com`, `mon-compte` et `mon-mot-de-passe` par les valeurs affichées dans **Mes proxies** (ou le générateur de connexion du panel).

## Session collante (même IP de sortie)

Ajoutez `-session-<texte>` à l'identifiant : tant que la même valeur est utilisée (et pendant la durée de session du compte), la même IP de sortie est réutilisée. Une valeur différente donne une autre IP.

```text
mon-compte-session-abc123
```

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
