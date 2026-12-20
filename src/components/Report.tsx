"use client";
import { basePath, comparePath } from "../lib/paths";
import { useEffect, useState, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";
import { analyze, labels, streak, tips, type Report } from "@/lib/model";
import { Activity, Languages, RadarView } from "./Charts";
import Art from "./Art";
import Repos from "./Repos";
import Exports from "./Exports";
import Method from "./Method";
function Counter({ n }: { n: number | null }) {
  const ref = useRef<HTMLElement>(null),
    reduce = useReducedMotion();
  useEffect(() => {
    if (n === null || reduce) return;
    const ctl = animate(0, n, {
      duration: 0.7,
      onUpdate: (v) => {
        if (ref.current)
          ref.current.textContent = Math.round(v).toLocaleString();
      },
    });
    return () => ctl.stop();
  }, [n, reduce]);
  return <strong ref={ref}>{n ?? "—"}</strong>;
}
export function useReport(user: string) {
  const [d, set] = useState<Report>(),
    [msg, status] = useState("Connecting to GitHub"),
    [error, fail] = useState(""),
    [retryAt, schedule] = useState(0),
    [attempt, retry] = useState(0);
  useEffect(() => {
    if (!retryAt) return;
    const id = setTimeout(
      () => {
        schedule(0);
        fail("");
        retry((n) => n + 1);
      },
      Math.max(1000, retryAt - Date.now() + 500),
    );
    return () => clearTimeout(id);
  }, [retryAt]);
  useEffect(() => {
    if (!user) return;
    const abort = new AbortController();
    function remember(data: Report) {
      set(data);
      try {
        localStorage.recent = JSON.stringify(
          [
            ...new Set([user, ...JSON.parse(localStorage.recent || "[]")]),
          ].slice(0, 10),
        );
      } catch {}
    }
    async function run() {
      if (basePath) {
        const { publicReport } = await import("@/lib/public-report");
        const x = await publicReport(user, (message) => {
          if (!abort.signal.aborted) status(message);
        });
        if (abort.signal.aborted) return;
        if (x.retryAt) schedule(x.retryAt);
        if (x.error) fail(x.error);
        if (x.data) remember(x.data);
        return;
      }
      const res = await fetch("/api/" + encodeURIComponent(user), {
        signal: abort.signal,
      });
      if (!res.ok) return fail("Invalid GitHub username.");
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let pending = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (pending + value).split("\n");
        pending = lines.pop()!;
        for (const line of lines) {
          const x = JSON.parse(line);
          if (x.stage) status(x.stage);
          if (x.retryAt) schedule(x.retryAt);
          if (x.error) fail(x.error);
          if (x.data) {
            remember(x.data);
          }
        }
      }
    }
    run().catch(() => {
      if (!abort.signal.aborted)
        fail("Connection interrupted. Retry the search.");
    });
    return () => abort.abort();
  }, [user, attempt]);
  return { d, msg, error, retryAt };
}
function Roadmap({ d }: { d: Report }) {
  const items = tips(d);
  return (
    <article>
      <h3>Growth roadmap</h3>
      {!items.length && "Insufficient public evidence for suggestions."}
      {[...new Set(items.map((x) => x[0]))].map((group) => (
        <div key={group}>
          <h3>{group}</h3>
          {items
            .filter((x) => x[0] === group)
            .map(([, priority, text, url]) => {
              const key = d.p.login + text;
              return (
                <p key={key}>
                  <label>
                    <input
                      type="checkbox"
                      defaultChecked={localStorage[key] === "true"}
                      onChange={(e) =>
                        (localStorage[key] = String(e.target.checked))
                      }
                    />{" "}
                    {text}
                  </label>{" "}
                  · {priority} <a href={url}>Guide ↗</a>
                </p>
              );
            })}
        </div>
      ))}
    </article>
  );
}
export function Dashboard({
  state,
  compact = false,
}: {
  state: ReturnType<typeof useReport>;
  compact?: boolean;
}) {
  const { d, msg, error, retryAt } = state,
    modal = useRef<HTMLDialogElement>(null);
  const [saved, save] = useState<boolean>();
  const notice = retryAt ? (
    <p role="status">
      Automatic retry at {new Date(retryAt).toLocaleTimeString()}.
    </p>
  ) : null;
  if (error)
    return (
      <article role="alert">
        {error}{" "}
        {notice || (
          <button className="chip" onClick={() => location.reload()}>
            Retry
          </button>
        )}
      </article>
    );
  if (!d)
    return (
      <article role="status">
        <img
          className="animate-pulse"
          width="64"
          alt=""
          src={basePath + "/logo.svg"}
        />
        {msg}
        <div className="animate-pulse h-28 my-6 rounded-xl bg-gray-500/15" />
      </article>
    );
  const { p, r, days } = d,
    a = analyze(d),
    s = streak(days),
    favorites: string[] = JSON.parse(localStorage.favorites || "[]"),
    fav = saved ?? favorites.includes(p.login);
  const metrics: Record<string, number | null> = {
    "Public repos": p.public_repos,
    Stars:
      r.length || !p.public_repos
        ? r.reduce((s, x) => s + x.stargazers_count, 0)
        : null,
    Forks:
      r.length || !p.public_repos
        ? r.reduce((s, x) => s + x.forks_count, 0)
        : null,
    "Account days": Math.floor(
      (Date.parse(d.time) - Date.parse(p.created_at)) / 86400000,
    ),
    Contributions: days.length ? a.total : null,
    "Active days": days.length ? a.active : null,
    "Current streak": days.length ? s.current : null,
    "Longest streak": days.length ? s.longest : null,
  };
  const titles = [
      "Builder",
      "Consistent Coder",
      "Open Source Contributor",
      "Polyglot",
      "Emerging Developer",
    ],
    index = titles.indexOf(a.persona || "");
  return (
    <div className="stack">
      <article>
        <div className="row">
          <img alt="" className="rounded-full" width="82" src={p.avatar_url} />
          <div>
            <h2 className="my-1">{p.name || p.login}</h2>@{p.login} · {p.type}
          </div>
        </div>
        {p.bio}
        <p>
          {[
            p.location,
            p.company,
            p.blog,
            "Joined " + p.created_at.slice(0, 10),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {p.followers} followers · {p.following} following
        <div className="row">
          <a href={p.html_url}>View on GitHub ↗</a>
          <a href={comparePath + "?a=" + p.login}>Compare</a>
          <button
            onClick={() => {
              localStorage.favorites = JSON.stringify(
                fav
                  ? favorites.filter((x) => x !== p.login)
                  : [...favorites, p.login],
              );
              save(!fav);
            }}
          >
            {fav ? "Remove favorite" : "Favorite"}
          </button>
        </div>
        <Exports d={d} />
        <p>
          Analyzed {new Date(d.time).toLocaleString()} · totals for {r.length} /{" "}
          {p.public_repos} public repositories by recent push · contributions
          over the past year
        </p>
        {notice}
        {d.warnings.map((w) => (
          <p key={w}>{w}</p>
        ))}
      </article>
      <div className={compact ? "metrics" : "metrics wide"}>
        {Object.entries(metrics).map(([k, n]) => (
          <article key={k}>
            <Counter n={n} />
            {k}
          </article>
        ))}
      </div>
      <div className={compact ? "stack" : "pair"}>
        <article>
          <small>GitAura score</small>
          <div
            className="ring"
            style={{
              background:
                "conic-gradient(var(--lime) " +
                (a.score || 0) +
                "%,var(--card) 0)",
            }}
          >
            <Counter n={a.score} />
          </div>
          <p>
            {a.coverage}% weight available · public signals only, not ability
          </p>
          {labels.map((l, i) => (
            <div key={l}>
              {l} ·{" "}
              {a.values[i] === null ? "Unavailable" : Math.round(a.values[i]!)}
              {a.values[i] !== null && (
                <progress max={100} value={a.values[i]!} />
              )}
            </div>
          ))}
          <button onClick={() => modal.current?.showModal()}>
            How scoring works ↗
          </button>
          <dialog ref={modal}>
            <button onClick={() => modal.current?.close()}>Close</button>
            <Method />
          </dialog>
        </article>
        <article>
          <small>Developer persona</small>
          <Art index={Math.max(0, index)} />
          <h2>{a.persona ? "The " + a.persona : "Insufficient evidence"}</h2>
          {
            [
              "Several original repositories define your sample.",
              "Regular contribution days stand out.",
              "Public pull requests and reviews stand out.",
              "Your repositories span multiple languages.",
              "Your sample shows a small collection of originals.",
            ][index]
          }
          <p>
            {r.filter((x) => !x.fork).length} originals · {a.langs.length}{" "}
            measured languages{" "}
            {days.length > 0 && " · " + a.active + " active days"}
          </p>
          {labels
            .filter((_, i) => (a.values[i] || 0) >= 60)
            .slice(0, 3)
            .map((x) => (
              <em key={x}>{x} · </em>
            ))}
          <RadarView d={d} />
        </article>
      </div>
      <Activity d={d} />
      <Languages d={d} />
      <Roadmap d={d} />
      <Repos r={r} />
    </div>
  );
}
export default function Single({ user }: { user: string }) {
  const state = useReport(user);
  return <Dashboard state={state} />;
}
