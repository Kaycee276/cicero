# Cicero Roadmap: From Hackathon Kit to Zcash's RainbowKit

> Last updated: 2026-12-13. Completed work: the [10-day hardening sprint](./MILESTONES.md).

Cicero becomes the default way any app connects to a Zcash wallet and gets paid in shielded ZEC. That means one install, one provider, any wallet, and confirmed payments.

RainbowKit won by sitting on top of a de facto standard (EIP-1193, then EIP-6963 wallet discovery) and making the developer path take minutes. Zcash has no such standard yet. So Cicero has to do two jobs: be the best kit, and help write the standard it sits on. Whoever ships the reference implementation of `window.zcash` effectively sets the default.

## Contents

- [North-star metrics](#north-star-metrics)
- [Principles](#principles)
- [Timeline at a glance](#timeline-at-a-glance)
- [Phase 0: Foundations](#phase-0-foundations-weeks-1-to-3)
- [Phase 1: Payment confirmation](#phase-1-payment-confirmation-weeks-3-to-8)
- [Phase 2: Developer experience parity with RainbowKit](#phase-2-developer-experience-parity-with-rainbowkit-weeks-6-to-12)
- [Phase 3: Ecosystem standard](#phase-3-ecosystem-standard-weeks-8-to-20-runs-in-parallel)
- [Phase 4: Multi-framework and platforms](#phase-4-multi-framework-and-platforms-weeks-12-to-20)
- [Phase 5: Merchant and commerce products](#phase-5-merchant-and-commerce-products-months-5-to-12)
- [Quality, security and trust](#quality-security-and-trust-all-phases)
- [Growth, community and funding](#growth-community-and-funding)
- [Risks and open questions](#risks-and-open-questions)

---

## North-star metrics

| Metric                                       | Today           | 6 months | 12 months |
| -------------------------------------------- | --------------- | -------- | --------- |
| Weekly npm downloads (`@cicero-zcash/*`)     | Not tracked yet | TBD      | TBD       |
| Production apps using Cicero                 | Showcase only   | TBD      | TBD       |
| Wallets implementing `window.zcash` natively | 0               | TBD      | TBD       |
| Shielded payments confirmed through Cicero   | 0               | TBD      | TBD       |
| External contributors (merged PRs)           | 0               | TBD      | TBD       |

Targets get set once download and usage tracking is in place (Phase 0.5).

## Principles

- **Privacy by default.** Nothing about the user's address, balance or payments leaves their device or gets persisted unless the developer explicitly opts in.
- **Headless core, thin bindings.** All logic lives in `@cicero-zcash/core`. React, Vue, Svelte and React Native are wrappers.
- **Standard first, kit second.** Every wallet-specific workaround is a gap in the standard to be fixed upstream.
- **Payments must be verifiable.** A checkout that cannot confirm payment is only a connect button.

## Timeline at a glance

Weeks count from the start of work. Phases overlap, and quality and security work runs throughout.

| Track                             | Weeks      |
| --------------------------------- | ---------- |
| Phase 0: Foundations              | 1 to 3     |
| **Phase 1: Payment confirmation** | **3 to 8** |
| Phase 2: DX parity                | 6 to 12    |
| Phase 3: Ecosystem standard       | 8 to 20    |
| **1.0 release, API frozen**       | **12**     |
| Phase 4: Multi-framework          | 12 to 20   |
| Phase 5: Merchant products        | 20 to 52   |
| Quality and security              | 1 to 52    |

Phase 3 starts early and runs alongside Phases 1 and 2, because wallet adoption is the slowest dependency.

---

## Phase 0: Foundations (weeks 1 to 3)

Phase 0 fixes what a privacy-literate reviewer would flag on day one. No new features ship until it's done.

### 0.1 Privacy-safe persistence

`CiceroContext.tsx` writes `cicero_address`, `cicero_balance` and per-network balances to `localStorage` in about 10 places. Any script on the host page, or any browser extension, can read them.

- [ ] Introduce a single `storage` adapter in core, with options `'memory'` (default), `'session'`, `'local'` or a custom implementation.
- [ ] Persist only the wallet id by default, which is enough to offer reconnect. Never persist balances.
- [ ] Persist addresses only when the developer sets `persistAddress: true`, with a docs warning explaining the tradeoff.
- [ ] Add a `clearCiceroStorage()` helper and call it on `disconnect()`.
- [ ] Write a short privacy model page: what Cicero stores, where, for how long, and what it sends to third parties. This includes the price API that `useZcashPrice` calls.

### 0.2 Break up the god-provider

`CiceroContext.tsx` is 657 lines. It mixes connection, network sync, balance polling, price conversion and modal state.

- [ ] Move state into a framework-agnostic store in core (`createCiceroClient()`), with `subscribe` and `getState` in the style of wagmi's `createConfig` or Zustand vanilla.
- [ ] Split the store into slices: `connection`, `network`, `balance`, `price`, `ui`.
- [ ] Make the React package thin hooks over the store via `useSyncExternalStore`. Target: under 150 lines for the provider.
- [ ] Separate the contexts (or use selectors) so a balance tick doesn't re-render every consumer.

### 0.3 Dependency and bundle hygiene

- [ ] Move `@zucchinifi/dapp-sdk` to an optional peer dependency, loaded lazily the first time Zucchini is selected.
- [ ] Make `lucide-react` icons tree-shakeable, or inline the few SVGs used.
- [ ] Set a bundle-size budget in CI with `size-limit`: core at most 15 kB gzip and React at most 35 kB gzip, excluding QR.
- [ ] Lazy-load the QR code renderer. Only ZIP-321 wallets need it.
- [ ] Mark both packages `sideEffects: false` except the CSS.

### 0.4 Wallet model clean-up

- [ ] Split "wallets" into three capability types: **signing wallets** (can pay), **watch-only** (viewing keys) and **dev** (burner).
- [ ] Add an explicit capability object per adapter, for example `{ connect, send, getBalance, switchNetwork, signMessage }`, so the UI never offers "Pay" on a viewing key.
- [ ] Present viewing keys in the UI as an "Audit mode" and the burner as a "Dev mode". Hide dev mode on mainnet by default.

### 0.5 Release engineering

- [ ] Adopt Changesets for versioning and changelogs across `core` and `react`.
- [ ] Publish with npm provenance from GitHub Actions. No more manual `npm publish` from a laptop.
- [ ] Write down the semver policy. Target a 1.0 API freeze at the end of Phase 2.
- [ ] Track the north-star metrics from npm download stats and a public showcase registry. The SDK itself sends no telemetry.

---

## Phase 1: Payment confirmation (weeks 3 to 8)

Phase 1 makes "did the customer pay?" answerable for every wallet, including the QR-only ones. Today, for Zashi, Ywallet and Zelcore, `sendPayment` returns `submitted: true` and no proof of payment.

Shielded payments can't be looked up on a block explorer. The merchant is the only party who can see them, by trial-decrypting the chain with their own viewing key. Cicero should package that into something a web developer can run in an afternoon.

### 1.1 Invoices

- [ ] Add an `Invoice` type in core: `id`, `amount`, `currency` (ZEC or a fiat amount locked to a ZEC quote), `expiresAt`, `status` and `metadata`.
- [ ] Give each invoice its **own diversified Unified Address**, derived from the merchant's key. Payments then match on the address, so a wallet that drops or mangles memos still works, and invoices can't be linked to each other on-chain.
- [ ] As a fallback for transparent or legacy flows, also put the invoice id in the ZIP-321 memo.
- [ ] Lock the fiat-to-ZEC quote for a configurable window, 15 minutes by default, with clear UI for expiry and re-quote.
- [ ] Handle underpayment and overpayment: an `underpaid` status with a "pay the remaining X" request, and an `overpaid` flag for the merchant to act on.

### 1.2 `@cicero-zcash/server`: the watcher

- [ ] A Node package that holds the merchant's **viewing key only**. It never holds spending keys.
- [ ] Scan compact blocks from a lightwalletd server and trial-decrypt with the viewing key. Wrap a mature Rust light-client library (`zcash_client_backend`) via napi-rs or WASM instead of reimplementing the cryptography.
- [ ] Watch the mempool stream for fast "payment seen" feedback, then confirm at a configurable depth.
- [ ] Storage adapters for SQLite, Postgres and Redis, so the scan resumes after a restart.
- [ ] Ship a Docker image and a one-click deploy template for Render, Fly and Railway.
- [ ] Expose a REST API: `POST /invoices`, `GET /invoices/:id`, plus Server-Sent Events for live status.

### 1.3 Webhooks

- [ ] Emit `invoice.seen`, `invoice.confirmed`, `invoice.underpaid` and `invoice.expired`.
- [ ] Sign payloads with HMAC-SHA256, include a timestamp to block replays, and retry with exponential backoff.
- [ ] Provide a `verifyCiceroWebhook()` helper and a local CLI to replay events while developing.

### 1.4 Client side

- [ ] A `useInvoice(invoiceId)` hook with live status from Server-Sent Events, falling back to polling.
- [ ] A `<CiceroCheckout invoice={…} />` component: amount, QR, deep links, countdown, "Payment seen", "Confirmed". Every state is themeable.
- [ ] A Next.js route-handler template and an Express middleware, so a paywall works end to end with about 20 lines of code.
- [ ] Rebuild the zk-paywall showcase on this flow, so the demo proves real confirmation and not just submission.

### 1.5 Hosted option (later)

A hosted watcher for merchants who don't want to run infrastructure. Holding viewing keys for others is a trust and compliance decision, so this comes only after the self-hosted version is solid and audited (see [Quality, security and trust](#quality-security-and-trust-all-phases)).

---

## Phase 2: Developer experience parity with RainbowKit (weeks 6 to 12)

Phase 2 closes the gap between "works" and "I'd pick this over writing my own." The table maps each RainbowKit strength to what Cicero ships.

| RainbowKit strength                           | Cicero deliverable                                                                                                                |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Scaffold in one command (`create-rainbowkit`) | `npm create cicero-app` with Next.js, Vite and Remix templates, and a paywall or tip-jar starter                                  |
| `getDefaultConfig()` with good defaults       | `getDefaultConfig({ appName, network, wallets })` that works with zero other options                                              |
| Custom wallet lists (`connectorsForWallets`)  | `walletGroups([{ groupName: 'Recommended', wallets: [...] }])` and a documented `createWallet()` API for third parties            |
| Built-in themes plus `Theme` tokens           | `lightTheme()`, `darkTheme()`, `midnightTheme()`, and a fully typed token object (radii, fonts, colors, shadows)                  |
| `ConnectButton.Custom` render prop            | `<CiceroConnectButton.Custom>` exposing every piece of state, for fully custom UI                                                 |
| Recent-wallet memory and install prompts      | "Last used" badge, detection of installed extensions, and "Get wallet" flows with store links and QR                              |
| Localisation (20+ languages)                  | i18n with a `locale` prop. Start with English, Spanish, Portuguese, Turkish, Chinese, Japanese, French                            |
| SSR safety                                    | No `window` access at import time; hydration-safe reconnect in the Next.js App Router                                             |
| Sign-in with Ethereum                         | **Sign-in with Zcash**: a ZIP-proposed message-signing flow for wallets that support it, viewing-key proof of ownership otherwise |

### 2.1 Hooks API

A small, stable, wagmi-style surface that developers learn once:

- `useAccount()`, `useConnect()`, `useDisconnect()`
- `useBalance()`, `useNetwork()`, `useSwitchNetwork()`
- `useSendPayment()`, `useInvoice()`
- `useZecPrice()`, with a pluggable price source and no default third-party call unless the developer enables it

Each hook returns `{ data, error, status, isLoading }` consistently. Errors are typed: `UserRejectedError`, `WalletNotInstalledError`, `NetworkMismatchError`, `InsufficientFundsError`.

### 2.2 Documentation site

- [ ] Restructure the docs into Quick start (5 minutes), Guides, API reference (generated from TSDoc), Recipes and the Privacy model.
- [ ] Add a live, editable playground on every component page. The studio already exists; wire it into the docs.
- [ ] Write recipes: paywall, tip jar, donation page, e-commerce checkout, gated Discord role, auditor dashboard.
- [ ] Write a "Zcash for web developers" primer covering shielded pools, Unified Addresses, viewing keys and ZIP-321, in plain language.
- [ ] Ship `llms.txt` and an MCP-friendly docs bundle. The repo's `skill` folder is a start, and AI-assisted setup is now a major adoption channel.

### 2.3 Developer tooling

- [ ] A testnet faucet link plus a regtest Docker compose (zcashd or zebra with lightwalletd) for local end-to-end tests.
- [ ] Mock providers exported from `@cicero-zcash/core/testing`, so apps can unit-test their own checkout flows.
- [ ] React DevTools-friendly display names, plus a `debug` flag that logs every state transition.

---

## Phase 3: Ecosystem standard (weeks 8 to 20, runs in parallel)

Phase 3 is the biggest lever: when wallets implement one provider standard, every app built on Cicero gets each new wallet for free. This is how RainbowKit's scale actually happened, on top of EIP-1193 and EIP-6963.

### 3.1 `window.zcash` provider spec (via [zcash/zips#1483](https://github.com/zcash/zips/issues/1483))

See also [`rfcs/0001-window-zcash-provider.md`](./rfcs/0001-window-zcash-provider.md).

- [ ] Pin down a minimal method set: `zcash_requestAccounts`, `zcash_getAddresses`, `zcash_getNetwork`, `zcash_switchNetwork`, `zcash_sendPayment` (taking a ZIP-321 URI), `zcash_signMessage`, `zcash_getViewingKey` (with explicit user consent).
- [ ] Define events: `accountsChanged`, `networkChanged`, `disconnect`.
- [ ] Use standard error codes in the style of EIP-1193 (4001 user rejected, 4100 unauthorized, 4200 unsupported method).
- [ ] Add multi-wallet discovery modelled on EIP-6963: wallets announce themselves on a `zcash:announceProvider` event with name, icon and reverse-DNS id. Then two extensions no longer fight over `window.zcash`.
- [ ] Write a privacy section: what a site may learn without consent (nothing), and what each permission reveals.

### 3.2 Mobile sessions, not one-shot QR

ZIP-321 QR handoff is one-way: the app never hears back. This is the main reason mobile payments can't confirm today.

- [ ] Evaluate WalletConnect v2 (Reown) with a Zcash CAIP-2 namespace for two-way sessions. Zashi and Ywallet would return the txid and live account changes.
- [ ] As a lighter alternative, propose a ZIP-321 extension with a signed `callback` parameter, so a wallet can report the txid to a URL after broadcast.
- [ ] Keep plain QR as the universal fallback, with confirmation via the Phase 1 watcher.

### 3.3 Conformance suite and wallet partner program

- [ ] Publish `@cicero-zcash/conformance`: a test page and a script that any wallet team runs to check their provider against the spec.
- [ ] Add a "Cicero Verified" badge for wallets that pass, plus a listing process through a pull request to the wallet registry.
- [ ] Approach each wallet team directly, offering an integration PR from the Cicero side. Priority order: Zashi (largest user base), Ywallet, then Zucchini and Noir, who already support RPCs.
- [ ] Hold a monthly wallet-maintainers call while the spec is moving.

### 3.4 Beyond browsers

- [ ] Hardware wallets: Keystone (QR-based, already supports Zcash) and Ledger, as signing backends for desktop flows.
- [ ] Cross-chain entry: let users pay a Zcash invoice from other assets through a swap provider such as NEAR Intents or Maya. Many shoppers won't hold ZEC yet.

---

## Phase 4: Multi-framework and platforms (weeks 12 to 20)

Phase 4 takes Cicero beyond React. It's cheap only after Phase 0 moves all logic into the core store. Each binding should be a few hundred lines.

| Package                                       | Why it matters                                                                                              | Order                                 |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `@cicero-zcash/web` (Web Components)          | Works in any site, including WordPress, Webflow and plain HTML. Reaches the most merchants per line of code | 1                                     |
| `@cicero-zcash/vue`                           | Vue and Nuxt have a large share of indie and e-commerce builders                                            | 2                                     |
| `@cicero-zcash/svelte`                        | Popular with the privacy and crypto-native crowd                                                            | 3                                     |
| `@cicero-zcash/react-native`                  | Native in-app checkout with deep links to Zashi and Ywallet, no QR needed on the same phone                 | 4                                     |
| Script-tag embed (`<script src=…/cicero.js>`) | A pay button with no build step, for bloggers and donation pages                                            | Ships with the Web Components package |

- [ ] Generate the core API reference once, then document each binding with the same examples side by side.
- [ ] Run the same end-to-end suite against every binding so behaviour stays identical.

---

## Phase 5: Merchant and commerce products (months 5 to 12)

Phase 5 turns the kit into the place merchants accept private payments. RainbowKit stops at connect. Cicero can go further, because nobody owns "Stripe for shielded ZEC" yet.

### 5.1 Commerce plugins

- [ ] WooCommerce plugin, built on the Web Components package and the Phase 1 watcher.
- [ ] Shopify app, if Shopify's alternative-payments rules allow it. Otherwise a Shopify "pay with link" flow.
- [ ] BTCPay Server plugin. BTCPay merchants already self-host and care about privacy, so it's a natural channel.
- [ ] Gumroad-style payment links: create a link in a dashboard, share it, get paid. No code needed.

### 5.2 Recurring and gated access

Zcash has no smart contracts, so subscriptions work as scheduled invoices.

- [ ] Recurring invoices with reminders, and a grace period before access lapses.
- [ ] Access tokens issued on confirmation: a signed JWT, or a cookie for paywalls. Content gating needs no account.
- [ ] Integrations for gated Discord and Telegram roles.

### 5.3 Merchant dashboard (self-hostable)

- [ ] Invoice list, status, export to CSV for accounting.
- [ ] Auditor access built on the existing viewing-key support. An accountant sees incoming payments and can't spend.
- [ ] Optional fiat price records at time of payment, for tax reporting.

### 5.4 Business model options

These keep the SDK MIT-licensed and free.

| Option             | How it earns                                                          | Tradeoff                                                |
| ------------------ | --------------------------------------------------------------------- | ------------------------------------------------------- |
| Grants             | Zcash Community Grants and other ecosystem funds for public-good work | Not sustainable on its own; tied to milestones          |
| Hosted watcher     | Monthly fee for merchants who don't self-host                         | Holding viewing keys brings trust and compliance duties |
| Commerce plugins   | Paid support tier for WooCommerce and Shopify merchants               | Support load                                            |
| Enterprise support | SLAs for exchanges and larger merchants                               | Needs a team                                            |

---

## Quality, security and trust (all phases)

This section runs through every phase. A payments SDK for a privacy coin gets adopted only if developers trust it more than their own code.

### Testing

- [ ] Unit tests: keep core at 90% or more line coverage, with every adapter tested against a mock provider.
- [ ] Contract tests: one shared suite that every wallet adapter must pass, the same suite wallets run for conformance.
- [ ] End-to-end tests: Playwright against the docs site and `cicero-demo`, with the burner wallet and a regtest network in CI.
- [ ] Payment tests: a regtest scenario that creates an invoice, pays it from a scripted wallet, and asserts that the watcher confirms and the webhook fires.
- [ ] Visual regression tests for every theme and modal state.

### Security

- [ ] Threat model document: malicious host page, malicious extension, compromised watcher, phishing clones of the modal.
- [ ] Strict validation of every address and ZIP-321 field before showing a payment request, so a tampered URI can't swap the recipient.
- [ ] Display recipient and amount from the parsed URI, never from app-supplied display strings.
- [ ] Third-party security audit of core and the server watcher before 1.0. Budget for it in the first grant application.
- [ ] `SECURITY.md` with a disclosure address and response times; supply-chain hygiene with npm provenance, lockfile review and Dependabot.

### Accessibility and quality

- [ ] WCAG 2.2 AA modals: focus trap, Escape to close, screen-reader labels on every wallet option, reduced-motion support.
- [ ] Lighthouse and bundle-size checks on every pull request.
- [ ] Stable public API from 1.0, with deprecations announced one minor version ahead.

---

## Growth, community and funding

Growth comes from being the obvious answer wherever a Zcash developer looks: the forum, the ZIP repo, hackathon starter kits, and AI coding assistants.

### Distribution

- [ ] Become the official starter kit for future Zcash hackathons. Offer judges and organisers a "Best use of Cicero" prize.
- [ ] Get listed on z.cash developer resources, the Zcash Community Forum wiki and awesome-zcash lists.
- [ ] Post a showcase gallery of apps built with Cicero, each with a link and a one-line description. Social proof is how RainbowKit spread.
- [ ] Publish monthly build-in-public updates on the forum and X: what shipped, metrics, what's next.
- [ ] Present talks and workshops at Zcon and other privacy and crypto conferences, built around a 10-minute "accept shielded ZEC" live demo.

### Community

- [ ] Write `CONTRIBUTING.md`, label good first issues, and add a wallet-adapter template so anyone can add a wallet in one pull request.
- [ ] Open GitHub Discussions for questions and RFCs. Move spec debate there from chat.
- [ ] Add a governance note: who merges, how RFCs are accepted, and a path to a second maintainer. Bus factor of one is a top adoption risk.

### Funding

- [ ] Apply to Zcash Community Grants with milestones that map to Phases 0 to 3, including the security audit.
- [ ] Apply to other privacy-tech funds where eligible.
- [ ] Seek co-funding from wallet teams for their own integrations and the conformance suite.

---

## Risks and open questions

The biggest risk is that wallets don't adopt the standard, which leaves Cicero maintaining one-off adapters forever.

| Risk                                          | Impact                                                               | Mitigation                                                                                                          |
| --------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Wallets don't adopt `window.zcash`            | Cicero stays a pile of adapters, and each wallet update can break it | Offer integration PRs to wallets, provide the conformance suite, start with Zucchini and Noir who already have RPCs |
| A wallet or foundation ships a competing kit  | Fragmentation, or Cicero gets sidelined                              | Collaborate early; offer to make Cicero the reference implementation of whatever standard wins                      |
| Watcher bug misses or double-counts a payment | Merchants lose money and trust                                       | Regtest payment tests, confirmation-depth defaults, audit before 1.0                                                |
| Single maintainer                             | Adoption stalls; teams won't depend on it                            | Recruit a second maintainer through grants; document everything                                                     |
| Small Zcash user base                         | Low download numbers regardless of quality                           | Phase 3.4 cross-chain entry, plus merchant plugins that reach non-crypto buyers                                     |
| Regulatory pressure on privacy-coin payments  | Platforms such as Shopify may refuse listing                         | Lead with self-hosted tools and open-source plugins; keep hosted features optional                                  |

### Open questions

- [ ] Is the target 1.0 date tied to a grant milestone or a conference such as Zcon?
- [ ] Is a hosted product wanted at all, or should Cicero stay purely self-hosted and open source?
- [ ] Which wallet team is most likely to co-sign the `window.zcash` ZIP first?
- [ ] For refunds, should invoices ask the payer for a return address in advance, given that shielded payments don't reveal the sender?
