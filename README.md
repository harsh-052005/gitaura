# <img src="public/logo.svg" width="38" alt=""> GitAura

[**Open GitAura**](https://harsh-052005.github.io/gitaura/) · [Compare developers](https://harsh-052005.github.io/gitaura/compare/)

**Your code tells a story.** Explore public GitHub projects, discover a developer persona and turn visible gaps into a personal checklist.

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6) ![License](https://img.shields.io/badge/license-MIT-a3e635)

![GitAura homepage](docs/screenshots/home.png)

## Explore

- Search profiles or compare two usernames. Inspect language bytes, repository health, radar dimensions and recent events.
- Review the evidence behind each score, save favorite profiles and track growth tasks locally. Press Cmd or Ctrl + K for search and history.
- Export themed PNG cards and PDF summaries. Share links and Markdown badges.

Chrome captures below use recorded public REST samples for repeatability. Production calls GitHub.

![Dashboard](docs/screenshots/dashboard.png)
![Comparison](docs/screenshots/comparison.png)

<img src="docs/screenshots/mobile.png" width="260" alt="Mobile homepage"> <img src="docs/screenshots/light.png" width="298" alt="Light theme">

## Architecture

```mermaid
flowchart LR
  A[Next.js App Router] --> B[Zod validation]
  B --> C[In-memory promise cache]
  C --> D[Octokit]
  D --> E[GitHub REST]
  D --> F[Optional GitHub GraphQL]
  C --> G[Streamed report]
  G --> H[TypeScript scoring]
  H --> I[React and Recharts]
```

Tailwind CSS and custom styles define the themes. Canvas draws the globe. Motion animates metrics. jsPDF builds reports. No database or AI subscription is needed.

## Local setup

Use Node 24 and npm with Git installed.

```sh
git clone https://github.com/harsh-052005/gitaura.git
cd gitaura
npm ci
cp .env.example .env.local
npm run dev
```

Open [localhost](http://localhost:3000). Anonymous REST works within GitHub limits. To enable GraphQL create a dedicated public-only read token with no private access and store it as GITHUB_TOKEN in .env.local or the host's encrypted environment. Never use personal CLI credentials. Set NEXT_PUBLIC_APP_URL to the canonical site origin for metadata. Restart or redeploy after changes.

## Reading the numbers

Consistency carries 25%, documentation 20%, collaboration 15%, maintenance 15%, diversity 10% and organization 15%. Missing dimensions leave the denominator. An empty denominator produces no score. See [the full methodology](src/components/Method.tsx). This describes public signals and cannot measure developer ability.

Up to 300 repositories, six language responses and three original file trees contribute. File checks are heuristics. Forks can inflate totals. Restricted calendars and the token owner's calendar are withheld. Without GraphQL the activity chart shows repository creation only. Anonymous quotas are shared by IP. Cache and request limits are per server instance. Exported avatars depend on image availability.

## GitHub Pages

The [live site](https://harsh-052005.github.io/gitaura/) uses the GitHub REST API directly from each visitor’s browser. GitHub applies anonymous request limits. Results are cached per tab for one hour. Use `/gitaura/analyze/?user=harsh-052005` for shareable profile URLs. No secrets are required. Token-backed calendars, collaboration metrics, server snapshots and dynamic social previews require the full Next.js server.

The [Pages workflow](.github/workflows/pages.yml) runs tests, builds the static site with `npm run build:pages` and publishes `pages-out/` on pushes to main. The separate server build remains available for local development or Vercel.

## Verify and deploy

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, then `npm start`. In another terminal run `npm run e2e` with Google Chrome installed. LIVE=1 uses the live API. Import this repository in Vercel using the Next.js preset, configure the environment above and deploy main.

## Learn and contribute

[Walkthrough](docs/PROJECT_EXPLAINED.md) · [Development](docs/DEVELOPMENT_GUIDE.md) · [Interview notes](docs/INTERVIEW_PREPARATION.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

Roadmap priorities include shared rate limiting, deeper documentation checks and longitudinal comparisons.

Designed and developed by Harsh Sinha. [MIT](LICENSE).

### Local fallback during rate limits

On a trusted local machine with Node 24 and GitHub CLI signed in, run `npm run snapshot -- USERNAME` to save a public REST report locally. Anyone using that local server can request the saved public report. The server never invokes the CLI. Snapshot files are excluded from Git and Vercel. During a rate limit, GitAura can reuse a previous report less than 24 hours old and automatically retries after reset. Successful anonymous analyses refresh existing snapshot files. Searches never opt new profiles into disk storage. Delete the corresponding file in .local-reports to remove it from disk.
