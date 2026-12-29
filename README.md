# Grant Audit

**A one-credit gap can hide three incorrect orders.** Reconcile purchased and issued credits per order, including retries and refunds.

按订单核对支付、退款与权益流水，识别少发、多发和退款后未扣回。

**[在线试用](https://etherstrings.github.io/grant-audit/)** · **[Live demo](https://etherstrings.github.io/grant-audit/#lang=en)** · [All three demos](https://etherstrings.github.io/engineering-replays/#project=grant-audit&lang=en)


[中文说明](#中文说明) · [Example](examples/mismatch.json) · [Offline demo](index.html) · [Checks](analyze.test.mjs)

![Five synthetic orders show a missing grant, a double grant and an incomplete reversal](preview.png)

Open `index.html` locally and switch between **Original** and **Reconciled**. Edit the JSON to replay a synthetic ledger. The page runs offline and does not modify accounts. Node.js 20+ is sufficient for the CLI. There is no install step.

```sh
node run.mjs examples/mismatch.json
node run.mjs examples/balanced.json --strict
node --test
```

The first example flags 3 of 5 orders with differences of −8, +5 and +2 units. One duplicate delivery is ignored. The second snapshot adds compensating events, bringing every difference to zero. The program never sends refunds or changes balances.

## Model

Use a single cut-off time, one payment per order and one type of entitlement. Supply up to 20,000 events. Each event has this shape.

```json
{"id":"P1","order":"A","kind":"paid","units":10}
```

- `id` is a globally unique event key. Use the same ID for an exact retry. Conflicting reuse invalidates the input. Map source-specific keys to anonymous IDs first. Order and event IDs allow up to 48 ASCII letters, digits, periods, underscores or hyphens, starting with a letter or digit.
- `units` is an integer from 1 to 1,000,000,000. It represents entitlement quantity. Supply refunds already mapped to units.
- `paid − refund` gives expected issuance. `grant − revoke` gives observed issuance. A positive delta means more credits were issued than expected.
- Missing or multiple payments and invalid reversals take priority over a net difference. The report cannot discover an order absent from both sources, or distinguish two wrong events that cancel exactly.
- Excludes spending, balances, expiry, split payments, currency allocation, subscriptions and timing delays. Review findings after the expected fulfillment window. It is a read-only discrepancy report.

Use `--strict` to exit 1 on findings. Valid default runs exit 0. Invalid data exits 2. Keep private mappings and exported reports outside the repository.

## 中文说明

打开 `index.html`，先看 B、C、D 三单，再点击“补齐差额后”。五笔虚构订单合计只少发一次，逐单却能查出三处差异。同一事件重复通知仅计一次。转换时先把退款映射成权益次数，按共同截止时间导出并脱敏。这里核对发放流水，无法推算已消费后的用户余额。工具不会连接任何支付渠道，也不会自动补发或退款。

Open **Edit input → Load local JSON** to import a file up to 8 MB. Sample links preserve the selected example and language. Custom input stays in the browser and is never encoded in a link.

## Development

The CLI and browser use the same analysis function. After editing `analyze.mjs` or the bundled JSON examples, run `node --test` and `node rebuild.mjs` to refresh the standalone page. Keep sample identifiers fictional.
