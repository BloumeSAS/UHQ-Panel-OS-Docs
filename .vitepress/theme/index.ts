import { h } from 'vue';
import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import InstallWizard from './components/InstallWizard.vue';
import HomeLanding from './components/HomeLanding.vue';
import SponsorsList from './components/SponsorsList.vue';
import HomeSponsors from './components/HomeSponsors.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'home-hero-before': () => h(HomeLanding),
      'home-features-after': () => h(HomeSponsors),
    });
  },
  enhanceApp({ app }) {
    app.component('InstallWizard', InstallWizard);
    app.component('SponsorsList', SponsorsList);
  },
} satisfies Theme;
