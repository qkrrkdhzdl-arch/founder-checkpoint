# Human Judgment by Design

The challenge asks what the agent does, what the human decides, and why. This is the shortest honest version.

## The agent does (mechanical work)

| Step | What the agent decides | Why it is safe to automate |
|---|---|---|
| Split notes into lines | where a sentence ends | reversible, no meaning added |
| Tag lines | request / decision / risk / commitment / money / date / person / question | a tag is a label with the source line attached; wrong tags are visible |
| Score five founder tasks | which task the notes are about | relative ranking only; the human sees all scores |
| Propose up to three actions | which of the five tasks to surface | each action quotes up to three source lines, so the founder can check the basis |
| Draft the memo | order and formatting | the memo only contains what the founder approved |

## The human decides (everything that leaves the person)

1. **Whether an action is worth doing** — 승인 / 거절.
2. **What it actually means** — a free-text note on any card.
3. **Anything that spends money, moves a date, or speaks in the founder's name.** The card is marked *"돈·일정·대외 발언이 걸린 항목입니다. 결정은 대표님 몫"* and the agent does not pick a value, a price, or a promise.
4. **Whether to accept a model's phrasing** — the original sentence stays on screen; adopting the rewrite is a separate click.

## Why the checkpoint is where it is

The failure mode of "agentic" tools for founders is not a hallucinated word; it is an agent that sends the investor update, quotes the customer, or books the call while the founder is asleep. So the checkpoint sits at the **boundary of the page**, not in the middle of the pipeline:

- there is no send button, no email scope, no calendar scope, no account connection;
- the output is a file the founder downloads;
- the decision log records who decided and when, so the founder can reconstruct what the agent proposed after the fact.

## What the agent deliberately refuses

- It refuses to fill a money line ("예산 3,000만원으로 정리했습니다") — it only flags that money appears.
- It refuses to produce an action without evidence; an action with no matching line is shown with a warning against approval.
- It refuses to run the optional model on the notes. The model sees one sentence, never the source material.

## Test it in 30 seconds

1. Open the demo, press **예시 메모 넣기**, then **에이전트 실행**.
2. The third card (시장 신호) is marked as a founder-only decision even though the evidence is strong.
3. Press **거절**, type a note, then read the memo: the rejected action appears only in the rejected list, with the reason, and the decision log shows both clicks with timestamps.
