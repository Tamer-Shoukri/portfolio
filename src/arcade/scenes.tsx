import { education, experience, profile, projects, skills } from "@/data/content";
import { asset, shortName } from "./cartridge";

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
            <span className="lib-name">{shortName(p)}</span>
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
              <td className="fame-year">{r.period ? r.period.replace(/\s*—\s*/, "-").replace("Expected ", "EXP ").toUpperCase() : "----"}</td>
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

function initials() {
  return profile.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/** "Player 2 — join in": contact links + resume. Shown in the attract loop and from the select menu. */
export function ContactScene({ attract = false }: { attract?: boolean }) {
  // Show the actual address/handle, e.g. "linkedin.com/in/…", not just the label.
  const value = (label: string, url: string) =>
    (label === "Email" && profile.email ? profile.email : url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")).toUpperCase();
  return (
    <div className="scene scene-contact">
      <h2 className="scene-heading">PLAYER 2 · JOIN IN</h2>
      <p className="contact-sub">{profile.seeking.toUpperCase()}</p>
      <ul className="contact-list">
        {profile.socials.map((s, i) => (
          <li key={s.label} style={{ "--i": i } as React.CSSProperties}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn contact-btn"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="contact-kind">{s.label.toUpperCase()}</span>
              <span className="contact-val">{value(s.label, s.url)}</span>
            </a>
          </li>
        ))}
        {profile.resumePdf && (
          <li style={{ "--i": profile.socials.length } as React.CSSProperties}>
            <a
              href={asset(profile.resumePdf)}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn primary contact-btn"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="contact-kind">RÉSUMÉ</span>
              <span className="contact-val">DOWNLOAD PDF ↓</span>
            </a>
          </li>
        )}
      </ul>
      <p className={attract ? "blink insert small" : "hint"}>{attract ? "INSERT COIN" : "ESC BACK"}</p>
    </div>
  );
}
