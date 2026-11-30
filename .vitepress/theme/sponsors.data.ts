// Chargeur de données VitePress : sponsors lus au build (voir ../sponsors.ts).
import { fetchSponsors, type Sponsor } from '../sponsors';

declare const data: { sponsors: Sponsor[]; at: string };
export { data };

export default {
  async load() {
    return { sponsors: await fetchSponsors(), at: new Date().toISOString() };
  },
};
