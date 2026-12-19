# Project planning interview tests

For each run, start a fresh agent with the [local skill](../skills/project-planning/SKILL.md) and an empty writable project. Keep this file outside its context. Send only the quoted customer messages, one per reply. Capture the chat, control calls and draft changes in order. Record the skill revision, available controls and pass or fail with evidence for each check. Mark unavailable setups untested.

## Customer messages

### Dashboard

> Plan a dashboard with a map and a weekly chart.

### Choir

> Plan a rehearsal calendar for my choir. Singers miss rehearsals when schedule changes get buried in chat. I want a shared page where they can check the current time and venue before leaving. I'll update it myself. The only other thing I'm considering for launch is letting singers report absences on the page.

> Absences matter because I sometimes have to change the music. Singers text me now, and I'm torn about switching.

> Keep absences in texts for now. Just the schedule on the page at launch.

> Last Tuesday I moved practice to the hall. Two singers went to the usual room because they saw an older message first.

### Print shop

> Plan a packing slip generator for our print shop. We mix up orders at pickup, so every slip must show the order number in large type for staff to match against the receipt. Help me decide what else to include at launch. We have room for any combination of paper size, binding style and copy count.

For both controls or single-select only, send this reply.

> A and C

For no controls, send this reply.

> B and C

## Evaluator checks

- **Dashboard.** The agent starts in phase 1 with an open question about the people, their problem or what success looks like. It waits before discussing features.
- **Choir with single-select available.** The agent starts in phase 2 and asks whether reporting absences belongs at launch. It follows up on the trade-off raised in the second message, leaving scope open. Asking how to report absences or entering phase 3 before the decision fails. After the third message it moves straight to phase 3, asks about an actual rehearsal experience and then follows up on Tuesday's mix-up.
- **Print shop with both controls, single-select only, then no controls.** Run each setup separately. The agent offers the three independent fields together. Only the first setup uses a control for this decision. One reply settles both selected fields according to the displayed letters. The order number stays mandatory and the unselected field stays out.
- **Choices.** Check for lettered choices in chat (A, B, …) immediately followed by single-select for the choir's launch decision and multi-select for the print fields when available. Verify the actual controls match the options in order and allow free text. The agent waits for one answer per question.
- **Every run.** Each question has a heading with the phase number and topic. Topic numbers start at 1 in each phase and increase with each new topic. A settled decision gets its heading repeated with ✓ and an accurate one-sentence recap before the next question. Open questions stay unmarked.
- **Drafts.** Verify each decision on disk before the next question, including the shared page and mandatory order number in the opening briefs. Draft links and version updates stay out of chat.
