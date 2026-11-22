import { education, experience, profile, projects, skills } from "@/data/content";

/**
 * Attract-mode scenes — the loop a real cabinet plays when nobody's at the
 * controls. All text comes from content.ts; nothing here is invented.
 */

const [first, ...rest] = profile.name.toUpperCase().split(" ");
const last = rest.join(" ");

export function TitleScene({ credits }: { credits: number }) {
  return (
    <div className="scene scene-title">
      <div className="hud">
        <span className="hud-1up">1UP</span>
        <span>HI-SCORE</span>
        <span className="hud-2up">2UP</span>
      </div>
      <div className="logo" aria-label={profile.name}>
        <span className="logo-line">{first}</span>
        <span className="logo-line logo-line-2">{last}</span>
      </div>
      <p className="subtitle">{profile.title.toUpperCase()}</p>
      <p className="blink insert">INSERT COIN</p>
      <p className="hint">PRESS ENTER OR TAP THE SCREEN</p>
      <div className="footer-row">
        <span>CREDIT {credits}</span>
        <span>© 2026 {initials()}</span>
      </div>
    </div>
  );
}

export function LibraryScene() {
  return (
    <div className="scene scene-library">
      <h2 className="scene-heading">GAME LIBRARY</h2>
      <ol className="library">
        {projects.map((p, i) => (
          <li key={p.id} style={{ "--accent": p.accent, "--i": i } as React.CSSProperties}>
            <span className="slot">{String(i + 1).padStart(2, "0")}</span>
            <span className="lib-name">{p.comingSoon ? p.name.split("—")[0].trim() : p.name}</span>
            <span className="lib-meta">{p.comingSoon ? "COMING SOON" : p.year}</span>
            <span className="lib-tag">{p.comingSoon ? "???" : p.tagline}</span>
          </li>
        ))}
      </ol>
      <p className="blink insert small">INSERT COIN TO PLAY</p>
    </div>
  );
}

const rankNames = ["1ST", "2ND", "3RD", "4TH", "5TH", "6TH", "7TH", "8TH"];

export function HallOfFameScene() {
  const rows = [
    ...education.map((e) => ({ title: e.program.split("·")[0].replace("Bachelor of Science in", "BSc").trim(), org: e.school, period: e.period })),
    ...experience.map((e) => ({ title: e.role, org: e.org, period: e.period ?? "" })),
  ];
  return (
    <div className="scene scene-fame">
      <h2 className="scene-heading">HALL OF FAME</h2>
      <table className="fame">
        <thead>
          <tr>
            <th>RANK</th>
            <th>STAGE</th>
            <th>YEAR</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.title + r.org} style={{ "--i": i } as React.CSSProperties}>
              <td className="rank">{rankNames[i]}</td>
              <td>
                <span className="fame-title">{r.title.toUpperCase()}</span>
                <span className="fame-org">{r.org.toUpperCase()}</span>
              </td>
              <td className="fame-year">{r.period ? r.period.replace(/\s*—\s*/, "-").toUpperCase() : "----"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PowerUpsScene() {
  return (
    <div className="scene scene-power">
      <h2 className="scene-heading">POWER-UPS</h2>
      <ul className="powerups">
        {skills.map((s, i) => (
          <li key={s} style={{ "--i": i } as React.CSSProperties}>
            {s.toUpperCase()}
          </li>
        ))}
      </ul>
      <p className="blink insert small">{profile.seeking.toUpperCase()}</p>
    </div>
  );
}

/** Stub for milestone 2 — the cartridge select screen after START. */
export function SelectScene({ cursor, picked }: { cursor: number; picked: number | null }) {
  return (
    <div className="scene scene-select">
      <h2 className="scene-heading">SELECT GAME</h2>
      <ul className="select-list" role="listbox" aria-label="Projects">
        {projects.map((p, i) => (
          <li
            key={p.id}
            role="option"
            aria-selected={i === cursor}
            className={i === cursor ? "on" : ""}
            style={{ "--accent": p.accent } as React.CSSProperties}
          >
            <span className="cursor">{i === cursor ? "▶" : ""}</span>
            {p.comingSoon ? p.name.split("—")[0].trim() : p.name.toUpperCase()}
          </li>
        ))}
      </ul>
      <p className="hint">
        {picked !== null ? "CARTRIDGES ARRIVE IN THE NEXT BUILD" : "↑↓ CHOOSE · ENTER PLAY · ESC EXIT"}
      </p>
      <div className="footer-row">
        <span>CREDIT 1</span>
        <span>PLAYER 1</span>
      </div>
    </div>
  );
}

function initials() {
  return profile.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}
