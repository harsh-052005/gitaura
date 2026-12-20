import { load } from "./github";
import { username, resetTime, failure, type Report } from "./model";

const pending = new Map<string, Promise<Report>>();
class GithubError extends Error {
  constructor(
    public status: number,
    public retryAt: number,
  ) {
    super(failure(status));
  }
}
async function get<T>(path: string): Promise<T> {
  const res = await fetch("https://api.github.com" + path, {
    credentials: "omit",
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok)
    throw new GithubError(
      res.status,
      resetTime(res.status, Object.fromEntries(res.headers)),
    );
  return res.json();
}
export async function publicReport(user: string, stage: (s: string) => void) {
  const parsed = username.safeParse(user);
  if (!parsed.success) return { error: "Invalid GitHub username." };
  const key = parsed.data.toLowerCase();
  const id = "gitaura:public:" + key;
  try {
    const saved = JSON.parse(
      sessionStorage.getItem(id) || "null",
    ) as Report | null;
    if (saved && Date.now() - Date.parse(saved.time) < 3600000)
      return { data: saved };
  } catch {}
  try {
    const report = pending.get(key) ?? load(key, stage, get);
    pending.set(key, report);
    const data = await report;
    try {
      sessionStorage.setItem(id, JSON.stringify(data));
    } catch {}
    return { data };
  } catch (e) {
    if (e instanceof GithubError)
      return { error: e.message, retryAt: e.retryAt };
    throw e;
  } finally {
    pending.delete(key);
  }
}
