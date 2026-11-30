<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';
import { data } from '../sponsors.data';

const { lang } = useData();
const en = computed(() => lang.value.startsWith('en'));
const groups = computed(() =>
  [
    { key: 'partner', title: en.value ? 'Partners' : 'Partenaires', size: 96 },
    { key: 'company', title: en.value ? 'Company sponsors' : 'Entreprises', size: 72 },
    { key: 'backer', title: en.value ? 'Supporters' : 'Soutiens', size: 48 },
  ]
    .map((g) => ({ ...g, items: data.sponsors.filter((s) => s.level === g.key) }))
    .filter((g) => g.items.length),
);
</script>

<template>
  <div class="uhq-sponsors">
    <p class="cta">
      <a class="btn" href="https://github.com/sponsors/BloumeSAS" target="_blank" rel="noopener">💛 {{ en ? 'Sponsor on GitHub' : 'Devenir sponsor sur GitHub' }}</a>
    </p>
    <template v-if="groups.length">
      <section v-for="g in groups" :key="g.key">
        <h3>{{ g.title }}</h3>
        <div class="grid">
          <a v-for="s in g.items" :key="s.login" :href="s.url" target="_blank" rel="noopener" :title="s.name" class="sp">
            <img :src="`${s.avatar}${s.avatar.includes('?') ? '&' : '?'}s=${g.size * 2}`" :width="g.size" :height="g.size" :alt="s.name" loading="lazy" />
            <span v-if="g.size >= 72">{{ s.name }}</span>
          </a>
        </div>
      </section>
    </template>
    <p v-else class="empty">{{ en ? 'No public sponsor yet: become the first one! 🙏' : 'Aucun sponsor public pour le moment : devenez le premier ! 🙏' }}</p>
  </div>
</template>

<style scoped>
.uhq-sponsors { margin: 1.5rem 0; }
.cta { text-align: center; }
.btn { display: inline-block; padding: 0.6rem 1.2rem; border-radius: 999px; font-weight: 600; background: var(--vp-c-brand-1); color: var(--vp-c-white) !important; text-decoration: none !important; }
section h3 { text-align: center; margin-top: 1.5rem; }
.grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; margin-top: 0.75rem; }
.sp { display: flex; flex-direction: column; align-items: center; gap: 0.35rem; text-decoration: none !important; font-size: 0.85rem; color: var(--vp-c-text-2) !important; }
.sp img { border-radius: 50%; }
.empty { text-align: center; color: var(--vp-c-text-2); }
</style>
