/**
 * Sponsors GitHub de BloumeSAS, lus AU BUILD de la doc (API GraphQL GitHub).
 * Jeton : variable de build GITHUB_SPONSORS_TOKEN (jeton classique d'un admin de l'organisation, droits read:org + read:user).
 * Sans jeton (ou en cas d'erreur), liste vide : la page affiche « Devenez le premier sponsor ».
 * Sert : la page /sponsors (chargeur de données) et l'image /sponsors.svg reprise dans les README de tous les dépôts.
 * Seuls les sponsors PUBLICS sont affichés.
 */
export interface Sponsor {
  login: string;
  name: string;
  url: string;
  avatar: string;
  monthly: number;
  oneTime: boolean;
  level: 'partner' | 'company' | 'backer';
}

const ORG = 'BloumeSAS';

const QUERY = `query($org: String!, $after: String) {
  organization(login: $org) {
    sponsorshipsAsMaintainer(first: 100, after: $after, activeOnly: true, includePrivate: false) {
      pageInfo { hasNextPage endCursor }
      nodes {
        privacyLevel
        tier { monthlyPriceInDollars isOneTime }
        sponsorEntity {
          ... on User { login name avatarUrl url }
          ... on Organization { login name avatarUrl url }
        }
      }
    }
  }
}`;

let cache: Promise<Sponsor[]> | null = null;

export function fetchSponsors(): Promise<Sponsor[]> {
  if (!cache) cache = load();
  return cache;
}

async function load(): Promise<Sponsor[]> {
  const token = process.env.GITHUB_SPONSORS_TOKEN;
  if (!token) {
    console.log('[sponsors] GITHUB_SPONSORS_TOKEN absent : liste vide.');
    return [];
  }
  const out: Sponsor[] = [];
  try {
    let after: string | null = null;
    for (let page = 0; page < 20; page++) {
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'uhq-docs-build' },
        body: JSON.stringify({ query: QUERY, variables: { org: ORG, after } }),
        signal: AbortSignal.timeout(20_000),
      });
      const json: any = await res.json();
      if (json.errors) throw new Error(json.errors.map((e: any) => e.message).join('; '));
      const conn = json.data?.organization?.sponsorshipsAsMaintainer;
      for (const n of conn?.nodes ?? []) {
        const e = n?.sponsorEntity;
        if (!e?.login || n.privacyLevel !== 'PUBLIC') continue;
        const monthly = Number(n.tier?.monthlyPriceInDollars ?? 0);
        const oneTime = !!n.tier?.isOneTime;
        out.push({
          login: e.login,
          name: e.name || e.login,
          url: e.url,
          avatar: e.avatarUrl,
          monthly,
          oneTime,
          level: !oneTime && monthly >= 250 ? 'partner' : !oneTime && monthly >= 100 ? 'company' : 'backer',
        });
      }
      if (!conn?.pageInfo?.hasNextPage) break;
      after = conn.pageInfo.endCursor;
    }
  } catch (e) {
    console.warn(`[sponsors] lecture impossible : ${(e as Error).message}`);
    return [];
  }
  out.sort((a, b) => Number(a.oneTime) - Number(b.oneTime) || b.monthly - a.monthly || a.login.localeCompare(b.login));
  console.log(`[sponsors] ${out.length} sponsor(s) public(s).`);
  return out;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

async function avatarData(url: string, size: number): Promise<string> {
  try {
    const u = new URL(url);
    u.searchParams.set('s', String(size * 2));
    const r = await fetch(u, { signal: AbortSignal.timeout(10_000) });
    const type = r.headers.get('content-type') || 'image/png';
    return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  } catch {
    return '';
  }
}

/**
 * Image SVG des sponsors (avatars intégrés en base64 : GitHub n'affiche pas les images externes d'un SVG).
 * Partenaires en grand, entreprises en moyen, autres en petit ; sans sponsor, un appel à soutenir le projet.
 */
export async function sponsorsSvg(list: Sponsor[]): Promise<string> {
  const W = 800;
  const rows: { title: string; size: number; items: Sponsor[] }[] = [
    { title: 'Partners', size: 96, items: list.filter((s) => s.level === 'partner') },
    { title: 'Company sponsors', size: 72, items: list.filter((s) => s.level === 'company') },
    { title: 'Supporters', size: 44, items: list.filter((s) => s.level === 'backer') },
  ].filter((r) => r.items.length);
  const font = `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"`;
  if (!rows.length) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="90" viewBox="0 0 ${W} 90">
<text x="${W / 2}" y="40" text-anchor="middle" ${font} font-size="18" font-weight="600" fill="#f0883e">💛 Become the first sponsor of UHQ Panel OS &amp; BloumeID</text>
<text x="${W / 2}" y="66" text-anchor="middle" ${font} font-size="14" fill="#8b949e">github.com/sponsors/BloumeSAS</text>
</svg>`;
  }
  let y = 10;
  const parts: string[] = [];
  let defs = '';
  let id = 0;
  for (const r of rows) {
    y += 26;
    parts.push(`<text x="${W / 2}" y="${y}" text-anchor="middle" ${font} font-size="16" font-weight="600" fill="#f0883e">${r.title}</text>`);
    y += 14;
    const gap = r.size >= 72 ? 24 : 12;
    const perRow = Math.max(1, Math.floor((W - 20 + gap) / (r.size + gap)));
    for (let i = 0; i < r.items.length; i += perRow) {
      const line = r.items.slice(i, i + perRow);
      const total = line.length * r.size + (line.length - 1) * gap;
      let x = (W - total) / 2;
      for (const s of line) {
        const data = await avatarData(s.avatar, r.size);
        const cid = `c${id++}`;
        defs += `<clipPath id="${cid}"><circle cx="${x + r.size / 2}" cy="${y + r.size / 2}" r="${r.size / 2}"/></clipPath>`;
        parts.push(
          `<a href="${esc(s.url)}" target="_blank"><title>${esc(s.name)}</title>` +
            (data ? `<image href="${data}" x="${x}" y="${y}" width="${r.size}" height="${r.size}" clip-path="url(#${cid})"/>` : `<circle cx="${x + r.size / 2}" cy="${y + r.size / 2}" r="${r.size / 2}" fill="#30363d"/>`) +
            `</a>`,
        );
        if (r.size >= 72) parts.push(`<text x="${x + r.size / 2}" y="${y + r.size + 18}" text-anchor="middle" ${font} font-size="13" fill="#8b949e">${esc(s.name.slice(0, 22))}</text>`);
        x += r.size + gap;
      }
      y += r.size + (r.size >= 72 ? 30 : gap);
    }
  }
  y += 10;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${y}" viewBox="0 0 ${W} ${y}"><defs>${defs}</defs>${parts.join('')}</svg>`;
}
