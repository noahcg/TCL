// The article keeps the original snippets. These scoped variants let readers
// remove just the enhancement and inspect the resulting source.
export const productionDemos = {
  'production-wrap': {
    title: 'Heading line breaks',
    html: '<h2 class="article-title">When is modern CSS ready for production?</h2>',
    css: `.article-title {
  max-inline-size: 32ch;
  overflow-wrap: anywhere;
  padding: 1rem;LABbalance
}`,
    controls: [{ key: 'balance', label: 'Heading wrapping', values: [
      { label: 'Default', balance: '' },
      { label: 'Try balance', balance: '\n  text-wrap: balance;' },
    ] }],
    code: 'both',
    caption: 'Compare the line breaks at the same width. The lines may already be balanced. Switching off the rule leaves browser support unchanged.',
  },
  'production-layout': {
    title: 'Wrapping cards and aligned columns',
    html: `<ul class="cards">
  <li>Piano</li>
  <li>Bass</li>
  <li>Drums</li>
  <li>Trumpet</li>
  <li>Saxophone</li>
</ul>`,
    css: `.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  list-style: none;
  padding: 1rem;
}

.cards > * {
  flex: 1 1 15rem;
  min-inline-size: 0;
  padding: 1rem;
  border: 1px solid;
  overflow-wrap: anywhere;
}LABgrid`,
    controls: [{ key: 'grid', label: 'Card layout', values: [
      { label: 'Flexbox', grid: '' },
      { label: 'Try Grid', grid: `

@supports (display: grid) and
          (grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr))) {
  .cards {
    display: grid;
    grid-template-columns: repeat(
      auto-fit,
      minmax(min(100%, 15rem), 1fr)
    );
  }
}` },
    ] }],
    code: 'both',
    caption: 'Look at the last row when two or three columns fit. Flex items grow to fill the row. Grid keeps the columns aligned. If the query fails, both settings use Flexbox.',
  },
  'production-token': {
    title: 'An invalid color with and without a guard',
    html: `<p class="panel">Unguarded · transparent background</p>
<p class="panel guarded">Guarded · fallback background</p>`,
    css: `.panel {
  --accent: #d4a373;
  --accent: unknown-color(75% 0.08 70);
  background-color: var(--accent, #d4a373);
  padding: 1rem;
  border: 1px solid;
}

.guarded {
  --accent: #d4a373;
  background-color: #d4a373;
  background-color: var(--accent);
  color: #171717;
}

@supports (background-color: unknown-color(75% 0.08 70)) {
  .guarded {
    --accent: unknown-color(75% 0.08 70);
  }
}`,
    code: 'both',
    caption: 'This simulation uses a fictional color function. In browsers with custom properties, the first panel loses its background after substitution. The second keeps the literal color because the query fails. Test real older browsers separately.',
  },
};
