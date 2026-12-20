import {
  cpSync,
  mkdtempSync,
  writeFileSync,
  renameSync,
  existsSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
// Build a separate project so Pages never includes API handlers or local environment files.
const dir = mkdtempSync(".pages-build-");
for (const file of [
  "src",
  "public",
  "tsconfig.json",
  "postcss.config.mjs",
  "package.json",
]) {
  cpSync(file, dir + "/" + file, {
    recursive: true,
    filter: (path) =>
      !["src/app/api", "src/app/analyze/[username]"].includes(path),
  });
}
cpSync("scripts/pages-entry.tsx", dir + "/src/app/analyze/page.tsx");
writeFileSync(
  dir + "/next.config.mjs",
  'export default {output:"export",trailingSlash:true,basePath:process.env.NEXT_PUBLIC_BASE_PATH}',
);
execFileSync(
  process.execPath,
  ["node_modules/next/dist/bin/next", "build", dir, "--webpack"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_BASE_PATH: "/gitaura",
      NEXT_PUBLIC_APP_URL: "https://harsh-052005.github.io/gitaura/",
    },
  },
);
if (existsSync("pages-out")) renameSync("pages-out", dir + "/previous");
renameSync(dir + "/out", "pages-out");
