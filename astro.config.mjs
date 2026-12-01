// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import prefixeBase from './src/plugins/prefixe-base.mjs';
import blocs, { imagesLegeres, mentionNouvelOnglet } from './src/plugins/blocs.mjs';

// ─────────────────────────────────────────────────────────────
//  ADRESSE DU SITE — publié sur le domaine prospective.management
//  (GitHub Pages, domaine personnalisé déclaré dans les réglages
//  du dépôt). Si le site revenait un jour à l'adresse GitHub :
//    const SITE = 'https://prospective-site.github.io';
//    const BASE = '/site-prospective';
// ─────────────────────────────────────────────────────────────
const SITE = 'https://prospective.management';
const BASE = '/';

export default defineConfig({
  site: SITE,
  base: BASE,
  markdown: {
    // Permet d'écrire les liens dans les fichiers Markdown sans se
    // soucier de BASE : « /pdf/brochure.pdf » fonctionne partout.
    // Les blocs « ::: » (sections, cartes, boutons) : voir README.
    processor: satteri({
      features: { directive: true },
      mdastPlugins: [blocs()],
      hastPlugins: [prefixeBase(BASE), imagesLegeres(), mentionNouvelOnglet()],
    }),
  },
});
