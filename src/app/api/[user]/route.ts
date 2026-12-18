import { Octokit } from "octokit";
import {
  username,
  failure,
  type Day,
  type Repo,
  type Report,
  type Profile,
} from "@/lib/model";
const api = new Octokit({
  auth: process.env.GITHUB_TOKEN,
  retry: { enabled: false },
  throttle: { enabled: false },
});
const cache = new Map<string, { until: number; result: Promise<Report> }>();
let start = 0,
  hits = 0;
async function get<T>(path: string): Promise<T> {
  for (let i = 0; ; i++)
    try {
      return (
        await api.request("GET " + path, {
          request: { signal: AbortSignal.timeout(6000) },
        })
      ).data as T;
    } catch (e) {
      if (i || Number((e as { status: number }).status) < 500) throw e;
      await new Promise((resolve) => setTimeout(resolve, 450));
    }
}
async function load(user: string, stage: (s: string) => void) {
  stage("Fetching GitHub profile");
  const base = "/users/" + user;
  const raw = await get<Profile>(base);
  const {
    login,
    name,
    bio,
    avatar_url,
    html_url,
    blog,
    location,
    company,
    followers,
    following,
    created_at,
    public_repos,
    type,
  } = raw;
  const d: Report = {
    p: {
      login,
      name,
      bio,
      avatar_url,
      html_url,
      blog,
      location,
      company,
      followers,
      following,
      created_at,
      public_repos,
      type,
    },
    r: [],
    days: [],
    events: [],
    warnings: [],
    time: new Date().toISOString(),
  };
  const warn = (s: string) => {
    if (!d.warnings.includes(s)) d.warnings.push(s);
  };
  stage("Discovering repositories");
  try {
    for (let page = 1; page <= 3; page++) {
      const rows = await get<
        (Repo & { private: boolean; visibility: string })[]
      >(base + "/repos?type=owner&sort=pushed&per_page=100&page=" + page);
      d.r.push(
        ...rows
          .filter((x) => !x.private && x.visibility === "public")
          .map(
            ({
              name,
              html_url,
              description,
              language,
              topics,
              license,
              open_issues_count,
              stargazers_count,
              forks_count,
              created_at,
              updated_at,
              pushed_at,
              archived,
              fork,
              default_branch,
            }) => ({
              name,
              html_url,
              description,
              language,
              topics,
              license,
              open_issues_count,
              stargazers_count,
              forks_count,
              created_at,
              updated_at,
              pushed_at,
              archived,
              fork,
              default_branch,
            }),
          ),
      );
      if (rows.length < 100) break;
    }
  } catch {
    warn("Repository list incomplete or rate limited.");
  }
  stage("Mapping contributions");
  try {
    d.events = (
      await get<{ type: string; repo: { name: string }; created_at: string }[]>(
        base + "/events/public?per_page=5",
      )
    ).map(
      (x) => x.created_at.slice(0, 10) + " · " + x.type + " · " + x.repo.name,
    );
  } catch {
    warn("Events unavailable.");
  }
  if (process.env.GITHUB_TOKEN && type === "User")
    try {
      const { user: u, viewer } = await api.graphql<{
        viewer: { login: string };
        user: {
          contributionsCollection: {
            restrictedContributionsCount: number;
            totalPullRequestContributions: number;
            totalPullRequestReviewContributions: number;
            contributionCalendar: { weeks: { contributionDays: Day[] }[] };
          };
        };
      }>(
        "query($login:String!){viewer{login} user(login:$login){contributionsCollection{restrictedContributionsCount totalPullRequestContributions totalPullRequestReviewContributions contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}",
        { login, request: { signal: AbortSignal.timeout(6500) } },
      );
      const c = u.contributionsCollection;
      if (viewer.login.toLowerCase() === user || c.restrictedContributionsCount)
        throw Error();
      d.days = c.contributionCalendar.weeks.flatMap((x) => x.contributionDays);
      d.collab =
        c.totalPullRequestContributions + c.totalPullRequestReviewContributions;
    } catch {
      warn("Calendar withheld due to restricted activity or unavailable data.");
    }
  else
    warn(
      type === "Organization"
        ? "Organizations have no individual calendar."
        : "Calendar and collaboration require a server token.",
    );
  const sample = [...d.r]
    .sort((a, b) => Number(a.fork) - Number(b.fork))
    .slice(0, 6);
  const path = (x: Repo) => "/repos/" + login + "/" + x.name;
  stage("Analyzing languages");
  for (let i = 0; i < sample.length; i += 3)
    await Promise.all(
      sample.slice(i, i + 3).map(async (x) => {
        try {
          x.bytes = await get(path(x) + "/languages");
        } catch {
          warn("Language sample incomplete or rate limited.");
        }
      }),
    );
  stage("Evaluating repository practices");
  await Promise.all(
    sample
      .filter((x) => !x.fork)
      .slice(0, 3)
      .map(async (x) => {
        try {
          const t = await get<{
            truncated: boolean;
            tree: { path: string; size?: number }[];
          }>(
            path(x) +
              "/git/trees/" +
              encodeURIComponent(x.default_branch) +
              "?recursive=1",
          );
          if (t.truncated) throw Error();
          const has = (re: RegExp) => t.tree.some((f) => re.test(f.path));
          const read = t.tree.find((f) =>
            /^((docs|\.github)\/)?readme(\.|$)/i.test(f.path),
          );
          x.checks = {
            README: !!read,
            Substantial: (read?.size || 0) >= 1000,
            License: !!x.license,
            Description: !!x.description,
            Topics: !!x.topics.length,
            Tests: has(/(^|[./_-])(tests?|spec|__tests__)([./_-]|$)/i),
            Actions: has(/^\.github\/workflows\/.+ya?ml$/),
            Guidelines: has(/(^|\/)contributing\./i),
            Templates: has(/(^|\/)issue_template[./]/i),
            ...(!x.archived
              ? {
                  Recent: Date.now() - Date.parse(x.pushed_at) < 180 * 86400000,
                }
              : {}),
          };
        } catch {
          warn("Some repository checks unavailable.");
        }
      }),
  );
  stage("Generating insights");
  return d;
}
export async function GET(
  req: Request,
  { params }: { params: Promise<{ user: string }> },
) {
  const key = (await params).user.toLowerCase();
  if (!username.safeParse(key).success || key !== key.trim())
    return new Response("Invalid username", { status: 400 });
  if (Date.now() - start > 60000) {
    start = Date.now();
    hits = 0;
  }
  return new Response(
    new ReadableStream({
      async start(c) {
        const send = (x: unknown) => {
          try {
            c.enqueue(new TextEncoder().encode(JSON.stringify(x) + "\n"));
          } catch {}
        };
        try {
          let entry = cache.get(key);
          if (!entry || entry.until < Date.now()) {
            if (++hits > 20) {
              send({ error: failure(429) });
              return;
            }
            if (cache.size >= 60) cache.delete(cache.keys().next().value!);
            entry = {
              until: Date.now() + 900000,
              result: load(key, (stage) => send({ stage })),
            };
            cache.set(key, entry);
          }
          send({ data: await entry.result });
        } catch (e) {
          cache.delete(key);
          send({ error: failure((e as { status: number }).status) });
        } finally {
          c.close();
        }
      },
    }),
    {
      headers: {
        "Content-Type": "application/x-ndjson",
        "Cache-Control": "no-store",
      },
    },
  );
}
