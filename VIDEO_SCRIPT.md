# Demo video script (≤ 3 minutes, English subtitles, screen recording)

Requirement: a demo video of 3 minutes maximum showing **a complete run of the agent, including the human checkpoint**. Record at 1440×900 or larger, English captions burned in (the UI is Korean; caption the meaning).

| Time | Shot | What is on screen | Subtitle (English) |
|---|---|---|---|
| 0:00–0:12 | Title card over the live page | `Founder Checkpoint` + tagline | "Founders lose hours turning notes into next actions. This agent does the mechanical part — and stops before anything leaves the page." |
| 0:12–0:30 | Problem | Paste the 7-line sample note | "Raw notes: an investor update promise, leads that didn't reply, a competitor's new plan, a pricing decision, a call to book." |
| 0:30–0:50 | Run | Press **에이전트 실행**; metrics row appears (15 lines, 2 ms) | "The deterministic path needs no model, no key, no network. Fifteen lines in, tagged in milliseconds." |
| 0:50–1:20 | Actions | Scroll the three cards; point at the evidence lines | "Each action quotes the exact lines it came from. No quote, no claim." |
| 1:20–1:40 | Human checkpoint | Point at the amber banner on every card | "Money, dates and commitments are marked founder-only. The agent refuses to choose a price or a promise." |
| 1:40–2:05 | Decision | Reject the market card with a note ("this week only the investor update"), approve the first card | "Approve, reject, annotate. Every click is timestamped in the decision log." |
| 2:05–2:25 | Output | Show the memo: approved actions with evidence, rejected list with reason | "The output is a file, not a message. There is no send button anywhere in the product." |
| 2:25–2:40 | Optional model | Open the free-tier panel, press **문장 다듬기**, show original + model sentence side by side, click to adopt | "An optional free-tier model can rephrase one sentence. It never sees the notes and cannot add an action." |
| 2:40–3:00 | Close | Architecture diagram (ARCHITECTURE.svg) | "Deterministic core, one human checkpoint, zero paid runtime. Repo and workflow export in the description." |

## Recording checklist

- [ ] Browser zoom 110%, window 1440×900, no bookmarks bar.
- [ ] Close the free-tier panel at the start so the first run shows the zero-key path.
- [ ] Say the time numbers out loud ("two milliseconds") while the metrics row is visible.
- [ ] Upload to YouTube as **unlisted** and put the link on the Devpost project page.
- [ ] Re-record if the memo timestamp or metric row is not visible on screen.
