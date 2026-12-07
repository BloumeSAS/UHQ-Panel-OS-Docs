# Code examples

The UHQ Panel OS engine is an **HTTP proxy** (with `CONNECT` for HTTPS). It listens on port `990` (or on an account's dedicated port) and expects the username and password of a **proxy account**. It does **not** accept SOCKS5 as input.

In every example, replace `prx.example.com`, `my-account` and `my-password` with the values shown in **My proxies** (or in the panel's connection generator).

## Sticky session (same exit IP)

Append `-session-<text>` to the username: as long as the same value is used (and for the account's session duration), the same exit IP is reused. A different value gives another IP.

```text
my-account-session-abc123
```

## Username options (optional)

You can extend the username for a single connection, **without changing the account settings**. Every option is optional and is appended to the username, in any order:

| Option | Example | Effect |
|---|---|---|
| `-country-xx` | `my-account-country-fr` | picks the exit country (2-letter code) |
| `-session-text` | `my-account-session-abc123` | keeps the same exit IP |
| `-ttl-seconds` | `my-account-session-abc123-ttl-600` | session duration, in seconds |

```text
my-account-country-fr-session-abc123-ttl-600
```

- Options **can only narrow** the account: if the account has a country filter (for example `FR,DE`), a country outside that list is refused with the `UHQ_COUNTRY_NOT_ALLOWED` error; `-ttl-` can shorten the account's session duration, never extend it.
- A plain username (no options) works **exactly as before**. City and ASN are not supported yet.
- An administrator can turn these options off under **Settings → Proxy** ("Username options").
- The panel's connection generator (**Advanced options**) builds the username for you.

## curl

```bash
curl -x http://my-account:my-password@prx.example.com:990 https://api.ipify.org
# Fixed IP during the session:
curl -x http://my-account-session-abc123:my-password@prx.example.com:990 https://api.ipify.org
```

## Python (requests)

```python
import requests

proxy = "http://my-account-session-abc123:my-password@prx.example.com:990"
r = requests.get("https://api.ipify.org", proxies={"http": proxy, "https": proxy}, timeout=30)
print(r.text)
```

## Node.js (undici)

```js
import { ProxyAgent, fetch } from 'undici';

const dispatcher = new ProxyAgent('http://my-account-session-abc123:my-password@prx.example.com:990');
const res = await fetch('https://api.ipify.org', { dispatcher });
console.log(await res.text());
```

## Playwright

```js
import { chromium } from 'playwright';

const browser = await chromium.launch({
  proxy: {
    server: 'http://prx.example.com:990',
    username: 'my-account-session-abc123',
    password: 'my-password',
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

const browser = await puppeteer.launch({ args: ['--proxy-server=http://prx.example.com:990'] });
const page = await browser.newPage();
await page.authenticate({ username: 'my-account-session-abc123', password: 'my-password' });
await page.goto('https://api.ipify.org');
console.log(await page.evaluate(() => document.body.innerText));
await browser.close();
```

## When it does not work

The engine **never** returns an upstream's real error: every error is JSON with an `X-UHQ-Error` header (see [Errors and fallback](/en/guide/erreurs-et-fallback)). An authentication refusal is deliberately generic. In the panel, customers see their latest refusals under **My proxies**.
