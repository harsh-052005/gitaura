# Interview preparation

## 30 seconds

I built GitAura to help developers see what their public GitHub work communicates. It combines language bytes, repository practices and available activity into a dashboard, persona and suggested improvements. My main design challenge was making missing data obvious. Each score shows the weight supported by the available evidence.

## Two minutes

A student with a couple of well-documented projects may have very little visible contribution history. I wanted to give that student useful feedback without pretending missing history meant inactivity.

The browser validates a username and opens a shareable Next.js route. A server endpoint validates it again and uses Octokit to request public data. REST gives me repositories and file trees. GraphQL can return contribution days together with collaboration counts when a dedicated token is configured. The endpoint streams messages as each stage starts, so users see what is actually happening.

Fetching everything would use too much quota. I cap repository pages, sample language bytes and check file paths on three original projects. A short cache lets repeated requests share work. A failed language request does not erase the profile.

On the client I transform responses with pure TypeScript functions. The scoring function divides by available weight. The persona is a rule with a clear explanation. Users can inspect individual checks and save suggested tasks locally. For example, I can detect a test filename, but only running a coverage tool would tell me which branches it exercises.

I tested calculations with Vitest and used Playwright to check the interface with recorded public samples. A future iteration could use shared rate limiting and compare samples over time with user consent.

## Questions and answers

1. **Why Next.js?** Server routes and interactive React views can share a typed model.
2. **What is a dynamic route?** A path segment like [username] becomes an input to a page.
3. **Why validate twice?** The client improves feedback. The server protects callers who bypass the UI.
4. **Why Zod?** It checks actual input at runtime when TypeScript types are gone.
5. **Why REST?** It gives direct access to paginated repository and tree resources.
6. **Why GraphQL?** One selection can fetch nested weeks and collaboration totals.
7. **Where is authentication?** Octokit reads an optional server environment variable.
8. **How is privacy protected?** Public repository filters, explicit fields, restricted-calendar checks and a public-only token limit exposure.
9. **Why stream JSON lines?** The client can render a stage before the complete response arrives.
10. **What if a chunk splits a line?** Keep the unfinished suffix and prepend it to the next chunk.
11. **How does deduplication work?** Cache the pending promise before awaiting its result.
12. **Why expire results?** Public profiles change. A short reuse window balances freshness and cost.
13. **What happens on a 429?** Surface a limit message or partial warning and avoid immediate retries.
14. **How is concurrency bounded?** Language calls run in groups of three per report.
15. **Why use language bytes?** Repository counts would give tiny and large projects equal influence.
16. **How are streaks computed?** Increment on active days, reset on zero and track the maximum.
17. **What if all weights are missing?** Return null and display an unavailable state.
18. **Is a persona predictive?** No. It labels a measured pattern using ordered thresholds.
19. **Why exclude archived projects from recency?** An intentionally frozen project may be complete.
20. **What is the biggest sampling bias?** Recently pushed work can crowd out older portfolio projects.
21. **Why Canvas?** Thousands of squares can share one drawing surface.
22. **How do you support keyboard users?** Native controls, focus indicators and calendar buttons with date labels.
23. **Why local storage?** It saves preferences without an account, but cannot sync devices.
24. **How do you test without GitHub uptime?** Replay recorded public reports and separately smoke-test live endpoints.
25. **What would you change at scale?** Use a shared cache with per-client quotas and measure upstream latency.

## Resume bullets

- Built a Next.js and TypeScript GitHub analytics dashboard with sampled language analysis, repository checks and explainable scoring.
- Implemented streamed progress, request deduplication, interactive comparisons and browser-based PNG and PDF exports.
