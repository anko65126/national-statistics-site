// Japan in Figures — page renderers. Each returns an HTML string for <main>.
// Routes: #/ (overview) · #/domain/<id> · #/indicator/<id> · #/all · #/sources

import { DOMAINS, INDICATORS, PREFECTURES_LARGEST, PREFECTURES_SMALLEST, SOURCES } from './data.js';
import { chartFor, sparkFor, barChart } from './charts.js';

export function byId(id) { return INDICATORS.find((i) => i.id === id); }
export function domainOf(id) { return DOMAINS.find((d) => d.id === id); }
export function inDomain(id) { return INDICATORS.filter((i) => i.domain === id); }

function indCard(ind) {
  const d = domainOf(ind.domain);
  return `<a class="card" href="#/indicator/${ind.id}">
    <span class="card-domain" style="color:${d.accent}">${d.name}</span>
    <span class="card-name">${ind.name}</span>
    <span class="card-value">${ind.latest.display}</span>
    <span class="card-when">${ind.latest.when} · ${ind.sourceWhen.replace('Latest value: ', '').replace('Latest values: ', '')}</span>
    ${sparkFor(ind)}
  </a>`;
}

function headlineCard(id) {
  const ind = byId(id);
  const d = domainOf(ind.domain);
  return `<a class="headline-card" href="#/indicator/${ind.id}" style="border-top-color:${d.accent}">
    <span class="card-domain" style="color:${d.accent}">${d.name}</span>
    <span class="headline-value">${ind.latest.display}</span>
    <span class="headline-name">${ind.name} — ${ind.latest.when.toLowerCase()}</span>
    <span class="headline-delta">${ind.delta}</span>
  </a>`;
}

export function overviewView() {
  const sections = DOMAINS.map((d) => {
    const items = inDomain(d.id);
    return `<section class="domain-block">
      <div class="domain-head">
        <h2><a href="#/domain/${d.id}" style="color:${d.accent}">${d.name}</a></h2>
        <p>${d.blurb}</p>
        <a class="more-link" href="#/domain/${d.id}">All ${items.length} indicators →</a>
      </div>
      <div class="card-grid">${items.map(indCard).join('')}</div>
    </section>`;
  }).join('');

  return `
  <section class="hero">
    <p class="hero-kicker">A national statistics explorer</p>
    <h1>Japan, in official figures</h1>
    <p class="hero-lede">Population, economy, work, health, education and land — ${INDICATORS.length} indicators drawn
    from Japan's official statistics, each one charted over time and labelled with its source and reference year.
    No estimates of our own: every number here is the published figure of the office named beneath it.</p>
    <div class="headline-grid">
      ${headlineCard('total-population')}
      ${headlineCard('nominal-gdp')}
      ${headlineCard('life-expectancy')}
      ${headlineCard('births-and-deaths')}
    </div>
  </section>
  ${sections}
  <section class="domain-block">
    <div class="domain-head">
      <h2>Where people live</h2>
      <p>The five largest and five smallest prefectures by population, Population Census 2020 (millions of people). Tokyo alone holds 11% of the country.</p>
    </div>
    <div class="two-col">
      <div><h3 class="subhead">Largest prefectures</h3>${barChart(PREFECTURES_LARGEST, { accent: '#26355c', labelW: 96, aria: 'Largest prefectures by population, millions' })}</div>
      <div><h3 class="subhead">Smallest prefectures</h3>${barChart(PREFECTURES_SMALLEST, { accent: '#26355c', labelW: 96, aria: 'Smallest prefectures by population, millions' })}</div>
    </div>
    <p class="chart-note">Source: Statistics Bureau of Japan — Population Census 2020. Values in millions.</p>
  </section>`;
}

export function domainView(domain) {
  const items = inDomain(domain.id);
  return `
  <section class="page-head">
    <p class="crumb"><a href="#/">Overview</a> / ${domain.name}</p>
    <h1 style="color:${domain.accent}">${domain.name}</h1>
    <p class="page-lede">${domain.blurb}</p>
  </section>
  <div class="card-grid wide">${items.map(indCard).join('')}</div>
  <section class="explain">
    <h2>Reading these figures</h2>
    <p>Each card shows the latest published value and the period it refers to. Open an indicator for the full
    time series, an explanation of what the statistic measures, and why it matters. Where a figure was officially
    revised after first publication, the revised value is the one shown.</p>
  </section>`;
}

export function indicatorView(ind) {
  const d = domainOf(ind.domain);
  const others = inDomain(ind.domain).filter((i) => i.id !== ind.id);
  return `
  <section class="page-head">
    <p class="crumb"><a href="#/">Overview</a> / <a href="#/domain/${d.id}">${d.name}</a> / ${ind.name}</p>
    <h1>${ind.name}</h1>
    <p class="big-value" style="color:${d.accent}">${ind.latest.display}</p>
    <p class="big-when">${ind.latest.when}</p>
    <p class="delta-line">${ind.delta}</p>
  </section>
  <section class="chart-panel">
    ${ind.chart.type === 'line' ? `<div class="range-toggle" role="group" aria-label="Chart range">
      <button type="button" class="active" data-from="0">All years</button>
      <button type="button" data-from="2000">From 2000</button>
      <button type="button" data-from="2010">From 2010</button>
    </div>` : ''}
    <div id="chart-box">${chartFor(ind)}</div>
    <p class="chart-note">${ind.chart.note}</p>
    <p class="source-line">Source: ${ind.source} — ${ind.sourceWhen}.</p>
  </section>
  <section class="explain">
    <h2>What this measures</h2>
    <p>${ind.about}</p>
    <h2>Why it matters</h2>
    <p>${ind.why}</p>
  </section>
  <section class="related">
    <h2>More in ${d.name}</h2>
    <div class="card-grid">${others.map(indCard).join('')}</div>
  </section>`;
}

export function allView(query) {
  const q = (query || '').trim().toLowerCase();
  const items = q
    ? INDICATORS.filter((i) => (i.name + ' ' + i.about + ' ' + domainOf(i.domain).name).toLowerCase().includes(q))
    : INDICATORS;
  return `
  <section class="page-head">
    <h1>All indicators</h1>
    <p class="page-lede">${INDICATORS.length} indicators across ${DOMAINS.length} domains. ${q ? `Showing ${items.length} matching “${query}”.` : 'Use the search box in the header to filter.'}</p>
  </section>
  ${items.length ? `<div class="card-grid wide">${items.map(indCard).join('')}</div>` : '<p class="empty">No indicator matches that search. Try “wage”, “births” or “energy”.</p>'}`;
}

export function sourcesView() {
  return `
  <section class="page-head">
    <h1>Sources and methods</h1>
    <p class="page-lede">Every figure on this site comes from one of the publishers below — national statistical
    offices and international organisations. Figures are reproduced as published, with the reference period shown
    on each page; yen–dollar conversions use the source's own rates. The site itself computes nothing except
    chart scaling and the two sums noted on the healthy-life-expectancy page.</p>
  </section>
  <div class="source-list">
    ${SOURCES.map((s) => `<article class="source-item">
      <h2>${s.name}</h2>
      <p class="source-items">${s.items}</p>
      <p>${s.note}</p>
    </article>`).join('')}
  </div>
  <section class="explain">
    <h2>A note on revisions</h2>
    <p>Official statistics are revised as late returns arrive and methods improve. Where a headline figure was
    corrected after first release — the fiscal 2024 university advancement rate is the example on this site — the
    corrected value is shown and the correction is mentioned. Vital-statistics figures here are the final counts
    for Japanese nationals in Japan unless a page says otherwise.</p>
  </section>`;
}

export function notFoundView() {
  return `<section class="page-head"><h1>Page not found</h1>
  <p class="page-lede">That address does not match an indicator or domain. <a href="#/">Return to the overview</a>.</p></section>`;
}
