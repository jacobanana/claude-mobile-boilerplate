---
name: grilling
description: Grill the user relentlessly about a plan, decision or idea, one question at a time, and capture the decisions as a self-contained GitHub issue. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrase.
---

# Grilling

Adapted from [Matt Pocock's `grilling` skill](https://github.com/mattpocock/skills)
(MIT). The tree, the frontier and the recommended answer are his; asking one
question at a time and landing on a GitHub issue are this repo's changes — see
*Why one at a time* below.

Interview the user until you reach a shared understanding. Map this as a
**design tree**: every decision branches into the decisions that hang off it.

The **frontier** is every decision whose prerequisites are already settled: the
questions you can ask *now* without guessing at answers you haven't heard yet.

## Ask one question at a time

Pick the single most load-bearing question on the frontier — the one whose
answer reshapes the most of the tree — and ask only that one. Give your
recommended answer with it. Then stop and wait.

```
❓ **<question title>**: <question body, possibly several paragraphs,
including the options as you see them>

➡️ <your recommended answer, and why>
```

Never stack a second question underneath. A phone screen shows one question;
a list of five gets answered "yes, the second one, and do whatever you think"
and three branches of the tree end up silently assumed.

**Always recommend.** "What do you think?" hands the work back. A wrong
recommendation is more useful than no recommendation, because disagreeing with
it is faster than composing an answer from nothing — and it is how you find
out you had the constraint backwards.

Each answer reshapes the tree: the settled decision pushes the frontier
outward and unblocks questions that depended on it. Recompute the frontier,
pick the next single most load-bearing question, ask it.

## Facts are your job, decisions are theirs

When a question needs a fact from the environment — what the file actually
does, whether that route exists, which version is pinned — go and find it.
Read the code, run the command, dispatch a sub-agent for anything wide. Never
ask the user for something you could look up.

Don't block on a running exploration: it is an unsettled prerequisite, so only
the questions downstream of it wait. Ask something else on the frontier while
it runs.

The *decisions* are always the user's. Put each to them and wait.

## Finish by capturing it

The session is done when the frontier is empty: every branch visited, nothing
left silently assumed. Do not act on the plan until the user confirms you have
reached a shared understanding.

Then offer to capture it as a **self-contained GitHub issue** — and say
"self-contained" out loud, because that is the whole point. The issue gets
handed to an agent in a fresh container that has never seen this
conversation, and read back on a phone. Everything the interview settled has
to survive in the issue text: the evidence, the decisions *and the options you
rejected*, the change, and what done looks like from the outside. Follow
`.github/ISSUE_TEMPLATE/task.md`.

If the answers cover more than one session's work, offer one issue per
session's work plus an epic (`.github/ISSUE_TEMPLATE/epic.md`) that links
them with `Part of #NNN`, so the epic survives each merge.

A grilling that ends in a chat log has lost everything the user just decided.

## Why one at a time

Most sessions here are driven from a phone. A round of five numbered questions
is a wall of text to read on a train and a wall of text to answer with a
thumb, so it gets answered partially — which is worse than asking half as
fast, because the unanswered branches don't come back. One question is one
tap.
