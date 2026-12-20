"use client";
import { comparePath, profileRoute } from "@/lib/paths";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Activity,
  ChartPie,
  GitBranch,
  Orbit,
  Users,
  Route,
} from "lucide-react";
import { Search } from "@/components/Common";
import Globe from "@/components/Globe";
import Art from "@/components/Art";
export default function Home() {
  const reduce = useReducedMotion();
  return (
    <>
      <section className="hero">
        <div>
          <small>
            <span className="signal" /> Developer intelligence
          </small>
          <h1>
            Your code
            <br />
            tells a <em>story.</em>
          </h1>
          <p>
            Turn any GitHub profile into a visual breakdown of coding habits,
            technical strengths, and opportunities to grow.
          </p>
          <Search />
          <Link className="sample" href={profileRoute("octocat")}>
            Explore a sample profile <ArrowUpRight size={16} />
          </Link>
        </div>
        <Globe />
      </section>
      <section id="features">
        <small>01 / Features</small>
        <h2>A closer look at your code.</h2>
        <p>Illustrative previews</p>
        <div className="bento">
          {[
            "Contribution Intelligence",
            "Language DNA",
            "Repository Health",
            "Developer Persona",
            "Compare Developers",
            "Growth Roadmap",
          ].map((t, i) => {
            const Icon = [Activity, ChartPie, GitBranch, Orbit, Users, Route][
              i
            ];
            return (
              <motion.article
                key={t}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <h3>
                  <Icon />
                  {t}
                </h3>
                {
                  [
                    <div key="h" className="mini">
                      {Array.from({ length: 245 }, (_, j) => (
                        <b
                          key={j}
                          style={{
                            opacity: 0.09 + ((j * j * 19) % 97) / 110,
                            animationDelay: j * 4 + "ms",
                          }}
                        />
                      ))}
                    </div>,
                    <div key="d" className="donut" />,
                    <details key="s">
                      <summary>8 / 10 checks passed</summary>Missing topics and
                      guidelines
                    </details>,
                    <Art key="a" />,
                    <a key="c" href={comparePath}>
                      Compare two profiles ↗<progress value={7} max={10} />
                      <progress
                        style={{ accentColor: "#a78bfa" }}
                        value={9}
                        max={10}
                      />
                    </a>,
                    <div key="r">
                      <label>
                        <input type="checkbox" /> Document setup
                      </label>
                      <br />
                      <label>
                        <input type="checkbox" /> Add your first test
                      </label>
                    </div>,
                  ][i]
                }
              </motion.article>
            );
          })}
        </div>
      </section>
      <section>
        <h2>How it works</h2>
        <div className="grid3">
          {[
            "Enter your username.",
            "Analyze your public activity.",
            "Discover your developer profile.",
          ].map((t, i) => (
            <h3 key={t}>
              <em>0{i + 1}</em>
              {t}
            </h3>
          ))}
        </div>
      </section>
      <section>
        <h2>Ready to discover your GitAura?</h2>
        <Search />
      </section>
    </>
  );
}
