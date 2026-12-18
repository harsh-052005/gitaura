import { z } from "zod";
export const username = z
  .string()
  .trim()
  .regex(/^[a-z0-9](?:-?[a-z0-9]){0,38}$/i);
export type Day = { date: string; contributionCount: number };
export type Repo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  topics: string[];
  license: { spdx_id: string } | null;
  open_issues_count: number;
  stargazers_count: number;
  forks_count: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  archived: boolean;
  fork: boolean;
  default_branch: string;
  bytes?: Record<string, number>;
  checks?: Record<string, boolean>;
};
export type Profile = {
  login: string;
  name: string;
  bio: string;
  avatar_url: string;
  html_url: string;
  blog: string;
  location: string;
  company: string;
  followers: number;
  following: number;
  created_at: string;
  public_repos: number;
  type: string;
};
export type Report = {
  p: Profile;
  r: Repo[];
  days: Day[];
  events: string[];
  collab?: number;
  warnings: string[];
  time: string;
};
export function streak(days: Day[]) {
  let current = 0,
    longest = 0;
  for (const d of days) {
    current = d.contributionCount ? current + 1 : 0;
    longest = Math.max(current, longest);
  }
  return { current, longest };
}
export function languages(r: Repo[]) {
  const bytes = new Map<string, number>();
  let total = 0;
  for (const repo of r)
    for (const [l, n] of Object.entries(repo.bytes || {})) {
      total += n;
      bytes.set(l, (bytes.get(l) || 0) + n);
    }
  return [...bytes]
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => ({
      name,
      n,
      pct: (100 * n) / total,
      count: r.filter((x) => x.bytes?.[name]).length,
    }));
}
const mean = (a: boolean[]) =>
  a.length ? (100 * a.filter(Boolean).length) / a.length : null;
export const health = (c: Record<string, boolean>) => mean(Object.values(c));
export function weighted(a: (number | null)[]) {
  const weights = [25, 20, 15, 15, 10, 15];
  const coverage = a.reduce<number>(
    (s, v, i) => s + (v === null ? 0 : weights[i]),
    0,
  );
  return {
    coverage,
    score: coverage
      ? Math.round(
          a.reduce<number>((s, v, i) => s + (v ?? 0) * weights[i], 0) /
            coverage,
        )
      : null,
  };
}
export const labels = [
  "Consistency",
  "Documentation",
  "Collaboration",
  "Maintenance",
  "Diversity",
  "Organization",
];
export function analyze({ r, days, collab }: Report) {
  const own = r.filter((x) => !x.fork),
    langs = languages(own),
    checked = own.flatMap((x) => (x.checks ? [x.checks] : []));
  const active = days.filter((x) => x.contributionCount).length,
    total = days.reduce((s, x) => s + x.contributionCount, 0);
  const values = [
    days.length ? Math.min(100, (350 * active) / days.length) : null,
    mean(checked.flatMap((x) => [x.README, x.Substantial])),
    collab === undefined ? null : Math.min(100, collab * 5),
    mean(checked.flatMap((x) => ("Recent" in x ? [x.Recent] : []))),
    langs.length ? Math.min(100, langs.length * 20) : null,
    mean(checked.flatMap((x) => [x.Description, x.Topics, x.License])),
  ];
  const persona =
    active >= 100
      ? "Consistent Coder"
      : (collab ?? 0) >= 20
        ? "Open Source Contributor"
        : langs.length >= 5
          ? "Polyglot"
          : own.length >= 5
            ? "Builder"
            : own.length
              ? "Emerging Developer"
              : null;
  return { ...weighted(values), active, total, values, persona, langs };
}
export function tips(d: Report) {
  const out: string[][] = [];
  for (const x of d.r.filter((x) => !x.fork && !x.archived && x.checks)) {
    if (!x.checks?.Substantial)
      out.push([
        "Quick wins",
        "High · 30 min",
        x.name +
          " lacks a large README. Add setup steps and a portfolio screenshot.",
        "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
      ]);
    if (!x.topics.length)
      out.push([
        "Quick wins",
        "Medium · 5 min",
        x.name + " has no topics. Add stack and use-case tags for discovery.",
        "https://docs.github.com/en/repositories",
      ]);
    if (!x.checks?.Tests)
      out.push([
        "Project improvements",
        "High · 2 hours",
        x.name +
          " has no detected test path. Document existing tests or add a smoke test.",
        "https://docs.github.com/en/actions",
      ]);
  }
  const l = analyze(d).langs[0]?.name;
  if (l)
    out.push([
      "Technologies to explore",
      "Optional · 2 hours",
      "Try a GitHub Actions build for your leading language, " + l + ".",
      "https://docs.github.com/en/actions",
    ]);
  if (d.p.type === "User" && d.r.length)
    out.push([
      "Open-source opportunities",
      "Optional · 1 hour",
      "Look for a documentation issue in a " +
        (l || d.r[0].language || "public") +
        " project you use.",
      "https://github.com/topics/good-first-issue",
    ]);
  return out;
}
export const failure = (status: number) =>
  status === 404
    ? "Profile not found."
    : status === 403 || status === 429
      ? "GitHub access limited. Try again after the rate limit resets."
      : "GitHub unavailable. Please retry.";

export function resetTime(
  status: number,
  headers: Record<string, string> = {},
  now = Date.now(),
) {
  if (
    status !== 429 &&
    (status !== 403 ||
      (headers["x-ratelimit-remaining"] !== "0" && !headers["retry-after"]))
  )
    return 0;
  const reset =
    headers["x-ratelimit-remaining"] === "0"
      ? Number(headers["x-ratelimit-reset"]) * 1000
      : 0;
  const retry = Number(headers["retry-after"]) * 1000;
  return (
    Math.max(reset > now ? reset + 1000 : 0, retry > 0 ? now + retry : 0) ||
    now + 60000
  );
}
