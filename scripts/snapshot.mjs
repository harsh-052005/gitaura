// Run manually on a trusted workstation. The server never runs gh.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, writeFile } from "node:fs/promises";
import { username } from "../src/lib/model.ts";
import { load } from "../src/lib/github.ts";
const user = username.parse(process.argv[2]).toLowerCase();
const report = await load(user, console.log, async (path) => {
  const { stdout } = await promisify(execFile)(
    "gh",
    ["api", "--hostname", "github.com", "--method", "GET", path],
    { maxBuffer: 16000000, timeout: 15000 },
  );
  return JSON.parse(stdout);
});
await mkdir(".local-reports", { recursive: true });
await writeFile(".local-reports/" + user + ".json", JSON.stringify(report), {
  mode: 0o600,
});
console.log(
  report.p.login,
  report.r.length,
  "public repositories",
  report.warnings,
);
