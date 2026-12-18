import { useState } from "react";
import { health, type Repo } from "@/lib/model";
export default function Repos({ r }: { r: Repo[] }) {
  const [q, search] = useState(""),
    [lang, filter] = useState(""),
    [sort, order] = useState("Stars"),
    [page, go] = useState(0),
    [grid, toggle] = useState(false),
    [fork, include] = useState(true);
  const value = (x: Repo) =>
    sort === "Stars"
      ? x.stargazers_count
      : sort === "Forks"
        ? x.forks_count
        : Date.parse(x.updated_at);
  const list = r
    .filter(
      (x) =>
        (fork || !x.fork) &&
        (!lang || x.language === lang) &&
        x.name.toLowerCase().includes(q.toLowerCase()),
    )
    .sort((a, b) => value(b) - value(a));
  return (
    <div>
      <h2>Repositories</h2>
      <div className="row" onChange={() => go(0)}>
        <input
          placeholder="Search repositories"
          aria-label="Search repositories"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select aria-label="Language" onChange={(e) => filter(e.target.value)}>
          <option value="">All languages</option>
          {[...new Set(r.map((x) => x.language))].map(
            (x) => x && <option key={x}>{x}</option>,
          )}
        </select>
        <select aria-label="Sort" onChange={(e) => order(e.target.value)}>
          {["Stars", "Forks", "Updated"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <label>
          <input
            checked={fork}
            type="checkbox"
            onChange={() => include(!fork)}
          />{" "}
          Include forks
        </label>
        <button onClick={() => toggle(!grid)}>{grid ? "List" : "Grid"}</button>
      </div>
      <p>
        Health checks cover up to three recently pushed originals. Each
        available check has equal weight. Issue totals include pull requests.
      </p>
      <div className={grid ? "pair" : "stack"}>
        {list.slice(page * 6, page * 6 + 6).map((x, i) => (
          <article key={x.name}>
            {!page && !i && <small>Featured · {sort}</small>}
            <h3>
              <a href={x.html_url}>{x.name} ↗</a>
            </h3>
            {x.fork && "Fork "}
            {x.archived && "Archived "}
            {x.description}
            <p>
              {x.language} · {x.stargazers_count} stars · {x.forks_count} forks
              · {x.open_issues_count} open · {x.updated_at.slice(0, 10)} ·{" "}
              {x.license?.spdx_id || "No recognized license"}
            </p>
            {x.topics.join(" · ")}
            {x.checks && (
              <details>
                <summary>Health {Math.round(health(x.checks)!)} / 100</summary>
                {Object.entries(x.checks).map(([key, v]) => (
                  <p key={key}>
                    {key} · {v ? "Detected" : "Not detected"}
                  </p>
                ))}
              </details>
            )}
          </article>
        ))}
      </div>
      <div className="row">
        {page > 0 && <button onClick={() => go(page - 1)}>Previous</button>}
        {list.length ? "Page " + (page + 1) : "No matching repositories"}
        {(page + 1) * 6 < list.length && (
          <button onClick={() => go(page + 1)}>Next</button>
        )}
      </div>
    </div>
  );
}
