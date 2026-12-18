// @vitest-environment jsdom
import { vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
import { test, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Search } from "../src/components/Common";
import {
  username,
  streak,
  languages,
  weighted,
  health,
  analyze,
  tips,
  failure,
  resetTime,
  type Report,
  type Repo,
} from "../src/lib/model";
const r = {
  name: "demo",
  bytes: { JavaScript: 300, CSS: 100 },
  checks: { README: true },
  topics: [],
} as unknown as Repo;
const empty = { r: [], days: [], p: { type: "User" } } as unknown as Report;
const d = { ...empty, r: [r] };
test("username boundaries", () => {
  for (const x of ["-abc", "a--b", "../x", "a".repeat(40), ""])
    expect(username.safeParse(x).success).toBe(false);
  expect(username.parse(" octo-cat ")).toBe("octo-cat");
});
test("streak breaks", () =>
  expect(
    streak(
      [1, 2, 0, 4].map((contributionCount) => ({
        contributionCount,
        date: "",
      })),
    ),
  ).toEqual({ longest: 2, current: 1 }));
test("byte percentages", () => expect(languages([r])[0].pct).toBe(75));
test("reweight", () =>
  expect(weighted([100, null, 0])).toEqual({ score: 63, coverage: 40 }));
test("health", () => expect(health({ a: true, b: false })).toBe(50));
test("empty", () => expect(analyze(empty).score).toBeNull());
test("missing activity", () => expect(analyze(d).values[0]).toBeNull());
test("persona", () => expect(analyze(d).persona).toBe("Emerging Developer"));
test("recommendations", () =>
  expect(tips(d).flat().join()).toContain("no topics"));
test("limits", () => expect(failure(429)).toContain("limited"));
test("search validation", () => {
  render(<Search />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "bad!" } });
  fireEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("alert")).toBeTruthy();
});
test("rate limits honor reset time and retry-after", () => {
  expect(
    resetTime(
      403,
      { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "500" },
      1000,
    ),
  ).toBe(501000);
  expect(resetTime(429, { "retry-after": "90" }, 1000)).toBe(91000);
  expect(resetTime(403, {}, 1000)).toBe(0);
  expect(resetTime(429, {}, 1000)).toBe(61000);
});
