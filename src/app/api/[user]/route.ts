import { load } from "@/lib/github";
import { readFile } from "node:fs/promises";
import { Octokit } from "octokit";
import { username, failure, resetTime, type Report } from "@/lib/model";
const api = new Octokit({
  auth: process.env.GITHUB_TOKEN,
  retry: { enabled: false },
  throttle: { enabled: false },
});
const cache = new Map<
  string,
  { until: number; retryAt?: number; result: Promise<Report> }
>();
let blockedUntil = 0;
async function snapshot(key: string) {
  if (process.env.VERCEL) return;
  try {
    const d: Report = JSON.parse(
      await readFile(
        process.cwd() + "/.local-reports/" + key + ".json",
        "utf8",
      ),
    );
    if (
      d.p.login.toLowerCase() === key &&
      Date.now() - Date.parse(d.time) < 86400000
    )
      return d;
  } catch {}
}
let start = 0,
  hits = 0;
async function get<T>(path: string): Promise<T> {
  if (Date.now() < blockedUntil) throw { status: 429 };
  for (let i = 0; ; i++)
    try {
      return (
        await api.request("GET " + path, {
          request: { signal: AbortSignal.timeout(6000) },
        })
      ).data as T;
    } catch (e) {
      const err = e as {
        status: number;
        response?: { headers?: Record<string, string> };
      };
      blockedUntil = Math.max(
        blockedUntil,
        resetTime(err.status, err.response?.headers),
      );
      if (
        blockedUntil > Date.now() ||
        i ||
        Number((e as { status: number }).status) < 500
      )
        throw e;
      await new Promise((resolve) => setTimeout(resolve, 450));
    }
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
        const previous = cache.get(key);
        try {
          let entry = previous;
          if (!entry || entry.until < Date.now()) {
            if (++hits > 20) {
              send({
                error: "Too many new searches. Please wait a minute.",
                retryAt: start + 60000,
              });
              return;
            }
            if (cache.size >= 60) cache.delete(cache.keys().next().value!);
            entry = {
              until: Date.now() + 900000,
              result: load(
                key,
                (stage) => send({ stage }),
                get,
                process.env.GITHUB_TOKEN ? api : undefined,
              ),
            };
            cache.set(key, entry);
          }
          send({ data: await entry.result, retryAt: entry.retryAt });
        } catch (e) {
          const status = (e as { status: number }).status;
          if (blockedUntil > Date.now() && (status === 403 || status === 429)) {
            const prior =
              previous && (await previous.result.catch(() => undefined));
            const saved =
              prior && Date.now() - Date.parse(prior.time) < 86400000
                ? prior
                : await snapshot(key);
            if (saved) {
              const data = {
                ...saved,
                warnings: [
                  "GitHub request limit reached. Showing a saved public report.",
                  ...saved.warnings,
                ],
              };
              cache.set(key, {
                until: blockedUntil,
                retryAt: blockedUntil,
                result: Promise.resolve(data),
              });
              send({ data, retryAt: blockedUntil });
              return;
            }
            send({
              error: "GitHub request limit reached.",
              retryAt: blockedUntil,
            });
          } else
            send({
              error:
                status === 403
                  ? "GitHub denied access to this profile."
                  : failure(status),
            });
          cache.delete(key);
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
