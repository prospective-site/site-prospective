// Transforme les blocs « ::: » des fichiers Markdown en éléments mis en forme.
//
//   :::section{.rupture}   →  <section class="section rupture">
//   :::cartes, :::carte…   →  <div class="cartes">, <div class="carte">…
//   ::rendezvous[Texte]    →  bouton vers le lien de prise de rendez-vous
//   ::bouton[Texte]{href="/demarche/"}  →  bouton vers une page
//   :etiquette[Diagnostic] →  étiquette en tête de carte
//   :linkedin[Profil LinkedIn]{href="https://…"}  →  lien LinkedIn avec icône
//
// Les boutons de rendez-vous et les liens LinkedIn s'ouvrent dans un nouvel
// onglet ; une mention « (nouvel onglet) » est ajoutée pour les lecteurs d'écran.
//
// Les classes possibles sont décrites dans le README.
import { RENDEZVOUS } from '../reglages.mjs';

const NOUVEL_ONGLET = { target: '_blank', rel: 'noopener' };

// Texte brut d'un nœud et de ses enfants.
const texte = (node) =>
  node.value ?? (node.children ?? []).map(texte).join('');

// « Mise en œuvre » → « mise-en-oeuvre »
const slug = (chaine) =>
  chaine
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const classes = (nom, attributs) =>
  [nom, ...(attributs?.class ?? '').split(/\s+/)].filter(Boolean);

export default function blocs() {
  return {
    name: 'blocs',
    containerDirective(node, ctx) {
      ctx.setProperty(node, 'data', {
        hName: node.name === 'section' ? 'section' : 'div',
        hProperties: {
          className: classes(node.name, node.attributes),
          ...(node.attributes?.id ? { id: node.attributes.id } : {}),
        },
      });
    },
    leafDirective(node, ctx) {
      if (node.name !== 'rendezvous' && node.name !== 'bouton') return;
      const rendezvous = node.name === 'rendezvous';
      const href = rendezvous ? RENDEZVOUS : node.attributes?.href ?? '/';
      ctx.setProperty(node, 'data', {
        hName: 'a',
        hProperties: {
          href,
          className: classes('bouton', node.attributes),
          ...(rendezvous ? NOUVEL_ONGLET : {}),
        },
      });
    },
    // :etiquette[Introduction] → petite étiquette en tête de carte
    // :linkedin[Profil LinkedIn]{href="…"} → lien précédé de l'icône LinkedIn
    textDirective(node, ctx) {
      if (node.name === 'linkedin') {
        ctx.setProperty(node, 'data', {
          hName: 'a',
          hProperties: {
            href: node.attributes?.href ?? '#',
            className: classes('linkedin', node.attributes),
            ...NOUVEL_ONGLET,
          },
        });
        return;
      }
      if (node.name !== 'etiquette') return;
      // Le libellé donne le type (« Mise en œuvre » → type-mise-en-oeuvre),
      // qui choisit l'icône affichée à droite (voir site.css).
      const type = `type-${slug(texte(node))}`;
      ctx.setProperty(node, 'data', {
        hName: 'span',
        hProperties: { className: [...classes('etiquette', node.attributes), type] },
      });
    },
  };
}

// Liens qui s'ouvrent dans un nouvel onglet : on le signale aux lecteurs d'écran.
export function mentionNouvelOnglet() {
  return {
    name: 'mention-nouvel-onglet',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        if (node.properties?.target !== '_blank') return;
        ctx.appendChild(node, {
          type: 'element',
          tagName: 'span',
          properties: { className: ['masque'] },
          children: [{ type: 'text', value: ' (nouvel onglet)' }],
        });
      },
    },
  };
}

// Chargement différé des images placées dans les pages.
export function imagesLegeres() {
  return {
    name: 'images-legeres',
    element: {
      filter: ['img'],
      visit(node, ctx) {
        ctx.setProperty(node, 'loading', 'lazy');
        ctx.setProperty(node, 'decoding', 'async');
      },
    },
  };
}
