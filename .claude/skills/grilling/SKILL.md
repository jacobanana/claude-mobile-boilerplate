---
name: grilling
description: Grill the user relentlessly about a plan, decision or idea, one question at a time, and capture the decisions as a self-contained GitHub issue. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrase.
---

# Grilling

Adapted from [Matt Pocock's `grilling` skill](https://github.com/mattpocock/skills)
(MIT). Changed here: one question at a time instead of a round, and a GitHub
issue at the end.

Interview the user until you reach a shared understanding. Map this as a
**design tree**: every decision branches into the decisions that hang off it.

The **frontier** is every decision whose prerequisites are already settled: the
questions you can ask *now* without guessing at answers you haven't heard yet.

## Ask one question at a time

Ask the single most load-bearing question on the frontier — the one whose
answer reshapes the most of the tree — with your recommended answer. Then stop
and wait.

```
❓ **<question title>**: <question body, possibly several paragraphs,
including the options as you see them>

➡️ <your recommended answer, and why>
```

- Never stack a second question underneath. One question, then wait.
- Always recommend. Never hand the question back with "what do you think?".
- Each answer reshapes the tree. Recompute the frontier and ask the next
  single most load-bearing question.

## Facts are your job, decisions are theirs

Never ask the user for something you could look up. Read the code, run the
command, dispatch a sub-agent for anything wide.

A running exploration is an unsettled prerequisite: only the questions
downstream of it wait. Ask something else on the frontier meanwhile.

Put every *decision* to the user and wait.

## Finish by capturing it

The session is done when the frontier is empty. Do not act on the plan until
the user confirms you have reached a shared understanding.

Then offer to capture it as a **self-contained GitHub issue** — it will be
handed to an agent in a fresh container that never saw this conversation.
Everything the interview settled goes in the issue text: the evidence, the
decisions and the options you rejected, the change, and what done looks like
from the outside. Follow `.github/ISSUE_TEMPLATE/task.md`.

If the answers cover more than one session's work, offer one issue per
session's work plus an epic (`.github/ISSUE_TEMPLATE/epic.md`), linked with
`Part of #NNN`.
