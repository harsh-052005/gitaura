# GitAura from search to score

Think of the browser as a reader and the server as a librarian. The reader asks for a username. The librarian gets public records from GitHub, selects useful fields and returns a small report. The browser turns it into charts. No user sign-in is needed.

## Follow a search

1. In src/components/Common.tsx the search form checks the name with a Zod rule from src/lib/model.ts. The Next.js router opens /analyze/octocat, for example.
2. src/app contains the pages, styles and API endpoint. A folder in brackets captures a changing part of the URL. The page passes that username to Report.tsx, which requests /api/octocat.
3. The server validates again because anyone can call a URL directly. REST uses separate URLs for a profile, repository pages, events, language bytes and file trees. A tree lists file paths and sizes without downloading the code. GraphQL asks for selected fields together, such as calendar weeks and review counts.
4. Octokit reads an optional server token. The browser never receives it. Only use a dedicated public-only account without private access. The app skips the token owner's calendar and withholds calendars with restricted contributions. Public event data is separate from the calendar.
5. Each line of the response is one JSON object. A stage message updates the loading view. The last line contains a report or error. This avoids a made-up progress bar.
6. Components under src/components display that report. Recharts draws charts, Motion updates numbers and CSS controls transitions. Globe.tsx computes positions on latitude rings with sine and cosine, hides the far side and rotates the points over time. Reduced motion freezes the globe.
7. public contains the orbital logo. tests contains logic checks, recorded public data and a browser journey. The workflow in .github runs checks on GitHub.

## Why results differ

Each server instance keeps up to 60 promises keyed by lowercase username. A promise represents work in progress or its result. A second request can wait for the same work. Entries expire for reuse after an hour for anonymous requests and 15 minutes for authenticated ones. A cold server starts empty. This is cheap but different instances may repeat work.

Suppose only documentation and maintenance are measured, at 80 and 40. The weighted result is (80 × 20 + 40 × 15) / 35, which rounds to 63. Only 35% of weights were available. The same number with complete coverage would mean something different. The persona uses the first matching rule in analyze(). For example, five measured languages lead to Polyglot unless a higher-priority activity or collaboration rule matched.

## Deployment

Next.js builds static pages ahead of time. Dynamic routes run on demand. Vercel can run the server code as functions, so the app needs no permanent database. Browser storage keeps personal preferences on one device. A new deployment is required after environment changes.
