import { basePath } from "@/lib/paths";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Brand, Header, repo } from "@/components/Common";
import "./style.css";
export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ||
      "https://" +
        (process.env.VERCEL_PROJECT_PRODUCTION_URL || "localhost:3000"),
  ),
  title: "GitAura · Your code tells a story.",
  description:
    "Discover the patterns, strengths, and potential hidden inside your GitHub profile.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable + " " + GeistMono.variable}>
      <body>
        <Header />
        <main>{children}</main>
        <footer>
          <Brand />
          Designed and developed by Harsh Sinha.<a href={repo}>GitHub</a>
          <a href={basePath + "/methodology/"}>Methodology</a>
          <a href={basePath + "/privacy/"}>Privacy</a>
          <a href={repo + "/blob/main/LICENSE"}>MIT License</a>Powered by GitHub
          API
        </footer>
      </body>
    </html>
  );
}
