import type { Project } from "@/data/content";
import { projects } from "@/data/content";

/** Prefix /public asset paths with the deploy base path (e.g. /portfolio on GitHub Pages). */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;

/** "D4C — Weather & Market Prediction" → "D4C" for tight arcade labels. */
export const shortName = (p: Project) => p.name.split("—")[0].trim();

/** A project's pages: the story, plus "how it works" when it has highlights. */
export const pageCount = (p: Project) => (p.highlights?.length ? 2 : 1);

/** Main link (Play) — what ENTER / START launches on a game screen. */
export const primaryLink = (p: Project) => p.links[0];

const accentStyle = (p: Project) => ({ "--accent": p.accent }) as React.CSSProperties;

export function SelectScene({ cursor, credits, onPick }: { cursor: number; credits: number; onPick: (i: number) => void }) {
  const onContact = cursor === projects.length;
  const p = projects[Math.min(cursor, projects.length - 1)];
  return (
    <div className="scene scene-select">
      <h2 className="scene-heading">SELECT GAME</h2>
      <div className="select-body">
        <ul className="select-list" role="listbox" aria-label="Projects">
          {projects.map((q, i) => (
            <li
              key={q.id}
              role="option"
              aria-selected={i === cursor}
              className={i === cursor ? "on" : ""}
              style={accentStyle(q)}
              onClick={() => onPick(i)}
            >
              <span className="cursor">{i === cursor ? "▶" : ""}</span>
              <span>{shortName(q).toUpperCase()}</span>
            </li>
          ))}
          <li
            role="option"
            aria-selected={onContact}
            className={`select-contact${onContact ? " on" : ""}`}
            style={{ "--accent": "#ff3ea5" } as React.CSSProperties}
            onClick={() => onPick(projects.length)}
          >
            <span className="cursor">{onContact ? "▶" : ""}</span>
            <span>PLAYER 2 · CONTACT</span>
          </li>
        </ul>
        {onContact ? (
          <div className="preview preview-contact" key="contact">
            <p className="blink">PLAYER 2</p>
            <p>PRESS START</p>
            <p className="preview-tag">LinkedIn · Email · GitHub · Résumé</p>
          </div>
        ) : (
          <div className="preview" style={accentStyle(p)} key={p.id}>
            <Shot p={p} />
            <p className="preview-tag">{p.comingSoon ? "CARTRIDGE LOCKED" : p.tagline}</p>
          </div>
        )}
      </div>
      <p className="hint">↑↓ CHOOSE · ENTER LOAD · ESC EXIT</p>
      <div className="footer-row">
        <span>CREDIT {credits}</span>
        <span>PLAYER 1</span>
      </div>
    </div>
  );
}

export function LoadingScene({ p }: { p: Project }) {
  return (
    <div className="scene scene-loading" style={accentStyle(p)}>
      <div className="cart-stage" aria-hidden>
        <div className="cart">
          <span className="cart-grip" />
          <span className="cart-label">{shortName(p).toUpperCase()}</span>
        </div>
        <div className="cart-slot" />
      </div>
      <p className="loading-label">LOADING</p>
      <div className="loading-bar" aria-hidden>
        <span />
      </div>
    </div>
  );
}

export function GameScene({ p, index, page, onTurn }: { p: Project; index: number; page: number; onTurn: () => void }) {
  const pages = pageCount(p);
  return (
    <div className="scene scene-game" style={accentStyle(p)}>
      <header className="game-top">
        <span className="game-slot">{String(index + 1).padStart(2, "0")}/{String(projects.length).padStart(2, "0")}</span>
        <h2 className="game-title">{shortName(p).toUpperCase()}</h2>
        <span className="game-year">{p.comingSoon ? "SOON" : p.year}</span>
      </header>

      {p.comingSoon ? (
        <LockedBody p={p} />
      ) : page === 0 ? (
        <div className="game-body" key="story">
          <div className="game-left">
            <Shot p={p} />
            <ul className="chips" aria-label="Tech">
              {p.tech.map((t) => (
                <li key={t}>{t.toUpperCase()}</li>
              ))}
            </ul>
          </div>
          <div className="game-right">
            <p className="game-tagline">{p.tagline}</p>
            <p className="game-desc">{p.description}</p>
            <p className="game-role">{p.role.toUpperCase()}</p>
          </div>
        </div>
      ) : (
        <div className="game-body game-body-how" key="how">
          <h3 className="how-heading">HOW IT WORKS</h3>
          <ol className="how">
            {p.highlights!.map((h, i) => (
              <li key={h} style={{ "--i": i } as React.CSSProperties}>
                <span className="how-n">{i + 1}</span>
                <span>{h}</span>
              </li>
            ))}
          </ol>
          {p.note && <p className="how-note">{p.note}</p>}
        </div>
      )}

      <footer className="game-foot">
        <div className="game-links">
          {p.links.map((l, i) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className={i === 0 ? "pixel-btn primary" : "pixel-btn"}
              onClick={(e) => e.stopPropagation()}
            >
              {i === 0 ? "▶ " : "</> "}
              {l.label.toUpperCase()}
            </a>
          ))}
        </div>
        <span className="game-hint">
          {pages > 1 && (
            <button type="button" className="pager" onClick={onTurn} aria-label="Next page">
              ◀ {page + 1}/{pages} ▶
            </button>
          )}
          <span className="keys">{p.links.length ? "ENTER PLAY · " : ""}ESC BACK</span>
        </span>
      </footer>
    </div>
  );
}

function LockedBody({ p }: { p: Project }) {
  return (
    <div className="game-body game-locked">
      <div className="lock" aria-hidden>
        <span className="lock-shackle" />
        <span className="lock-body" />
      </div>
      <p className="blink locked-title">CARTRIDGE LOCKED</p>
      <p className="game-desc">{p.description}</p>
      <ul className="chips">
        {p.tech.map((t) => (
          <li key={t}>{t.toUpperCase()}</li>
        ))}
      </ul>
    </div>
  );
}

/** Screenshot in a pixel frame; locked carts get TV static instead. */
function Shot({ p }: { p: Project }) {
  return (
    <div className="shot">
      {p.image ? <img src={asset(p.image)} alt={p.imageAlt ?? p.name} /> : <div className="static" aria-hidden />}
    </div>
  );
}
