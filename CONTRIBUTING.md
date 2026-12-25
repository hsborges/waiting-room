# Contributing

Pull requests are welcome. This page walks you through the flow; the rules themselves (branch names, commit types, versioning, review and security) are in [`AGENTS.md`](AGENTS.md) and apply to people and agents alike.

Found a security flaw? Do not open an issue or PR: follow [`SECURITY.md`](SECURITY.md).

## From issue to merge

1. **Pick or open an issue.** Each PR resolves one, so discuss the change there first. Check that the issues blocking it are closed.
2. **Create a short-lived branch** from an up-to-date `master`, in your fork if you do not have write access. Section 1 of `AGENTS.md` has the naming pattern.
3. **Make the change**, only within the scope of the issue. The [README](README.md#development) shows how to run the project, and `AGENTS.md` lists the commands and conventions.
4. **Validate** with `yarn run check`, the same command that CI runs.
5. **Open the PR** against `master` and fill in every section of the template.
6. **Respond to the review** until the last commit is approved. Section 4 of `AGENTS.md` explains who can review and what an approval covers. The `agent-review` check is missing or red until then; that is expected.
7. **Merge.** With the checks passing and the review approved, the PR is squashed into a single commit and its branch is deleted.

## The PR title

The title becomes the commit on `master`, and the version of the next release is calculated from those commits. That is why the `pr-title` check fails when the title does not follow the pattern in section 1 of `AGENTS.md`. Some valid titles:

| Title | When |
|---|---|
| `fix: corrigir o volume inicial` | Most PRs |
| `feat(player): aceitar playlists` | The optional scope helps to locate the change |
| `feat(config)!: trocar o formato salvo` | The `!` marks a breaking change |

If the check fails, edit the title: it runs again by itself, with no new commit.

## Protection of `master`

The [`master` ruleset](https://github.com/hsborges/waiting-room/rules/30480454) applies to everyone, including the maintainer:

- changes arrive only through a PR, merged by squash; direct pushes, force pushes and deleting the branch are refused;
- the merge requires `check`, `pr-title` and `agent-review`, reported by GitHub Actions. A missing check blocks it like a failing one.

Nobody is on the bypass list, because agents work with the maintainer's account and would inherit the exception. In an emergency, only the maintainer, never an agent:

1. disables the ruleset in **Settings → Rules → Rulesets**;
2. does the minimum that solves the emergency;
3. enables the ruleset again right away;
4. records in an issue the reason, what was done and for how long the ruleset was disabled.

## Releases

After each merge, the [`release`](.github/workflows/release.yml) workflow uses [release-please](https://github.com/googleapis/release-please) to open or update a release PR, titled `chore(master): release X.Y.Z`, with the new version and changelog. It appears only when there is a `feat`, a `fix` or a breaking change since the last release. The [rules of `master`](#protection-of-master) apply to it like to any other PR. To publish, the maintainer:

1. Selects **Approve workflows to run** in the release PR. GitHub holds the checks of a PR opened by a workflow, and holds them again each time the PR is updated.
2. Reviews the version and the changelog, with the checks passing and a [review record](docs/agent-review.md#prs-opened-by-bots) that approves the last commit. An update of the PR requires a new record.
3. [Checks the real YouTube player](#checking-the-youtube-player), which no automatic test covers.
4. Merges the PR. The `release` workflow then creates the tag and the GitHub release and publishes the site.

Before the deploy, the `engines` job runs the E2E tests in Firefox and WebKit, the engine of Safari, which no PR does. If one fails, the site is not published and the previous version stays. If the failure does not repeat, re-running the failed jobs is enough. If it is real, fix it in a PR and release a new version, because the tag already exists.

If the deploy fails, re-run the failed jobs of that `release` run. If the tag exists but the deploy did not start, run it on the tag: `gh workflow run gh-pages.yml --ref vX.Y.Z`. This does not update a site that already has that commit: the run succeeds, but GitHub Pages keeps the files of the first deploy. Release a new version instead.

### Checking the YouTube player

The automatic tests use a simulation of YouTube, so they still pass if the real player changes. Only this check by the maintainer, before merging the release PR, notices it. Build the release, which is `master` with that PR, and serve it:

```sh
git fetch origin && git switch --detach origin/master
git merge --no-edit origin/release-please--branches--master--components--waiting-room
yarn install --frozen-lockfile && yarn build && node scripts/lighthouse-server.js
```

Open <http://localhost:4015/waiting-room/> in a private window, so that the service worker of an earlier build does not answer. The footer shows the new version. In **Options**, paste the link of a short video in **Song**, select **Show player** and save. Then, on the start screen:

1. Turn on **Sound**: the video plays and is heard.
2. Move **Volume**: the sound follows it.
3. Turn off **Sound**: the video goes on in silence. Turn it on again: the sound returns.
4. Let the video end: it starts again by itself.
5. Change **Song** to the link of a playlist and save: with **Sound** on, its first video plays and, when it ends, the next one starts.

If a result is different, do not merge: open an issue.

## Google Analytics

It is optional and disabled by default: without an ID, nothing is loaded from or sent to Google Analytics.

- **On the published site:** create a repository variable named `ANALYTICS_ID` (_Settings > Secrets and variables > Actions > Variables_) with a GA4 measurement ID (`G-XXXXXXXXXX`). A variable of the `github-pages` environment does not work: the build does not read it. It takes effect on the next release, not by [publishing the same tag again](#releases).
- **In local builds:** set `VITE_ANALYTICS`.

With an ID, each page load sends a page view to Google (page address and title, language, screen size, browser and operating system) and stores the `_ga` and `_ga_<ID>` cookies, which tell visitors and sessions apart. A note in the footer tells visitors about them. The settings of the Google Analytics property may enable further events.
