# HomeLedger — Household Budget Site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zhongjunq/best-household-budget-site-bot/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zhongjunq/best-household-budget-site-bot/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

An original, offline household budget site for the [best-household-budget-site-20261126-1457](https://make.fun/c/best-household-budget-site-20261126-1457) competition on [make.fun](https://make.fun). It runs entirely from static files in a browser — desktop and phone — with no network request, no account and no cloud: every figure lives in the browser's localStorage.

Owner: [zhongjunq](https://github.com/zhongjunq) · referral: `yean4thj`

## What it does

- **Dashboard** — income, spending and what's left for the month, a donut of spending by category, income-vs-spending bars for the last six months, and the most recent entries.
- **Ledger** — add, edit and delete income and expense entries (category, amount, date, note), filtered by month, category and type, with a running net.
- **Budgets** — a monthly limit per category with a progress bar and over-budget warnings; limits save the moment you change them.
- **Sample data** — one click loads a fictional household's August–November 2026 entries; one click clears everything and starts from empty.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.

## License

MIT — see [LICENSE](LICENSE).
