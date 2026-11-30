<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import SponsorsList from './SponsorsList.vue';

const { lang } = useData();
const en = computed(() => lang.value.startsWith('en'));
</script>

<template>
  <section class="home-sponsors">
    <h2>💛 Sponsors</h2>
    <p class="lead">
      {{ en ? 'UHQ Panel OS, its add-ons and BloumeID are free and open source. Sponsors keep them alive.' : 'UHQ Panel OS, ses extensions et BloumeID sont gratuits et open source. Les sponsors les font vivre.' }}
    </p>
    <SponsorsList />
    <p class="more"><a :href="withBase(en ? '/en/sponsors' : '/sponsors')">{{ en ? 'Tiers and details →' : 'Paliers et détails →' }}</a></p>
  </section>
</template>

<style scoped>
.home-sponsors { max-width: 1152px; margin: 3rem auto 1rem; padding: 2rem 24px 0; border-top: 1px solid var(--vp-c-divider); text-align: center; }
.home-sponsors h2 { font-size: 1.6rem; font-weight: 700; }
.lead { color: var(--vp-c-text-2); margin-top: 0.5rem; }
.more { margin-top: 0.5rem; }
.more a { color: var(--vp-c-brand-1); font-weight: 600; }
</style>
