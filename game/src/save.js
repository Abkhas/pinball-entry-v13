// MOTHERLODE — the high-score table: five rows, kept in local storage
// under the game's own key, seeded with four house miners so a first
// run always has something to chase. The staged proof screen uses the
// same five rows, so the table on screen and the table in storage agree.
import { PROOF } from './config.js';

const KEY = 'motherlode-highscores-v1';

export function loadHighScores() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const rows = JSON.parse(raw);
      if (Array.isArray(rows) && rows.length === 5) return rows;
    }
  } catch { /* storage unavailable: fall through to the seed */ }
  return PROOF.highScores.map((r) => ({ ...r }));
}

export function recordScore(score) {
  const rows = loadHighScores();
  const entry = { name: 'YOU', score };
  rows.push(entry);
  rows.sort((a, b) => b.score - a.score);
  const top = rows.slice(0, 5);
  try { localStorage.setItem(KEY, JSON.stringify(top)); } catch { /* ignore */ }
  return { rank: top.indexOf(entry) + 1, rows: top };
}
