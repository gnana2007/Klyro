# Design and functionality review — 17 December 2026

## Findings and changes

| Priority | Finding | Change |
| --- | --- | --- |
| P0 | The origin comparison accepted unrelated HTTPS hosts when their ports matched. | Compare full origins; regression covers foreign HTTPS hosts and mismatched ports. |
| P1 | Scan jobs used setImmediate after returning a response. Serverless polling can reach a different SQLite instance. | Vercel completes the scan in the original request and returns its snapshot. Persistent hosts queue work with Next.js after(). |
| P1 | SQLite on Vercel was described as durable when DATABASE_PATH was configured, despite instance-local storage. | Report serverless and in-memory storage as temporary; show a workspace notice. |
| P1 | Interval monitoring was offered on a host without a persistent process. | Stop serverless timer startup; expose capability and explain unavailable monitoring in the UI/API. |
| P1 | Wallet chain-change handlers dispatched updates from inside a React state updater. Browser logs showed cross-component render updates. | Publish wallet changes from the provider event handler, using the current wallet ref. |
| P1 | Scan completion was reported before activity rows finished persisting, allowing a premature empty ledger. | Wait for indexing before marking the job complete and rendering its snapshot; distinguish an unindexed ledger from an empty indexed window. |
| P2 | The landing page repeated feature explanations and static diagrams before offering a useful interaction. | Replace decorative diagrams and repeated sections with an address/network form, real local flag decoding, a concise investigation ledger and three workflow steps. Preserve existing brand tokens. |
| P2 | The scanner's implicit network label included option text in exact label lookups. | Give the network control an explicit accessible name; verify address/network transfer from the landing form. |

## Remaining infrastructure requirements

Vercel's SQLite database is per instance. History, passport URLs, comparisons across instances and registry records require a shared durable backend or deployment of the existing Node application on a persistent volume. Returning a scan in its original response improves read-only scanning; it does not make serverless storage durable. Monitoring requires a persistent Node process. Use the existing Docker/Compose setup with a volume for the complete workflow.

0G inference needs valid provider configuration and available existing credits. Authenticated Chainlink CRE runtime simulation remains unverified. No real wallet transaction or public-chain publication was performed during this review. Wallet browser tests use an injected test provider; contract execution uses local Anvil.

The lockfile received compatible security updates. npm audit still reports the CRE SDK's pinned Zod 3 dependency; automatically downgrading the SDK to 0.0.0 is not an acceptable fix. A compatible upstream SDK release is required.

## Validation

- TypeScript and production build executed locally.
- 107 unit/regression tests, including both serverless and queued scan response paths.
- 11 Foundry tests and a real Uniswap v4 local baseline/hook simulation.
- Desktop and mobile browser journeys cover wallet state, scanner validation, scan/evidence navigation, passport integrity, historical comparisons and landing-form handoff.
- A live read-only Ethereum scan of 0x322dcEc4958C14e021A9F1cD49DF11b9457968cC completed at block 26648485 with runtime-matched source and observed pool context.
- Revised desktop and 390px mobile landing layouts inspected in browser.

See the pull request for the final check outcomes. Local validation does not establish that production deployment or external provider configuration has changed.
