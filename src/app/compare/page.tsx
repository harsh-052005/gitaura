"use client";
import { comparePath } from "@/lib/paths";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Dashboard, useReport } from "@/components/Report";
import { analyze, username } from "@/lib/model";
function Compare() {
  const q = useSearchParams(),
    a = q.get("a") || "",
    b = q.get("b") || "",
    ok = username.safeParse(a).success && username.safeParse(b).success;
  const left = useReport(ok ? a : ""),
    right = useReport(ok ? b : "");
  const l = left.d ? analyze(left.d).langs.map((x) => x.name) : [],
    r = right.d ? analyze(right.d).langs.map((x) => x.name) : [];
  const [copied, set] = useState(false);
  return (
    <section>
      <small>Side by side</small>
      <h2>Compare developers</h2>
      <form className="row" action={comparePath}>
        {[a, b].map((x, i) => (
          <input
            name={i ? "b" : "a"}
            key={i}
            defaultValue={x}
            required
            placeholder={"GitHub username " + (i + 1)}
          />
        ))}
        <button className="primary">Compare</button>
      </form>
      {b && !ok && "Enter two valid usernames."}
      {ok && (
        <>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(location.href);
              set(true);
            }}
          >
            {copied ? "Copied" : "Copy comparison link"}
          </button>
          {left.d && right.d && (
            <article>
              {l.length && r.length ? (
                <>
                  <p>
                    Shared ·{" "}
                    {l.filter((x) => r.includes(x)).join(", ") ||
                      "None detected"}
                  </p>
                  {[l, r].map((list, i) => (
                    <p key={i}>
                      {i ? b : a} only in sample ·{" "}
                      {list
                        .filter((x) => !(i ? l : r).includes(x))
                        .join(", ") || "None"}
                    </p>
                  ))}
                </>
              ) : (
                "Insufficient language samples"
              )}
              <p>Compare coverage before interpreting scores.</p>
            </article>
          )}
          <div className="pair">
            <Dashboard compact state={left} />
            <div style={{ "--lime": "var(--purple)" } as React.CSSProperties}>
              <Dashboard compact state={right} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
export default function Page() {
  return (
    <Suspense>
      <Compare />
    </Suspense>
  );
}
