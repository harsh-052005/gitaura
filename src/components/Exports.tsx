import { basePath, profileRoute } from "../lib/paths";
import { useState } from "react";
import { analyze, type Report } from "@/lib/model";
export default function Exports({ d }: { d: Report }) {
  const [theme, set] = useState(0),
    [notice, say] = useState("");
  const a = analyze(d),
    u = d.p.login,
    url = location.origin + basePath + profileRoute(u);
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      say("Copied");
    } catch {
      say("Clipboard unavailable");
    }
  }
  async function download(pdf: boolean) {
    try {
      await document.fonts.ready;
      const canvas = document.createElement("canvas");
      canvas.width = 1800;
      canvas.height = 1050;
      const c = canvas.getContext("2d")!,
        accent = ["#a3e635", "#a78bfa", "#ffffff"][theme];
      c.scale(3, 3);
      c.fillStyle = "#0e1014";
      c.fillRect(0, 0, 600, 350);
      function draw(
        text: string,
        y: number,
        size = 18,
        color = "#fff",
        x = 36,
      ) {
        c.fillStyle = color;
        c.font =
          "600 " + size + "px " + getComputedStyle(document.body).fontFamily;
        c.fillText(text, x, y, 560 - x);
      }
      draw("GitAura    /    PUBLIC PROFILE", 48, 15, accent);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = d.p.avatar_url;
      try {
        await img.decode();
        c.drawImage(img, 36, 76, 64, 64);
      } catch {
        draw("@", 120, 40);
      }
      draw("@" + u, 101, 20, "white", 120);
      draw(a.persona || "Limited evidence", 136, 28, accent, 120);
      draw(
        "Score " +
          (a.score ?? "—") +
          " / 100   ·   " +
          a.coverage +
          "% weight available",
        185,
      );
      draw(
        a.langs
          .slice(0, 4)
          .map((x) => x.name)
          .join("   /   ") || "Language data unavailable",
        219,
        16,
      );
      draw(
        d.days.length
          ? a.total + " yearly contributions"
          : "Calendar unavailable",
        250,
        14,
        accent,
      );
      d.days.forEach((x, i) => {
        c.globalAlpha = x.contributionCount
          ? Math.min(1, 0.32 + x.contributionCount * 0.06)
          : 0.1;
        c.fillRect(36 + Math.floor(i / 7) * 10, 264 + (i % 7) * 10, 8, 8);
      });
      if (pdf) {
        const { jsPDF } = await import("jspdf");
        const doc = new jsPDF();
        doc.addImage(canvas, "PNG", 10, 10, 190, 111);
        const lines = [
          "Public repositories: " + d.p.public_repos,
          "Sample: " + d.r.length + " repositories",
          "Followers: " + d.p.followers,
          "Analyzed: " + d.time,
          "",
          "Original language sample",
          ...a.langs
            .slice(0, 6)
            .map((x) => x.name + " " + x.pct.toFixed(2) + "%"),
          "",
          "Public evidence only. See /methodology for limits.",
        ];
        doc.setFontSize(12);
        doc.text(lines, 15, 140);
        doc.save(u + ".pdf");
      } else {
        const link = document.createElement("a");
        link.download = u + ".png";
        link.href = canvas.toDataURL();
        link.click();
      }
      say("Download ready");
    } catch {
      say("Export failed. Please retry.");
    }
  }
  return (
    <div className="row text-sm">
      <select
        aria-label="Card theme"
        onChange={(e) => set(e.target.selectedIndex)}
      >
        <option>Midnight Lime</option>
        <option>Aurora Purple</option>
        <option>Monochrome</option>
      </select>
      <button className="primary" onClick={() => download(false)}>
        Persona PNG
      </button>
      <button onClick={() => download(true)}>Download PDF</button>
      <button onClick={() => copy(url)}>Copy link</button>
      <button
        onClick={() =>
          copy(
            "[![GitAura](https://img.shields.io/badge/GitAura-" +
              u.replaceAll("-", "--") +
              "-a3e635)](" +
              url +
              ")",
          )
        }
      >
        Copy badge
      </button>
      <a
        href={"https://twitter.com/intent/tweet?url=" + encodeURIComponent(url)}
      >
        Share ↗
      </a>
      <span role="status">{notice}</span>
    </div>
  );
}
