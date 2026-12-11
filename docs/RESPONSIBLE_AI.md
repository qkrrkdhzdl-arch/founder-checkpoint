# Responsible AI

## Data

- **What the page reads:** only the text the founder pastes into the notes box, in the browser.
- **Where it goes:** nowhere. There is no server, no analytics, no cookie, no database, no log endpoint. The page has no `fetch` except the optional free-tier model call, which carries one sentence and no notes.
- **Storage:** the optional API key is kept in `sessionStorage` for that tab only (cleared when the tab closes). Notes and decisions are never persisted — reloading the page erases everything, which is intentional for a demo on a shared laptop.
- **Personal information in the notes:** the tool has no name/phone extraction and no field that asks for identity. Judges should not paste real customer data into a public demo; the sample notes use fictional names.

## Privacy choices a founder keeps

- Nothing is uploaded, so there is no retention to ask about.
- The optional model is the only third party. It receives one explanation sentence; the AI Disclosure states this, and the UI repeats it next to the key field.

## Known limitations

1. **Rule coverage.** The tagger handles Korean and English meeting notes. Notes written as bullet fragments, tables, or quoted email threads may produce few actions.
2. **No long memory.** Each run is independent — the agent does not learn across sessions, which also means it cannot drift.
3. **Relative scores.** "신뢰도 72%" is tag weight presented as a percentage for readability; it is not a calibrated probability.
4. **Language.** Korean-first regexes; English works but with fewer patterns.
5. **No protected attributes.** The tool never asks for gender, age, nationality or health data, so it cannot score on them. If a founder writes such information into notes, it is treated as plain text and may appear quoted in evidence — the founder can reject the card.
6. **Bias path that remains.** Tagging favours explicit wording ("하기로", "보내기로"). Founders who write indirectly get fewer actions; the page states that instead of inventing actions to compensate.

## Failure cases and what the product does

| Failure | Behaviour |
|---|---|
| Empty or unrelated notes | No actions; message says the note lacks request/decision/commitment. |
| Model call fails / no key / quota out | Rule sentence stays; UI shows the error and keeps working. |
| No evidence line for an action | Card warns "이 항목은 승인하지 않는 편이 좋습니다". |
| Founder approves by accident | Nothing is sent; the memo is a local file the founder can edit or discard. There is no outbound action to undo. |
| Founder pastes sensitive data on a public laptop | Reload clears it; no persistence by design. |

## Security

- No credentials are published. The optional key is user-supplied and never committed (`sessionStorage` only, and the repo contains no key).
- No third-party script tags; `app.js`, `ui.js`, `style.css` are the only assets.
- The only network call goes to `generativelanguage.googleapis.com`, directly from the browser, with the user's own free-tier key.

## What would change before a real deployment

1. A server-side proxy so the key never lives in the browser, plus per-user rate limits.
2. An explicit "delete my session" button and a clear-data notice for shared devices.
3. A review step for evidence quoting when notes contain personal data (mask names/phones before display).
4. Evaluation with real founder notes (10–20 samples) to measure how often the proposed action is the one the founder would have written.

_Last reviewed 2026-12-12 (KST)._
