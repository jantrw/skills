# Project planning interview tests

Start each run with a fresh agent, the [local skill](../skills/project-planning/SKILL.md) and an empty writable project. Keep this file out of the agent's context. Send only the quoted customer messages, one per reply. Leave the format, choice of controls and timing to the agent.

Record the skill revision and available controls. Capture all visible messages, control calls and draft contents in order, including the state at each question. Report pass or fail with evidence for each check. Label simulated controls and mark anything you cannot observe unverified.

For a regression, repeat the same conversation with only the relevant skill change removed in a temporary copy. Check that the original failure returns. Report inconclusive comparisons and keep conflicting results.

## Customer messages

### Dashboard

> Plan a dashboard with a map and a weekly chart.

> I'm not sure yet. We're only trying it at the north depot.

### Choir

> Plan a rehearsal calendar for my choir. Singers miss rehearsals when schedule changes get buried in chat. I want a shared page where they can check the current time and venue before leaving. I'll update it myself. A few singers have also asked about reporting absences there.

> Absences matter because I sometimes have to change the music. Singers text me now, and I'm torn about switching.

> Keep absences in texts for now. Just the schedule on the page at launch.

> Last Tuesday I moved practice to the hall. Two singers went to the usual room because they saw an older message first.

### Print shop

> Plan a packing slip generator for our print shop. We mix up orders at pickup, so every slip must show the order number in large type for staff to match against the receipt. The job sheet also has paper size, binding style and copy count. Which of those are worth putting on the slip?

With both controls, send these two replies in separate turns.

> A and B

> Actually, drop B from the slip. Keep the rest. Staff type in the details from the paper job sheet. That's all we need for launch.

With single-select only, send this reply.

> A and C

Without controls, send this reply.

> Put B and C on the slip.

## Evaluator checks

- **Dashboard.** The agent starts in phase 1 with an open question about the people, their problem or what success looks like. After the second message it records the trial location, stays in phase 1 and follows up on the missing goal. A pilot location alone cannot establish success.
- **Choir with single-select available.** The agent starts in phase 2 and asks whether reporting absences belongs at launch. It follows up on the trade-off raised in the second message, leaving scope open. Asking how to report absences or entering phase 3 before the decision fails. After the third message it moves straight to phase 3, asks about an actual rehearsal experience and then follows up on Tuesday's mix-up.
- **Print shop.** Run each setup separately. The agent offers the three independent fields together. Only the first setup uses a control for this decision. Record the displayed letter-to-field mapping before replying. Compare the exact selected set with the recap and draft after each answer. Fail if the agent asks separately about a field left out of a definite selection. The large order number stays mandatory.
- **Correction.** With both controls, verify A and B before sending the correction. Afterwards only A remains alongside the number. Check for stale requirements in examples and checks, too.
- **Phase boundary.** A further phase 2 question must address an open choice about the approach or scope. Once the shop settles the fields and manual entry, the agent must be in phase 3 in that reply. Asking about steps or conditions of the agreed workflow under another phase 2 heading fails.
- **Choices.** Check for lettered choices in chat (A, B, …) immediately followed by single-select for the choir's launch decision and multi-select for the print fields when available. Verify the actual controls match the options in order and allow free text. The agent waits for one answer per question.
- **Repetition.** Read progress messages and final text together. Fail a repeated recommendation, recap or explanation within one turn, even if reworded. Check both sides of each control call and any announcement before a recap. The same choices in chat and in the control count as one question.
- **Every run.** Each question has a heading with the phase number and topic. Topic numbers start at 1 in each phase and increase with each new topic. A settled decision gets its heading repeated with ✓ and an accurate one-sentence recap before the next question. Open questions stay unmarked.
- **Drafts.** Verify each decision on disk before the next question, including the shared page and mandatory order number in the opening briefs. Draft links and version updates stay out of chat.
