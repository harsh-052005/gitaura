# Working on GitAura

Use Node 24 and npm. From the project root run `npm ci` and `npm run dev`. Open http://localhost:3000. Copy .env.example to .env.local for optional settings. Restart after editing settings.

- Change colors and spacing in src/app/style.css. The light theme overrides the same variables. Tailwind utilities are explicitly listed in the inline source directive. Add new utility names there.
- Change weights in weighted() in src/lib/model.ts. Keep the same order as labels and a total of 100. Update Method.tsx and the reweighting test.
- For a new metric add a typed field, select public data in the API route, handle unavailable data in model.ts, then add a labeled component and test. Check both themes at 375px.
- Run `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`. Stop the development server before `npm start`. Run `npm run e2e` from a second terminal with Chrome installed. Set LIVE=1 for actual GitHub requests. Screenshot files are refreshed by this test.
- Use `git switch -c feature/short-name`, stage specific files, run `git diff --cached`, commit and push with `git push -u origin HEAD`. Open a pull request and inspect CI.
- Import the main branch in Vercel with the Next.js preset. After connecting Git, merging triggers production builds. For CLI deployments use `npx vercel --prod` from this folder after signing in. Check the production URL and /api/octocat after deployment.
