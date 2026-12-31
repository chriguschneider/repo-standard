# How it works

This is the set-up I use to let Claude agents work on my GitHub repos while I
stay in charge of direction. I describe what I want, the issues get written,
and most of them are implemented, reviewed and merged without me touching
the code. I only hear about an issue when it is unclear or needs a human
check, and I still decide when a release goes out.

The standard came out of real use: first on
[`hass-meteoswiss-radar`](https://github.com/chriguschneider/hass-meteoswiss-radar)
and [`weather-station-card`](https://github.com/chriguschneider/weather-station-card),
then on [`hass-meteoswiss-weather`](https://github.com/chriguschneider/hass-meteoswiss-weather),
where an integration went from an idea to v0.5.0 with most of the code
written by agents. Every guard below exists because something went wrong
once.

## The loop

```mermaid
flowchart TD
    A[Idea, in a chat with Claude] --> B[Requirement + issues<br/>P-label, area, model label]
    B --> C{How is it handed over?}
    C -->|label agent:go| D[claude-labeled.yml]
    C -->|comment @claude| E[claude-mention.yml]
    C -->|autopilot: next P-issue,<br/>only if no agent PR is open| F[claude-autopilot.yml]
    D --> G[Agent implements on claude/N-slug<br/>runs the checks, opens a draft PR]
    E --> G
    F --> G
    G -->|Agent status: done| Q{Sensitive paths?}
    Q -->|no| H[claude-review.yml<br/>independent Opus reviewer]
    Q -->|yes| P[guard run, read-only,<br/>judges only those files]
    P -->|approves| H
    P -->|objects| J
    G -->|no status line| N[draft PR labelled<br/>agent:needs-continuation]
    G -->|blocked| J
    H -->|green and sound| I[auto-merge, squash]
    H -->|needs a human| J[label needs-verification<br/>comment: what to check]
    I --> K[CI watch: a failing required check<br/>after the LGTM becomes needs-verification]
    I --> F
    J --> L[Human checks, merges]
    L --> F
    I -.-> M[Release: human bumps version + changelog,<br/>pushes an annotated tag, release.yml publishes<br/>website: human approves the preview, fast-forwards main]
```

Three ways in, one way out:

- **`agent:go` label** — the opt-in. An issue without the label is never
  touched, so a repo full of loose ideas is safe.
- **`@claude` comment** — for a quick change or a question on an issue or PR.
- **Autopilot** (only in repos that have an ordered backlog) — takes the next
  P1, then P2, then P3 issue, but only while no agent PR is open. One PR at
  a time means no two agents edit the same file and the quota never spikes.

Whatever the entry, the result is a **draft PR on a `claude/<n>-<slug>`
branch**. The default branch is protected; nothing lands without the
required checks.

The agent runs with an explicit tool allowlist, never with
`--dangerously-skip-permissions`: git, a handful of `gh` subcommands and the
repo's own check commands. It only acts on text written by people with
write access, and it cannot write to `.github/` or `.claude/`. See
[Guardrails](../common/docs/agent-automation.md#guardrails) for the layers.

## The reviewer

The author and the reviewer are different runs with different models:
Sonnet (or whatever the labels pick) writes, Opus reviews, so nothing grades
its own work. The reviewer reads the conventions and decisions first, reviews
adversarially, reads the CI result (it never runs the PR's own scripts,
because the PR could have changed them), fixes real problems itself (at
most three rounds) and then makes one call:

- **auto-merge** when the checks are green and the change is sound, or
- **hold** with `needs-verification` and a comment saying exactly what a
  human must look at — only when a live system or a decision is genuinely
  needed. Anyone can add the label to force a human check.

CI, agent config, conventions, ADRs and dependencies have a **guard** of their
own: a separate read-only run that judges only those files, before the
anything can merge. The owner is asked only when the guard objects, in
a comment written for someone who does not program.

The default is to merge. A reviewer that holds everything "to be safe" just
moves the bottleneck back to me.

## Picking the model

`pick-model.sh` maps labels to a model: `agent:opus|sonnet|haiku` override,
otherwise P1 → Opus, P3 or `good first issue` → Haiku, everything else →
Sonnet. The rule of thumb: if the result can be judged right or wrong in ten
seconds, Haiku; if it needs an idea but no design, Sonnet; if it can break
the architecture or the cause is unclear, Opus. Aliases are used instead of
pinned model IDs so the workflows don't go stale with every release.

## The repo is the memory

Agents start from zero every run, so everything they need is in the repo:

- **`AGENTS.md`** — conventions for any AI assistant (and humans): branch
  names, draft PRs, changelog rule, release procedure, how to test, and the
  non-negotiables of this repo.
- **`docs/adr/`** — short architecture decision records. The workflows tell
  the agent to stop rather than break one, and the reviewer checks against
  them.
- **Two repo-local Claude Code skills** — `commit-guardian` checks a staged
  diff against the ADRs before a commit; `documentation-guardian` proposes an
  ADR when a change is architectural.
- **`CHANGELOG.md`** — written as part of every user-visible PR, so a
  release is a rename of `[Unreleased]`, not an archaeology session.

## Lessons that became guards

| What happened | Guard in the standard |
|---|---|
| A fresh repo without the secret had red workflows from day one | Every agent workflow checks for `CLAUDE_CODE_OAUTH_TOKEN` and skips with a notice |
| The action could not get its GitHub App token | `id-token: write` on every agent job |
| Agent pushes went out as `github-actions[bot]`, their CI sat in "action required" | `persist-credentials: false` on checkout |
| The reviewer never ran on PRs opened by the agent bot | `allowed_bots: "claude"` on the reviewer and autopilot |
| `@claude` comments from strangers run with access to secrets on public repos | Mention workflow gated to OWNER / MEMBER / COLLABORATOR |
| An autonomous agent should not rewrite its own CI | A path guard hook blocks every write to `.github/` and `.claude/`; the token's scope is not relied on (the Claude app is installed with Workflows write) |
| A crafted issue made Claude dump its environment and mint a write token (CVE-2025-66032); an issue title led to a poisoned npm release (Clinejection, 2026) | No `--dangerously-skip-permissions`: a tool allowlist, deny rules, egress control with harden-runner, only issue text from people with write access |
| The reviewer ran the PR's own test scripts in a job that holds secrets | The reviewer reads CI results instead; PRs touching CI, agent config, ADRs or dependencies go through a guard first |
| hass-typed-calendar #14 (2026-12-26): the hold for sensitive paths ran after the review; the checks were already green, so auto-merge merged at once and the hold came 12 seconds late | The guard runs before the review; without its approval the reviewer does not start. The reviewer has lost the right to merge (it could wait for green and merge before any later check, seen on #16); a last step compares the guarded files and merges that exact commit. It is a second agent, not a human: the owner only wants to be asked when something is wrong |
| A tag-pinned action was rewritten upstream to steal secrets (tj-actions/changed-files, 2025) | Every action pinned by commit SHA; Dependabot bumps after a 7-day cooldown |
| A release used a build cache an earlier, untrusted job could have filled | No package-manager cache in release workflows |
| A reviewer that commits would re-trigger itself forever | Review runs on PR opened / ready only, not on push |
| `strict` branch protection made every second PR "behind" | `strict` off, checks still required (merge queues are org-only) |
| Auto-merge was armed, then hassfest failed — the PR sat silently for hours | The reviewer job waits for the checks and hands a failure to a human |
| GitHub fired the 30-minute cron only about every 10 hours | Autopilot also advances on merged PRs, finished CI/review runs and label changes |
| A run that hit the turn cap left nothing behind and was retried forever | The agent pushes early; `after-agent-run.sh` saves whatever is left to a draft PR labelled `agent:needs-continuation`, or, if nothing was committed, labels the issue and asks to split it, so it is not retried |
| Repos set up before the allowlist base and refusal guidance kept an old allowlist; an agent's chained command was refused, it gave up, and the leftover PR failed because Actions could not create PRs in repos set up before `github-setup.py` enabled it | `check.py` reports a workflow allowlist without the standard base, missing refusal guidance, and the Actions PR permission (`--github`) as STALE / MISSING |
| A finished run was failed for going two turns over the limit | The agent ends the PR description with `Agent status: done`; that line, not the exit status, decides what happens next |
| The reviewer reviewed a draft while the agent was still writing it, and its own `gh pr ready` started a second review of every PR | The reviewer starts when the agent reports done or a human marks the PR ready, and skips events sent by itself |
| A contributor's fork PR on a `claude/...` branch (Claude Code's default branch name) was taken for an agent PR and stalled the autopilot | Reviewer and autopilot gate only count same-repository branches |
| The agent could not change a workflow, described the change, wrote `Closes #N` -- the issue closed, the change never happened (4 of 7 ADRs in one repo) | `Refs #N` plus a `## Human-only change` section; the reviewer holds the PR and opens a follow-up issue |
| CI was red on the default branch for 15 days and a release went out on top | Weekly CI run, `ci-watch.yml` opens an issue, `release.yml` requires a green CI run on the tagged commit |
| A lookup table the agent invented shipped in a release; hand-written fixtures hid a broken default behind 100 green tests | Domain data cites a source (`docs/upstream.md`), fixtures are trimmed real files |
| Two agent PRs for the same issue blocked the autopilot for 11 days | The agent first checks the issue is open and has no PR; the autopilot names the blocking PR in its summary |
| First live run of the hardened setup: the agent wrote the code but could not run a single check -- the runner had no `python`/`pip`, and the fallbacks were not on the allowlist | Agent jobs set up the type's toolchain; refused tool calls are listed in the run's summary |
| weather-station-card #307 (2026-10-19): `sed`, a shell loop over 24 locale files and `npx tsc` were refused, the agent gave up half-way, and the leftover PR failed because Actions may not create PRs | Everyday text/file tools, the script runner and the compiler on the allowlist; a prompt rule "a refused call is never a reason to stop"; `github-setup.py` turns on "Allow GitHub Actions to create and approve pull requests" |
| weather-station-card #307/#310 (2026-10-19): the agent opened its PR from a second branch; `after-agent-run.sh` failed to push the old one and stopped, so the reviewer never started. Later the reviewer itself skipped silently because the PR's workflow copy was older than the default branch's | `after-agent-run.sh` finds the agent's PR for the issue on any `claude/*` branch and hands that one over; the reviewer brings a PR with outdated workflows up to date and re-runs itself via `workflow_dispatch` |
| hass-meteoswiss-radar #239/#242 (2026-10-21): the issue asked the agent to bring an existing branch onto `master`; `git merge` and `git cherry-pick` were refused in two runs, and the maintainer merged by hand | `git merge`, `git cherry-pick` and `git rebase` on the allowlist of every agent workflow (force pushes stay denied); `docs/agent-automation.md` says an issue may ask to merge a named branch; `check.py` reports an allowlist without them as STALE |
| In the runs of ten repos up to 2026-12-30, `pip install -q -r requirements_test.txt` was the most refused call (44 times): the allowlist only knew it without `-q`. Most runs found a detour; one gave up after 9 turns with nothing committed (hass-bright-side #15) | Every agent workflow installs the dependencies itself, before the agent starts, and the quiet spelling is on the allowlist; `check.py` reports a workflow without the step as STALE |
| hass-meteoswiss-radar v0.16.0 (2026-10-21): the release procedure named only the manifest ("and other version-synced files if any") while the tests keep four files in sync; the maintainer bumped the version three times | The release procedure in `AGENTS.md` lists every version-synced file of the type (manifest, `const.py`, `CARD_VERSION`, `package.json`) and says to tag only after CI on the merge commit has finished green; the `release.yml` error says a run still in progress does not count |
| A push with the workflow token never started the follow-up workflow | Known GitHub rule (no recursion); where a follow-up must run, start it with `gh workflow run` |
| A conflict in a committed bundle was merged by hand and shipped broken | Rebuild on conflict, never hand-merge generated files; CI checks committed output against its sources |
| A README image vanished in HACS after a rename | HACS shows the README frozen at the release tag and strips relative paths and `<picture>`: absolute URLs, never renamed between releases |
| The card editor's defaults drifted from the runtime defaults; a row vanished on a live dashboard | One source of defaults, and a test that the editor schema covers the stub config |
| A dev-only `npm audit` finding blocked unrelated PRs three times | Only runtime advisories block (`--omit=dev`); the full audit reports |
| Every rendered website failed `npm audit`: Astro pulls in svgo, whose version ranges exclude the patched `css-select`, `css-what` and `domutils` | `overrides` in `types/website/package.json` lift the two direct ones, `domutils` follows; drop the block once `npm audit` stays clean without it |
| The repo had agent workflows but no tests; the agent was never used | A test suite is a precondition for `agent:go` (docs: *Sizing an issue*) |
| A release was cut from a tag that did not match the code | Release only if the tag equals the declared version and the changelog has a non-empty section |
| The release title showed the commit subject instead of the tag message | Title read from the annotated tag via the API (checkout overwrites the tag locally) |
| HACS showed zero downloads | Integrations ship a zip asset with `zip_release`, guarded by a test |
| Two agents on the same file meant a merge conflict on the second PR | One agent PR at a time in autopilot; parallel work only along module boundaries |

## What stays human

- **Direction**: which issues exist and in which order (P-labels).
- **Secrets**: the Claude token and any other secret are set by the owner,
  never by an agent and never in a chat.
- **Workflow changes**: done with the owner's own login, not by the agent.
- **Releases**: a human bumps the version and pushes the tag.
- **Anything labelled `needs-verification`**, including everything the guard
  objects to.

## Outside the repo (optional)

I keep a personal knowledge base in Obsidian. Every repo has a project note
there with the context that does not belong in the repo (why the project
exists, research, operating experience), and a `repo/` folder that only
holds symlinks to the repo's README, AGENTS.md, CHANGELOG and docs, so the
documentation is readable next to my notes without copying it.
`check.py --vault` checks that link. If you don't use Obsidian, ignore the
flag; nothing else depends on it.
