"use client";
import { basePath, comparePath, profileRoute } from "../lib/paths";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Sun, Moon, Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { username } from "../lib/model";
export const repo = "https://github.com/harsh-052005/gitaura";
export function Brand() {
  return (
    <Link className="brand" href="/">
      <img width="40" alt="" src={basePath + "/logo.svg"} />
      GitAura
    </Link>
  );
}
export function Git() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-label="GitHub"
    >
      <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.49-2.7-1.07-2.7-1.07-.36-.92-.89-1.16-.89-1.16-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.67.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.08-1.87 3.75-3.66 3.95.29.25.55.74.55 1.49v2.17c0 .21.15.46.55.38A8 8 0 0 0 8 0" />
    </svg>
  );
}
export function Search() {
  const router = useRouter();
  const [error, set] = useState("");
  return (
    <div>
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          const u = username.safeParse(
            new FormData(e.currentTarget).get("user"),
          );
          if (u.success) router.push(profileRoute(u.data));
          else set("Use 1–39 letters or numbers with single internal hyphens.");
        }}
      >
        <Git />
        <input
          name="user"
          aria-label="GitHub username"
          placeholder="Enter GitHub username"
          required
        />
        <button className="primary">
          Analyze <ArrowRight size={18} />
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function Header() {
  const [light, set] = useState(false),
    dialog = useRef<HTMLDialogElement>(null);
  const [lists, update] = useState<string[][]>([]);
  useEffect(() => {
    const init = () => {
      const l = localStorage.theme === "light";
      document.body.classList.toggle("light", l);
      set(l);
    };
    init();
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        open();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  function open() {
    update(
      ["recent", "favorites"].map((k) => JSON.parse(localStorage[k] || "[]")),
    );
    dialog.current?.showModal();
  }
  const links = (
    <>
      <Link href="/#features">Features</Link>
      <a href={comparePath}>Compare</a>
      <a href={basePath + "/methodology/"}>Methodology</a>
    </>
  );
  return (
    <header>
      <nav>
        <Brand />
        <div className="links">{links}</div>
        <div className="flex gap-4 items-center">
          <a aria-label="Repository" href={repo}>
            <Git />
          </a>
          <button
            aria-label="Toggle theme"
            onClick={() => {
              document.body.classList.toggle("light");
              localStorage.theme = light ? "dark" : "light";
              set(!light);
            }}
          >
            {light ? <Moon /> : <Sun size={21} />}
          </button>
          <button className="primary desktop" onClick={open}>
            Analyze Profile <ArrowRight size={17} />
          </button>
          <button className="mobile" aria-label="Menu" onClick={open}>
            <Menu />
          </button>
        </div>
      </nav>
      <dialog ref={dialog}>
        <button className="float-right" onClick={() => dialog.current?.close()}>
          Close
        </button>
        <h3>Analyze profile</h3>
        <Search />
        <div className="row" onClick={() => dialog.current?.close()}>
          {links}
        </div>
        {lists.map((list, i) => (
          <div key={i}>
            <h3>{i ? "Favorites" : "Recent"}</h3>
            {list.map((u) => (
              <a key={u} href={basePath + profileRoute(u)}>
                {" "}
                @{u}{" "}
              </a>
            ))}
          </div>
        ))}
        <button
          onClick={() => {
            localStorage.removeItem("recent");
            open();
          }}
        >
          Clear history
        </button>
      </dialog>
    </header>
  );
}
