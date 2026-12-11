# Founder Checkpoint

**Raw founder notes in, evidence-backed next actions out — and the agent stops at a human checkpoint.**

Early-stage founders lose hours every week turning messy notes into the small, repeatable work of running a company: meeting follow-ups, lead lists, market signals, competitor changes, first drafts. Founder Checkpoint does the mechanical part in the browser and leaves the judgment to the founder.

- **Live demo:** https://qkrrkdhzdl-arch.github.io/founder-checkpoint/
- **Screenshot:** `docs/demo-screenshot.png` (seven-line Korean note → three actions, three evidence lines each, 1 ms)
- **Runtime cost:** zero. Deterministic mode needs no key and no network. The optional free-tier model (Google AI Studio) only rephrases a sentence the rules already found.
- **Human checkpoint:** every proposed action must be approved, annotated or rejected. Nothing is sent anywhere — the output is a Markdown memo written by the founder.

## What it does, step by step

1. **Ingest** — paste meeting notes, call notes, customer feedback or competitor notes (Korean or English).
2. **Extract** — each line is tagged for request / decision / risk / commitment / money / date / person / question, and the tags carry an evidence line number.
3. **Cluster** — the five founder tasks (meeting summary, lead list, market scan, competitor tracking, first draft) are scored from those tags.
4. **Propose** — up to three actions, each with a "why" sentence and up to three quoted source lines.
5. **Checkpoint** — the founder approves, rejects or annotates each action. Money, dates and commitments are flagged as *founder-only decisions*, and the agent says so instead of choosing.
6. **Memo** — a Markdown memo with approved actions, rejected actions with reasons, and a timestamped decision log.

## Run it

No build step.

```bash
git clone https://github.com/qkrrkdhzdl-arch/founder-checkpoint
cd founder-checkpoint
python3 -m http.server 8000   # or open index.html directly
```

Press **예시 메모 넣기 → 에이전트 실행** to see the full run with Korean sample notes.

## Optional free-tier model

Open **선택: 무료 티어 모델로 문장 다듬기**, paste a Google AI Studio key (free tier) and press **문장 다듬기** on an action. The model sees only the one-sentence explanation, returns one rewritten sentence, and the UI shows the original above it — the founder clicks to adopt or ignores it. The key lives in `sessionStorage` for that tab only.

The model cannot add actions, read the notes, or write the memo. If the call fails, the product keeps working on the rule text.

## Files

| Path | What |
|---|---|
| `index.html` | screen and layout |
| `app.js` | agent core: split → tag → cluster → propose → memo |
| `ui.js` | DOM wiring, checkpoint buttons, decision log |
| `ARCHITECTURE.svg` | architecture diagram (submitted with the entry) |
| `workflow/founder-checkpoint.workflow.json` | no-code export of the same pipeline with prompts, for judges who prefer a workflow |
| `docs/AI_DISCLOSURE.md` | every model, provider, plan and call estimate |
| `docs/TIME_SAVED.md` | measured run time and the manual baseline |
| `docs/HUMAN_JUDGMENT.md` | what the agent decides and what the founder decides |
| `docs/RESPONSIBLE_AI.md` | data, privacy, limitations, failure cases |
| `VIDEO_SCRIPT.md` | 3-minute demo script |

## License

MIT.
