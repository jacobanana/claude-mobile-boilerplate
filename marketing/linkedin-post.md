# LinkedIn post

Image: `linkedin-infographic.png` (1200×1500, rendered by
`node marketing/render-infographic.mjs`).

## Post

I spent a few weeks turning my phone into the whole development machine.

Not "review a PR from bed". Actually shipping: write the brief on the train,
and look at the deployed result before I get off.

Two goals, and nothing else:
→ develop on the go, without a laptop
→ see the change live, from the same phone that asked for it

There are only three moving parts:

• Claude Code — the session that writes the code
• GitHub — the issue, the diff, the review, the merge
• A server — what the merge deploys to

And four details are what make it a workflow rather than a demo:

1️⃣ The session arrives ready. When Claude starts, a hook installs the
toolchain in the background — so it can run the app and the tests straight
away, instead of spending my bus stop on a cold container.

2️⃣ Screenshots, not descriptions. Claude drives the running app and
photographs the change. That is how it verifies its own work, and it is the
only kind of review that is actually readable on a 6-inch screen. A file path
is not a picture.

3️⃣ A commit gate. Typecheck and tests run from a hook before every commit, so
a red branch cannot be committed by accident — let alone pushed.

4️⃣ For anything more ambitious than a single change: keep the backlog in
GitHub issues and have Claude act on one directly. The brief is written down,
it can be reviewed before any code exists, and the pull request closes it on
merge — rather than it living in a chat log.

The repository is both the boilerplate and the site that explains it, built
with itself. Copy `.claude/`, `scripts/` and the `Makefile` into your project
and the loop works there too.

👉 https://jacobanana.github.io/claude-mobile-boilerplate/

#ClaudeCode #AI #DeveloperExperience #MobileFirst #CICD

## Image alt text

A diagram of the workflow. On your phone: Claude Code, the session, and the
GitHub app for review and merge. On github.com, a chain of four cards — Issues
(the brief), the Repository (cloned fresh per session, carrying hooks, skills
and CI/CD), the Pull request (the diff and the screenshots), and Actions
(checks, then deploy). Claude reads and writes the issue, clones and pushes the
repository and opens the pull request; you write the issue, review and merge.
The merge deploys to a server, and the live site comes back to your phone.

## Short variant (comment, or a repost)

My phone is now the whole dev machine: I write the brief, Claude Code works in
a container, GitHub carries the diff and the merge, and the deploy lands back
on the same screen.

Three things make it hold: the session arrives with its toolchain already
installed, it screenshots the running app instead of describing it, and a
commit gate runs typecheck and tests before anything can be committed.

The boilerplate: https://jacobanana.github.io/claude-mobile-boilerplate/
