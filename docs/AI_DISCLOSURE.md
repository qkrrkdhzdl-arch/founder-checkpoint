# AI Disclosure Statement

Founder Checkpoint — AI Agents for Founders Challenge (HETIC 2026)

## 1. Models used at runtime

| Model / provider | Plan | Role in the agent | Calls per run | Cost |
|---|---|---|---|---|
| **None (deterministic rules)** — the default path | not a model, no provider | splits notes, tags lines, scores the five founder tasks, proposes actions, builds the memo | 0 | free |
| **Google AI Studio — `gemini-2.0-flash`** (optional, off by default) | free tier | rewrites **one** "why" sentence of an action the rules already produced; the original stays on screen and the human chooses | 0–3 (one per action, only if the founder presses **문장 다듬기**) | free tier only |

No paid credits, paid API plans or premium subscriptions are used at runtime, and no model is required for the product to work. If the key is absent, the call fails, or the quota is exhausted, the page keeps working on the rule text.

The optional model never sees the pasted notes, cannot create or delete actions, cannot write the memo, and cannot trigger any outbound action. Its only input is the single explanation sentence.

## 2. Tools used to build the project

- AI coding assistants were used for drafting parts of the HTML/CSS/JS, the documentation and the sample notes. Every line was reviewed and run by the author in the browser before publishing; the behaviour described here is what the published page actually does.
- No paid model was used to generate the architecture diagram or the workflow export's content; both are hand-written descriptions of the shipped code.

## 3. Token / call estimate

Per run of the deterministic path: **0 calls, 0 tokens**.

Per optional rewrite (one action): one request of roughly **120 input tokens** (instruction + one sentence) and **≤120 output tokens**, `temperature 0.2`, `maxOutputTokens 120`. A full three-action session with rewrites is therefore ≤ 3 requests, well within the Gemini free tier's per-minute allowance.

## 4. What is not AI

- Tagging and scoring are regular expressions and arithmetic, not a model. The same text always produces the same actions, which is what makes the demo reproducible for judges.
- The memo is assembled from the founder's own decisions: approve / reject / note, with a timestamped log.

## 5. Honest limits

- The rule set is tuned for Korean and English meeting-style notes. Poetry, tables pasted from a spreadsheet, or a note with no request/decision/commitment produces few or no actions — the page says so instead of inventing work.
- Scores are relative, not calibrated probabilities; the "confidence" label is a presentation of the tag weight.
- The optional model can only rephrase, so its quality affects wording, not substance. It can still produce an awkward sentence; the founder can always keep the original.

_Published 2026-12-12 (KST)._
