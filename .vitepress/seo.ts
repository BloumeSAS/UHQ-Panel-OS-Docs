import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { HeadConfig, PageData, SiteConfig, TransformContext } from 'vitepress';

/** Référencement : titres et descriptions par page, balises de partage, données structurées, llms.txt. */
export const HOST = 'https://uhq-panel-os-docs.bloume.fr';
const REPO = 'https://github.com/BloumeSAS/UHQ-Panel-OS';

type Meta = [descFr: string, descEn: string, titleFr?: string, titleEn?: string];
/**
 * Page (sans « en/ » ni « .md ») → description (et titre quand celui de la page est trop vague pour un moteur de recherche).
 * Une page qui a sa propre `description` dans son en-tête la garde ; sans entrée ici, la première phrase de la page est prise.
 */
const META: Record<string, Meta> = {
  'guide/introduction': ['UHQ Panel OS : panel open source auto-hébergé pour gérer et revendre des proxies. API NestJS, panel React, moteur proxy TCP et addons dans une seule image Docker.', 'UHQ Panel OS: open-source, self-hosted panel to manage and resell proxies. NestJS API, React panel, TCP proxy engine and add-ons in a single Docker image.', 'Introduction : panel proxy open source', 'Introduction: open-source proxy panel'],
  'guide/comparatif': ['UHQ Panel OS comparé à 3X-UI, Remnawave, PasarGuard, PPanel, Traefik et Squid : à quoi sert chaque outil et lequel choisir.', 'UHQ Panel OS compared with 3X-UI, Remnawave, PasarGuard, PPanel, Traefik and Squid: what each tool is for and which one to choose.'],
  'guide/faq': ['Questions fréquentes sur UHQ Panel OS : prix, Docker, 2FA, clés API, addons, VPN, SOCKS5, mémoire et mise à jour.', 'Frequently asked questions about UHQ Panel OS: price, Docker, 2FA, API keys, add-ons, VPN, SOCKS5, memory and updates.'],
  'guide/installation': ['Installer UHQ Panel OS avec Docker Compose : prérequis, commandes, jeton d’installation et assistant de configuration.', 'Install UHQ Panel OS with Docker Compose: requirements, commands, installation token and setup wizard.', 'Installation avec Docker Compose', 'Installation with Docker Compose'],
  'guide/installer-en-5-minutes': ['Installer un panel proxy en 5 minutes avec Coolify : domaine, HTTPS, port 990 et premier compte.', 'Install a proxy panel in 5 minutes with Coolify: domain, HTTPS, port 990 and first account.'],
  'guide/configuration': ['Tous les réglages d’UHQ Panel OS : site, sécurité, 2FA, IP bannies, proxy, scraper, e-mails, webhooks et sauvegardes.', 'Every UHQ Panel OS setting: site, security, 2FA, banned IPs, proxy, scraper, e-mails, webhooks and backups.', 'Configuration du panel proxy', 'Proxy panel configuration'],
  'guide/docker': ['Déployer le panel proxy avec Docker et Coolify : ports, volumes, variables d’environnement et dépannage.', 'Deploy the proxy panel with Docker and Coolify: ports, volumes, environment variables and troubleshooting.', 'Déploiement Docker et Coolify', 'Docker and Coolify deployment'],
  'guide/visite-guidee': ['Visite guidée d’UHQ Panel OS, catégorie par catégorie : pool de proxies, comptes, paramètres et sécurité.', 'Guided tour of UHQ Panel OS, category by category: proxy pool, accounts, settings and security.'],
  'guide/mise-en-service': ['Mettre un panel proxy en service : checklist, diagnostic DNS et ports, Cloudflare et test d’un compte.', 'Take a proxy panel live: checklist, DNS and port diagnostics, Cloudflare and account test.'],
  'guide/surveillance': ['Surveiller le panel proxy : alertes moteur, base, disque et sauvegardes par e-mail, Discord ou Slack, et page d’état.', 'Monitor the proxy panel: engine, database, disk and backup alerts by e-mail, Discord or Slack, and a status page.'],
  'guide/emails': ['Modèles d’e-mails du panel : activer, personnaliser, prévisualiser et tester chaque message, réglages SMTP.', 'Panel e-mail templates: enable, customise, preview and test each message, SMTP settings.'],
  'guide/sauvegardes': ['Sauvegarder et restaurer le panel : planification, stockage local ou S3, vérification et restauration depuis /setup.', 'Back up and restore the panel: scheduling, local or S3 storage, verification and restore from /setup.'],
  'guide/clients-et-support': ['Aider vos clients proxy : lignes de connexion prêtes à copier, journal des refus, alertes de quota et d’expiration.', 'Help your proxy customers: ready-to-copy connection lines, refusal log, quota and expiry alerts.'],
  'guide/erreurs-et-fallback': ['Codes d’erreur renvoyés aux clients (JSON et X-UHQ-Error) et proxy de secours par catégorie.', 'Error codes returned to customers (JSON and X-UHQ-Error) and fallback proxy per category.'],
  'guide/trafic': ['Comment le trafic proxy est compté : mesure côté fournisseur, quotas en Go décimaux et multiplicateur par catégorie.', 'How proxy traffic is counted: provider-side metering, quotas in decimal GB and multiplier per category.'],
  'guide/mises-a-jour': ['Mettre à jour UHQ Panel OS sans perdre de données et comprendre ce qui se passe au redémarrage.', 'Update UHQ Panel OS without losing data and understand what happens on restart.'],
  'guide/mise-a-jour-automatique': ['Mettre à jour le panel en un clic avec un webhook Coolify, Dokploy, Portainer ou autre.', 'Update the panel in one click with a Coolify, Dokploy, Portainer or other webhook.'],
  'guide/proxy-pools': ['Classer les proxies en catégories (datacenter, résidentiel, mobile), avec port dédié, rotation et sessions fixes.', 'Sort proxies into categories (data centre, residential, mobile) with dedicated port, rotation and sticky sessions.'],
  'guide/vpn': ['Transformer des VPN OpenVPN, WireGuard et V2Ray (VLESS, VMess, Trojan) en proxies : import, abonnements et rotation.', 'Turn OpenVPN, WireGuard and V2Ray VPNs (VLESS, VMess, Trojan) into proxies: import, subscriptions and rotation.', 'Transformer des VPN en proxies', 'Turn VPNs into proxies'],
  'guide/exemples-de-code': ['Utiliser les proxies du panel avec curl, Python, Node.js et Playwright : exemples prêts à copier.', 'Use the panel’s proxies with curl, Python, Node.js and Playwright: ready-to-copy examples.', 'Exemples de code : curl, Python, Node.js', 'Code examples: curl, Python, Node.js'],
  'guide/api-v2': ['API REST v2 d’UHQ Panel OS : clés API à portée limitée, comptes proxy, statistiques et spécification OpenAPI.', 'UHQ Panel OS REST API v2: scoped API keys, proxy accounts, statistics and OpenAPI specification.', 'API REST v2 pour gérer des proxies', 'REST API v2 to manage proxies'],
  'guide/revendeurs': ['Vendre des proxies sous votre marque : boutique, vente au Go, paiements, livraison automatique et support.', 'Sell proxies under your own brand: shop, pay-per-GB, payments, automatic delivery and support.', 'Vendre des proxies : guide du revendeur', 'Sell proxies: reseller guide'],
  'addons/overview': ['Les addons d’UHQ Panel OS : boutique, solde, statistiques, tickets, nodes… et comment créer le vôtre.', 'UHQ Panel OS add-ons: shop, balance, analytics, tickets, nodes… and how to build your own.', 'Addons (plugins) du panel proxy', 'Proxy panel add-ons (plugins)'],
  'addons/getting-started': ['Créer un premier addon pour UHQ Panel OS avec un simple fichier uhq-manifest.json.', 'Create your first UHQ Panel OS add-on with a simple uhq-manifest.json file.', 'Créer un addon', 'Create an add-on'],
  'addons/manifest': ['Référence complète du manifest d’un addon : identité, pages, widgets, slots, traductions et sécurité.', 'Full reference of an add-on manifest: identity, pages, widgets, slots, translations and security.'],
  'addons/pages': ['Ajouter des pages d’addon au menu du panel : chemin, libellé, icône et accès administrateur.', 'Add add-on pages to the panel menu: path, label, icon and administrator access.', 'Pages d’un addon', 'Add-on pages'],
  'addons/widgets': ['Afficher un widget d’addon dans les pages du panel : zones, taille et authentification.', 'Display an add-on widget in the panel’s pages: zones, size and authentication.', 'Widgets d’un addon', 'Add-on widgets'],
  'addons/slots': ['Ajouter un bouton d’addon dans la barre du haut du panel.', 'Add an add-on button to the panel’s top bar.', 'Slots d’un addon', 'Add-on slots'],
  'addons/translations': ['Traduire un addon : textes par langue dans le manifest, fusionnés avec ceux du panel.', 'Translate an add-on: texts per language in the manifest, merged with the panel’s.', 'Traduire un addon', 'Translate an add-on'],
  'addons/auth': ['Authentifier les appels d’un addon : jeton du panel, vérification côté serveur et rôles.', 'Authenticate an add-on’s calls: panel token, server-side verification and roles.', 'Authentification d’un addon (JWT)', 'Add-on authentication (JWT)'],
  'addons/backup': ['Inclure les données d’un addon dans les sauvegardes automatiques du panel.', 'Include an add-on’s data in the panel’s automatic backups.', 'Sauvegarde d’un addon', 'Add-on backup'],
  'addons/updates': ['Publier et installer les mises à jour d’un addon.', 'Publish and install add-on updates.'],
  'addons/docker': ['Déployer un addon externe avec Docker ou Coolify et le relier au panel.', 'Deploy an external add-on with Docker or Coolify and connect it to the panel.', 'Déployer un addon avec Docker', 'Deploy an add-on with Docker'],
  'addons/env': ['Variables d’environnement des addons d’UHQ Panel OS.', 'Environment variables of UHQ Panel OS add-ons.', 'Variables d’environnement des addons', 'Add-on environment variables'],
  'addons/official/wallet': ['Addon Wallet : solde par client, recharges en ligne, bonus et codes cadeau.', 'Wallet add-on: balance per customer, online top-ups, bonuses and gift codes.', 'Wallet : solde client', 'Wallet: customer balance'],
  'addons/official/orders': ['Addon Orders : boutique de proxies, vente au Go, Stripe, PayPal, crypto, factures PDF et livraison automatique.', 'Orders add-on: proxy shop, pay-per-GB, Stripe, PayPal, crypto, PDF invoices and automatic delivery.', 'Orders : boutique de proxies', 'Orders: proxy shop'],
  'addons/official/promocodes': ['Addon Codes promo : codes cadeau, bonus de recharge et réductions dans la boutique.', 'Promo Codes add-on: gift codes, top-up bonuses and shop discounts.', 'Codes promo', 'Promo Codes'],
  'addons/official/vitrine': ['Addon Vitrine : page d’accueil publique avec catalogue, pays disponibles et simulateur de prix.', 'Vitrine add-on: public home page with catalogue, available countries and a price simulator.', 'Vitrine : page publique', 'Vitrine: public home page'],
  'addons/official/analytics': ['Addon Analytics : plus de 70 graphiques sur le trafic, les comptes, les pays et les erreurs des proxies.', 'Analytics add-on: more than 70 charts on proxy traffic, accounts, countries and errors.', 'Analytics : statistiques des proxies', 'Analytics: proxy statistics'],
  'addons/official/reseller': ['Addon UHQ.Monster Reseller : acheter des proxies, ajouter des Go et les importer dans le panel.', 'UHQ.Monster Reseller add-on: buy proxies, add GB and import them into the panel.', 'UHQ.Monster Reseller', 'UHQ.Monster Reseller'],
  'addons/official/tickets': ['Addon Tickets : support client avec pièces jointes, console du personnel et notes.', 'Tickets add-on: customer support with attachments, staff console and ratings.', 'Tickets : support client', 'Tickets: customer support'],
  'addons/official/referral': ['Addon Parrainage : liens de parrainage et commissions versées sur le solde.', 'Referral add-on: referral links and commissions paid to the balance.', 'Parrainage', 'Referral'],
  'addons/official/status': ['Addon Statut : page d’état publique, détection des pannes et incidents.', 'Status add-on: public status page, outage detection and incidents.', 'Statut et incidents', 'Status and incidents'],
  'addons/official/security': ['Addon Sécurité : empreinte d’appareil BloumeID à la connexion, à l’inscription et au mot de passe oublié.', 'Security add-on: BloumeID device fingerprinting on sign-in, sign-up and password reset.', 'Sécurité (BloumeID)', 'Security (BloumeID)'],
  'addons/official/nodes': ['Addon Nodes : transformer vos serveurs IPv4 et IPv6 en proxies avec une seule commande.', 'Nodes add-on: turn your IPv4 and IPv6 servers into proxies with a single command.', 'Nodes : vos serveurs en proxies', 'Nodes: your servers as proxies'],
  'api/manifest': ['Référence du fichier uhq-manifest.json : tous les champs d’un addon.', 'uhq-manifest.json file reference: every field of an add-on.'],
  'api/zones': ['Zones du panel où un addon peut afficher un widget ou un bouton.', 'Panel zones where an add-on can display a widget or a button.', 'Zones d’affichage des addons', 'Add-on display zones'],
  'api/icons': ['Icônes Lucide utilisables par un addon d’UHQ Panel OS.', 'Lucide icons an UHQ Panel OS add-on can use.', 'Icônes Lucide des addons', 'Lucide icons for add-ons'],
  sponsors: ['Les sponsors d’UHQ Panel OS et comment soutenir le projet.', 'UHQ Panel OS sponsors and how to support the project.'],
};

const isEn = (file: string) => file.startsWith('en/');
const key = (file: string) => file.replace(/^en\//, '').replace(/\.md$/, '');
/** Adresse publique d'une page (sans .html, « index » retiré). */
const urlOf = (file: string) => `${HOST}/${file.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1')}`;

export function pageMeta(page: PageData): void {
  const m = META[key(page.relativePath)];
  const en = isEn(page.relativePath);
  if (m) {
    page.description ||= en ? m[1] : m[0];
    const title = en ? m[3] : m[2];
    if (title) page.title = title;
  }
  page.title = page.title.replace(/<[^>]*>[^<]*<\/[^>]*>/g, '').trim();
}

/** Questions / réponses de la page FAQ (« ## question » puis texte) → données structurées. */
function faq(srcDir: string, file: string) {
  const md = readFileSync(join(srcDir, file), 'utf8').replace(/\r\n/g, '\n');
  return md.split(/^## /m).slice(1).map((s) => {
    const [q, ...rest] = s.split('\n');
    const text = rest.join('\n').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').replace(/\s+/g, ' ').trim();
    return { '@type': 'Question', name: q.trim(), acceptedAnswer: { '@type': 'Answer', text } };
  });
}

export function pageHead(ctx: TransformContext, version: string): HeadConfig[] {
  const { pageData: page, siteConfig } = ctx;
  const file = page.relativePath;
  if (!file || file === '404.md') return [];
  const en = isEn(file);
  const base = en ? file.slice(3) : file;
  const url = urlOf(file);
  const title = page.title || 'UHQ Panel OS';
  const description = page.description || (en ? 'UHQ Panel OS documentation' : 'Documentation d’UHQ Panel OS');
  const org = { '@type': 'Organization', name: 'Bloume SAS', url: 'https://bloume.fr' };
  const home = base === 'index.md';
  const graph: object[] = home
    ? [
        {
          '@type': 'SoftwareApplication', '@id': `${HOST}/#software`, name: 'UHQ Panel OS', description, url, applicationCategory: 'NetworkingApplication',
          operatingSystem: 'Linux, Docker', softwareVersion: version.replace(/^v/, ''), license: `${REPO}/blob/main/LICENSE`, downloadUrl: 'https://hub.docker.com/r/bloumesas/uhq-panel-os',
          image: `${HOST}/og.png`, sameAs: [REPO, 'https://hub.docker.com/r/bloumesas/uhq-panel-os'], offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: org,
          featureList: en
            ? ['TCP proxy engine with rotation and sticky sessions', 'Proxy accounts with quotas, expiry and country filters', 'Two-factor authentication', 'Scoped API keys', 'Free official add-ons', 'OpenVPN, WireGuard and V2Ray exits', 'Single Docker image']
            : ['Moteur proxy TCP avec rotation et sessions fixes', 'Comptes proxy avec quotas, expiration et filtre par pays', 'Double authentification', 'Clés API à portée limitée', 'Addons officiels gratuits', 'Sorties OpenVPN, WireGuard et V2Ray', 'Image Docker unique'],
        },
        { '@type': 'WebSite', name: 'UHQ Panel OS', url: `${HOST}/`, inLanguage: ['fr', 'en'], publisher: org },
      ]
    : [
        { '@type': 'TechArticle', headline: title, description, url, inLanguage: en ? 'en' : 'fr', ...(page.lastUpdated ? { dateModified: new Date(page.lastUpdated).toISOString() } : {}), author: org, publisher: org, about: { '@id': `${HOST}/#software` } },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'UHQ Panel OS', item: en ? `${HOST}/en/` : `${HOST}/` }, { '@type': 'ListItem', position: 2, name: title, item: url }] },
      ];
  if (base === 'guide/faq.md') graph.push({ '@type': 'FAQPage', url, inLanguage: en ? 'en' : 'fr', mainEntity: faq(siteConfig.srcDir, file) });
  return [
    ['link', { rel: 'canonical', href: url }],
    ['link', { rel: 'alternate', hreflang: 'fr', href: urlOf(base) }],
    ['link', { rel: 'alternate', hreflang: 'en', href: urlOf(`en/${base}`) }],
    ['link', { rel: 'alternate', hreflang: 'x-default', href: urlOf(`en/${base}`) }],
    ['meta', { property: 'og:type', content: home ? 'website' : 'article' }],
    ['meta', { property: 'og:site_name', content: 'UHQ Panel OS' }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:url', content: url }],
    ['meta', { property: 'og:image', content: `${HOST}/og.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:locale', content: en ? 'en_US' : 'fr_FR' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    // « < » échappé : le contenu d'une page ne peut pas fermer la balise.
    ['script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')],
  ];
}

/** llms.txt : plan de la documentation lisible par les assistants IA (https://llmstxt.org). */
export function writeLlms(site: SiteConfig): void {
  const line = (file: string) => {
    const src = readFileSync(join(site.srcDir, file), 'utf8').replace(/\r\n/g, '\n');
    const m = META[key(file)];
    const title = m?.[3] ?? src.match(/^# (.+)$/m)?.[1].replace(/<[^>]*>[^<]*<\/[^>]*>/g, '').trim() ?? key(file);
    const desc = src.match(/^description: (.+)$/m)?.[1] ?? m?.[1];
    return `- [${title}](${urlOf(file)})${desc ? `: ${desc}` : ''}`;
  };
  const pages = site.pages.filter((p) => isEn(p) && p !== 'en/index.md').sort();
  const group = (name: string, prefix: string) => `## ${name}\n\n${pages.filter((p) => p.startsWith(prefix)).map(line).join('\n')}\n`;
  const text = `# UHQ Panel OS

> Open-source (MIT), self-hosted panel to manage, monitor and resell proxies. A single Docker image ships the NestJS API, the React admin panel and customer area, a TCP proxy engine (HTTP and CONNECT) and an add-on system. Made by Bloume SAS.

- Purpose: run and resell your own proxy service (accounts, quotas, rotation, billing). It is not a reverse proxy like Traefik or Nginx.
- Security: two-factor authentication, scoped API keys, audit log, IP bans, rate limits, anti-VPN.
- Add-ons: free official add-ons for shop, balance, analytics, tickets, referral, status page and IPv4/IPv6 nodes.
- Source code: ${REPO}
- Docker image: https://hub.docker.com/r/bloumesas/uhq-panel-os
- OpenAPI specification: ${HOST}/openapi-v2.json

${group('Guide', 'en/guide/')}
${group('Add-ons', 'en/addons/')}
${group('Reference', 'en/api/')}
## Optional

- [Changelog](${HOST}/en/changelog): every version and its changes
- [Documentation en français](${HOST}/): same pages in French
`;
  writeFileSync(join(site.outDir, 'llms.txt'), text);
}
