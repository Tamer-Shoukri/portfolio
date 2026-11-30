import type { Metadata } from "next";
import { Starfield } from "@/ui/Starfield";
import { Portfolio } from "@/ui/Portfolio";
import { profile } from "@/data/content";

// The quick-scan version for recruiters: same content.ts, plain readable layout.
export const metadata: Metadata = {
  title: `${profile.name} — Resume view`,
  alternates: { canonical: "https://tamer-shoukri.github.io/portfolio/resume/" },
};

export default function Resume() {
  return (
    <>
      <Starfield />
      <Portfolio />
    </>
  );
}
