# DealHound — Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Tokocrypto96/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Tokocrypto96/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A Black Friday & Cyber Monday deal finder for shoppers — built for the [make.fun bounty](https://make.fun/bounty/black-friday-deal-finder-01).

**52 verified deals** across 12 categories and 6 stores (Amazon, Walmart, Best Buy, Target, Newegg, Kohl's). Every deal was found and checked on **Friday, November 27, 2026** by reading a public source that names the store and the price — a retailer release, a retailer page, or a deals roundup such as 9to5Toys, CNN Underscored, Yahoo Shopping, The Verge, or Best Buy's own Black Friday release. Each deal shows its product, store, sale price, usual price, discount, a link to the product at the store, when the price was checked, and the source it was read from.

What makes it more than a list:

- **Honest verdicts.** Every deal is scored as a *New low*, *Strong deal*, *Routine sale*, or *Inflated was-price*, with the evidence written on the card — for example, the Shark AI Ultra's $549.99 "was" price is flagged as padded (trackers put its typical price near $449.99), and the MacBook Air M5's $310 cut is noted against Apple's June 2026 list-price rise from $1,099 to $1,299.
- **Best deals first.** A deal score (0–100) combines the discount, the verdict, and dollars saved; the top 6 sit in a Top Picks strip, and sorting covers biggest % off, most dollars saved, and lowest price first.
- **Same product, compared.** AirPods Pro 3 at Amazon, Walmart, and Target, and the MacBook Air M5 at Amazon and Best Buy, are compared side by side in tables with the cheapest store highlighted.
- **Search and filters that work.** Full-text search plus filters for category, store, minimum discount, and verdict — all live, with a running "Showing N of 52 deals" count.
- **Deal pages.** Every deal has its own page (`#/deal/<id>`) with the full facts, the condition to know before buying (membership, in-store only, end date), and the same product at other stores.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

No build step, no network loads: `app/` is plain HTML, CSS, and ES modules, with the deals as data in `app/deals.js`. Open `app/index.html` on desktop or a phone.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`, unchanged from the kit).

## License

MIT — see [LICENSE](LICENSE).
