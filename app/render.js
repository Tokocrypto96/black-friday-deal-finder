// DealHound's HTML builders. Every value that comes from the deal data is
// escaped before it reaches the page, and every number is computed by
// format.js from the deal's own prices.

import { checkedLabel, dealScore, endsLabel, money, pctOff, saved, storeSlug, VERDICT_LABEL } from "./format.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function verdictBadge(d) {
  return `<span class="verdict verdict-${d.verdict}" title="${escape(
    d.verdict === "new-low"
      ? "The lowest price seen for this product."
      : d.verdict === "strong"
        ? "A genuine cut, well under the usual price."
        : d.verdict === "routine"
          ? "A real cut, but one this product sees often."
          : "The was-price is padded — the real saving is smaller.",
  )}">${VERDICT_LABEL[d.verdict]}</span>`;
}

function storeBadge(d) {
  return `<span class="store store-${storeSlug(d.store)}">${escape(d.store)}</span>`;
}

function priceBlock(d) {
  return `<p class="price-line">
    <span class="price">${money(d.price)}</span>
    <s class="was">${money(d.was)}</s>
    <span class="off">${pctOff(d)}% off</span>
  </p>
  <p class="saved">You save ${money(saved(d))} · score ${dealScore(d)}/100</p>`;
}

function checkLine(d) {
  return `<p class="checked">Checked ${checkedLabel(d.checked)} · Source: ${escape(d.source)}</p>`;
}

export function dealCard(d) {
  return `<article class="card" data-id="${escape(d.id)}">
    <div class="card-top">${storeBadge(d)}<span class="category">${escape(d.category)}</span></div>
    <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
    ${priceBlock(d)}
    ${verdictBadge(d)}
    <p class="note">${escape(d.note)}</p>
    <p class="ends">Ends ${endsLabel(d.ends)}</p>
    ${checkLine(d)}
    <p class="actions"><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
    <a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
  </article>`;
}

export function dealRows(list) {
  if (list.length === 0) {
    return `<p class="empty">No deal matches those filters. Try clearing the search or picking another category.</p>`;
  }
  return `<div class="grid">${list.map(dealCard).join("")}</div>`;
}

// One row per store for a product sold at more than one store.
export function compareTable(groupDeals) {
  const best = Math.min(...groupDeals.map((d) => d.price));
  const rows = groupDeals
    .slice()
    .sort((a, b) => a.price - b.price)
    .map(
      (d) => `<tr${d.price === best ? ' class="best-row"' : ""}>
        <td>${storeBadge(d)}</td>
        <td class="num">${money(d.price)}</td>
        <td class="num"><s>${money(d.was)}</s></td>
        <td class="num">${pctOff(d)}% off</td>
        <td class="num">${money(saved(d))}</td>
        <td>${verdictBadge(d)}</td>
        <td><a href="${escape(d.url)}" target="_blank" rel="noopener">View ↗</a></td>
      </tr>`,
    )
    .join("");
  return `<section class="compare" aria-label="Compare the same product across stores">
    <h3>${escape(groupDeals[0].title)}</h3>
    <p class="compare-best">Best price: <strong>${money(best)}</strong> — ${escape(
      groupDeals.find((d) => d.price === best).store,
    )}</p>
    <table>
      <thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th>You save</th><th>Verdict</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;
}

export function dealPage(d, siblings) {
  const others = siblings.filter((x) => x.id !== d.id);
  const compare =
    others.length > 0
      ? `<h2>Same product at other stores</h2>${compareTable([d, ...others])}`
      : "";
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
  <article class="detail">
    <div class="card-top">${storeBadge(d)}<span class="category">${escape(d.category)}</span></div>
    <h1>${escape(d.title)}</h1>
    ${priceBlock(d)}
    ${verdictBadge(d)}
    <p class="note big">${escape(d.note)}</p>
    ${d.condition ? `<p class="condition"><strong>Before you buy:</strong> ${escape(d.condition)}</p>` : ""}
    <dl class="facts">
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Sale price</dt><dd>${money(d.price)}</dd>
      <dt>Usual price</dt><dd>${money(d.was)}</dd>
      <dt>Discount</dt><dd>${pctOff(d)}% off — you save ${money(saved(d))}</dd>
      <dt>Deal score</dt><dd>${dealScore(d)} / 100</dd>
      <dt>Offer ends</dt><dd>${endsLabel(d.ends)}</dd>
      <dt>Price checked</dt><dd>${checkedLabel(d.checked)}</dd>
      <dt>Source</dt><dd>${escape(d.source)}</dd>
    </dl>
    <p class="actions"><a class="buy big" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
  </article>
  ${compare}`;
}

export function notFoundPage() {
  return `<h1>Deal not found</h1>
  <p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
