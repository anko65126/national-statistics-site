// Japan in Figures — hash router and header wiring.
// Routes: #/ · #/domain/<id> · #/indicator/<id> · #/all · #/sources

import { DOMAINS } from './data.js';
import { lineChart } from './charts.js';
import { overviewView, domainView, indicatorView, allView, sourcesView, notFoundView, byId, domainOf } from './views.js';

const app = document.getElementById('app');
const nav = document.getElementById('domain-nav');
const searchBox = document.getElementById('search');

nav.innerHTML = DOMAINS.map((d) =>
  `<a href="#/domain/${d.id}" data-domain="${d.id}">${d.name}</a>`).join('')
  + '<a href="#/all" data-domain="all">All indicators</a>'
  + '<a href="#/sources" data-domain="sources">Sources</a>';

let currentQuery = '';

function render() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const parts = hash.split('/').filter(Boolean);
  let html;
  let active = '';

  if (parts.length === 0) {
    html = overviewView();
  } else if (parts[0] === 'domain' && domainOf(parts[1])) {
    html = domainView(domainOf(parts[1]));
    active = parts[1];
  } else if (parts[0] === 'indicator' && byId(parts[1])) {
    const ind = byId(parts[1]);
    html = indicatorView(ind);
    active = ind.domain;
  } else if (parts[0] === 'all') {
    html = allView(currentQuery);
    active = 'all';
  } else if (parts[0] === 'sources') {
    html = sourcesView();
    active = 'sources';
  } else {
    html = notFoundView();
  }

  app.innerHTML = html;
  for (const a of nav.querySelectorAll('a')) {
    a.classList.toggle('active', a.dataset.domain === active);
  }
  wireRangeToggle(parts);
  window.scrollTo(0, 0);
}

// On indicator pages with a line chart, the range buttons redraw the chart
// trimmed to the chosen start year, straight from the same published series.
function wireRangeToggle(parts) {
  if (parts[0] !== 'indicator') return;
  const ind = byId(parts[1]);
  const box = document.getElementById('chart-box');
  if (!ind || !box || ind.chart.type !== 'line') return;
  for (const btn of app.querySelectorAll('.range-toggle button')) {
    btn.addEventListener('click', () => {
      for (const b of app.querySelectorAll('.range-toggle button')) b.classList.remove('active');
      btn.classList.add('active');
      const from = Number(btn.dataset.from);
      box.innerHTML = lineChart(ind.chart.series, {
        unit: ind.unit,
        aria: `${ind.name} over time`,
        fromYear: from || undefined,
      });
    });
  }
}

searchBox.addEventListener('input', () => {
  currentQuery = searchBox.value;
  if ((location.hash || '#/') !== '#/all') {
    location.hash = '#/all';
  } else {
    render();
  }
});
searchBox.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') e.preventDefault();
});

window.addEventListener('hashchange', render);
render();
