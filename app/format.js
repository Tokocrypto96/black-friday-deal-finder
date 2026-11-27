// DealHound's number and verdict helpers. Every figure the site shows is
// derived here from the deal's own sale and usual prices, so a discount can
// never disagree with the two prices printed beside it.

export const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });

export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

// A deal score out of 100, for the "Best deals first" sort. It starts from
// the discount, then the verdict moves it: a new low is worth more than a
// big percentage off a padded list price, and an inflated "was" price is
// worth less. Ties break on dollars saved.
const VERDICT_BONUS = { "new-low": 25, strong: 10, routine: 0, inflated: -20 };

export function dealScore(d) {
  const raw = pctOff(d) + VERDICT_BONUS[d.verdict] + Math.min(saved(d) / 100, 10);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export const VERDICT_LABEL = {
  "new-low": "New low",
  strong: "Strong deal",
  routine: "Routine sale",
  inflated: "Inflated was-price",
};

export const VERDICT_BLURB = {
  "new-low": "The lowest price seen for this product.",
  strong: "A genuine cut, well under the usual price.",
  routine: "A real cut, but one this product sees often.",
  inflated: "The was-price is padded — the real saving is smaller.",
};

// "Nov 27, 2026, 1:30 PM UTC" — the moment this session checked the price.
export function checkedLabel(iso) {
  const date = new Date(iso);
  return (
    date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  );
}

// "Nov 30, 2026" for an offer's last day.
export function endsLabel(isoDate) {
  const date = new Date(isoDate + "T12:00:00Z");
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

// Short store slug used for the coloured store badge.
export function storeSlug(store) {
  return store.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
