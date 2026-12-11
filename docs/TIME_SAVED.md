# Time-Saved Report

The task before and after the agent. Numbers that are measured say **measured**; anything else is labelled **estimate**, as the challenge allows.

## The task

**Before:** a founder finishing a working session has 15–40 lines of raw notes (investor call, customer calls, competitor reading). Turning them into next actions means re-reading the notes, deciding which 2–4 items actually matter, writing them down, and pasting the evidence for each — a scatter of minutes between the meeting and the next meeting, or nothing at all, which is the usual outcome.

**After:** paste the notes, press **에이전트 실행**, review three cards, approve/reject, download the memo.

## Measured

| What | Value | How it was measured |
|---|---|---|
| Agent run, 15-line Korean note → 3 actions with 9 evidence lines | **0.3 ms** (core), **2 ms** including UI render in the first run | `performance.now()` around `FounderCheckpoint.run()` in the live page (`qkrrkdhzdl-arch.github.io/founder-checkpoint`), 2026-12-12 02:2x KST, Chrome on the build machine |
| Lines parsed in that run | 15 units, tags: ask 2 · commitment 1 · date 4 · decision 1 · money 4 · person 4 · question 1 | same run, `res.counts` |
| Actions proposed / evidence quoted | 3 / 3 each | same run |
| Optional model call (only if the founder presses 문장 다듬기) | 1 request, ≤120 tokens out | by design; not called in the measured run |

The compute time is not the interesting number — it is ~0. The interesting number is the human time around it.

## Estimated (clearly labelled)

| Step | Before | After |
|---|---|---|
| Re-reading + picking the next actions from 15 lines | 4–6 min | 0 (proposed) |
| Writing the follow-up note with evidence | 4–6 min | 1–2 min (approve/edit) |
| Forgetting an item or re-reading the note the next day | 0–10 min | ~0 (evidence + decision log) |
| **Total per session** | **8–12 min** | **2–3 min** |

**Weekly saving: 20–30 minutes** for a founder who does this 3 times a week, and the more useful part is that the decision and its evidence survive as a file instead of in memory.

## What the agent does not save

- It does not save the founder from **deciding**. Money, dates and commitments stay a founder-only decision, by design; the agent only makes the decision cheaper to record.
- It does not save time on badly written notes. If the notes contain no request, decision or commitment, the page says so and proposes nothing — the founder still has to write the thing down.

## How to reproduce

1. Open the demo, press **예시 메모 넣기**, **에이전트 실행** — the metrics row shows 원본 줄 / 요청 / 결정 / 위험 / 금액 / 에이전트 처리.
2. Paste a longer note of your own and compare the proposed actions with what you would have written. The honest comparison is whether you would have written the same 2–3 items; if the agent proposes something you would not have written, reject it — that path is part of the demo.
