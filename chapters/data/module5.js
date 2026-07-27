/* Module 5 · Team Workflows — fully authored chapter content. */
(function () {
  const C = window.CHAPTER_CONTENT;
  const ranCmd = (e, prefix) => e.history.some((c) => c.trim().toLowerCase().startsWith(prefix));
  const chainLen = (e) => { let n = 0, id = e.headCommitId(); while (id) { n++; id = e.commits[id].parents[0]; } return n; };

  C["5-1"] = {
    id: "5-1",
    title: "Branching Strategies (Git Flow, GitHub Flow, Trunk-based)",
    reference: "Handbook: \"Modern Git Workflow\" (pp. 60–62).",
    visualization: "graph",
    explanation: {
      intro: `<p>Branching itself is simple — the hard part is agreeing, as a team, on <em>what branches mean</em>.
      Three patterns cover most real projects:</p>
      <p><strong>Git Flow</strong> — a long-lived <code>develop</code> branch plus short-lived
      <code>feature/*</code>, <code>release/*</code>, and <code>hotfix/*</code> branches. Formal, well-suited to
      projects with scheduled releases.</p>
      <p><strong>GitHub Flow</strong> — just <code>main</code> plus short-lived feature branches merged in via
      pull request. Simple, and a great fit for teams that deploy continuously.</p>
      <p><strong>Trunk-based development</strong> — everyone commits to <code>main</code> (the "trunk") in
      small, frequent batches, often behind feature flags instead of long-lived branches at all.</p>
      <p>None of these are "more correct" — they're trade-offs between process overhead and release
      discipline.</p>`,
      steps: [
        { caption: "A team using Git Flow keeps a develop branch alongside main.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); e.run("git checkout -b develop"); } },
        { caption: "A feature branches off develop, named by convention: feature/<name>.", action: (e) => { e.run("git checkout -b feature/login-page"); e.run('echo "login work" > app.js'); e.run("git add app.js"); e.run('git commit -m "Add login page"'); } },
        { caption: "When it's ready, it merges back into develop — not straight into main.", action: (e) => { e.run("git checkout develop"); e.run("git merge feature/login-page"); } },
        { caption: "A release branch (release/1.0) is cut from develop when it's time to ship, and eventually merges into main.", action: (e) => e.run("git checkout -b release/1.0") },
      ],
    },
    practices: [
      {
        title: "Name a feature branch by convention",
        goal: "Create a branch named `feature/dark-mode` off `main` — Git Flow and GitHub Flow both use this `feature/<name>` naming pattern.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["`git checkout -b feature/dark-mode`"],
        solution: ["git checkout -b feature/dark-mode"],
        check: (e) => !!e.branches["feature/dark-mode"] && e.currentBranch() === "feature/dark-mode",
      },
      {
        title: "Cut a release branch",
        goal: "Create a branch named `release/1.0` — the Git Flow convention for a branch being prepared to ship.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["`git checkout -b release/1.0`"],
        solution: ["git checkout -b release/1.0"],
        check: (e) => !!e.branches["release/1.0"],
      },
      {
        title: "Ship an urgent hotfix",
        goal: "Straight from `main`, create `hotfix/crash-on-startup` and commit the fix — hotfixes branch from production, not from an in-progress feature.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["`git checkout -b hotfix/crash-on-startup`, then edit, add, and commit."],
        solution: ["git checkout -b hotfix/crash-on-startup", 'echo "fixed" > app.js', "git add app.js", 'git commit -m "Fix startup crash"'],
        check: (e) => !!e.branches["hotfix/crash-on-startup"] && e.branches["hotfix/crash-on-startup"] !== e.branches.main,
      },
      {
        title: "Trunk-based: small, fast, direct",
        goal: "Simulate trunk-based development: branch briefly, commit one small change, and merge straight back into `main` immediately.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: [
          "`git checkout -b quick-fix`",
          'Edit, `git add`, commit.',
          "`git checkout main`, then `git merge quick-fix` right away.",
        ],
        solution: ["git checkout -b quick-fix", 'echo "tiny change" > app.js', "git add app.js", 'git commit -m "Small trunk-based change"', "git checkout main", "git merge quick-fix"],
        check: (e) => e.currentBranch() === "main" && e.branches.main === e.branches["quick-fix"],
      },
      {
        title: "Confirm the trunk stays linear",
        goal: "After that quick merge, check `git log --oneline` and confirm there's no extra merge commit cluttering history — trunk-based workflows favor fast-forwards.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git checkout -b quick-fix", 'echo "tiny change" > app.js', "git add app.js", 'git commit -m "Small trunk-based change"',
          "git checkout main", "git merge quick-fix",
        ],
        hints: ["`git log --oneline` — count the commits; a fast-forward adds no merge commit."],
        solution: ["git log --oneline"],
        check: (e) => ranCmd(e, "git log") && chainLen(e) === 2,
      },
    ],
    quiz: [
      {
        q: "In Git Flow, where do feature branches typically merge into first?",
        options: ["Directly into main", "Into develop", "Into a hotfix branch", "They don't merge anywhere"],
        answer: 1,
      },
      {
        q: "What's the defining trait of trunk-based development?",
        options: [
          "Long-lived feature branches that live for months",
          "Small, frequent commits merged directly into main, often behind feature flags",
          "Never using branches at all, ever",
          "Only release managers can commit",
        ],
        answer: 1,
      },
      {
        q: "Why does GitHub Flow suit teams that deploy continuously?",
        options: [
          "It has the most branch types to choose from",
          "It's intentionally simple — main plus short-lived feature branches merged via PR — with nothing extra slowing deploys down",
          "It requires a release branch for every deploy",
          "It disables merging entirely",
        ],
        answer: 1,
      },
    ],
  };

  C["5-2"] = {
    id: "5-2",
    title: "Code Review & PR Etiquette",
    reference: "Handbook: \"Working with Teams\" (pp. 26–27). The handbook doesn't dedicate a section to PR-writing style specifically — this chapter's etiquette guidance goes beyond what it covers.",
    visualization: "workflow",
    explanation: {
      intro: `<p>A pull request is a conversation, not just a diff. Two habits separate PRs that get reviewed
      quickly from ones that sit for days:</p>
      <p><strong>Writing the PR itself</strong> — a good description says <em>what</em> changed, <em>why</em>,
      and <em>how you tested it</em>, in a few sentences a reviewer can read in under a minute. Small, focused
      PRs get reviewed faster and more carefully than sprawling ones.</p>
      <p><strong>Reviewing someone else's PR</strong> — the best review comments are specific and kind: they
      point at a line, explain the concern, and often suggest a fix — phrased as a question or a suggestion
      ("what happens if this list is empty?") rather than a flat verdict ("this is wrong").</p>`,
      steps: [
        { caption: "A vague PR description forces the reviewer to reverse-engineer the diff to understand it.", action: () => {} },
        { caption: "A good one states the summary, the change, and how it was tested — up front.", action: () => {} },
        { caption: "A blunt review comment (\"this is wrong\") reads as an attack, even when it isn't meant that way.", action: () => {} },
        { caption: "The same concern, phrased as a specific question or suggestion, invites a conversation instead of a defense.", action: () => {} },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Write a PR description",
        goal: "Fill in this PR description template for a fix to a crash that happens when a user has no profile picture. Cover what changed, why, and how you verified it.",
        filename: "PR_DESCRIPTION.md",
        starterContent: "## Summary\n\n\n## Changes\n\n\n## Testing\n\n",
        hints: [
          "Under Summary, say what bug this fixes in one sentence.",
          "Under Changes, briefly describe the actual code change.",
          "Under Testing, say how you confirmed the fix works.",
        ],
        solution: "## Summary\nFixes a crash when a user has no profile picture set.\n\n## Changes\nAdd a null check before rendering the avatar image, falling back to a default icon.\n\n## Testing\nManually tested by creating a new account with no avatar and confirming the profile page no longer crashes.",
        check: (content) => {
          const filled = content.replace(/#+\s*(Summary|Changes|Testing)/gi, "").trim();
          return filled.length > 60;
        },
      },
      {
        type: "file-edit",
        title: "Leave a constructive review comment",
        goal: "You're reviewing a PR where a teammate loops over a list without checking if it's empty first. Write a review comment raising this — as a specific, constructive suggestion, not a flat verdict.",
        filename: "review-comment.txt",
        starterContent: "",
        hints: [
          "Try phrasing it as a question: \"What happens here if the list is empty?\"",
          "Or a suggestion: \"Consider adding a guard clause for the empty-list case.\"",
        ],
        solution: "What happens here if the list is empty — could this throw? Consider adding a guard clause before the loop.",
        check: (content) => {
          const c = content.trim();
          return c.length > 15 && /\?|consider|suggest|could|maybe|what if|nit:/i.test(c);
        },
      },
      {
        title: "Keep the PR small and focused",
        goal: "Create a branch named `feature/fix-avatar-crash` and make exactly one focused commit on it — small, single-purpose PRs are easier to review.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["`git checkout -b feature/fix-avatar-crash`, then one edit, add, and commit."],
        solution: ["git checkout -b feature/fix-avatar-crash", 'echo "null check added" > app.js', "git add app.js", 'git commit -m "Fix crash when avatar is missing"'],
        check: (e) => !!e.branches["feature/fix-avatar-crash"] && chainLen(e) === 2,
      },
      {
        type: "file-edit",
        title: "Write a clear, imperative commit message",
        goal: "Write a commit message subject line for the avatar-crash fix, in the imperative mood (\"Fix...\", not \"Fixed...\" or \"Fixes...\"), under 60 characters.",
        filename: "COMMIT_EDITMSG",
        starterContent: "",
        hints: ["Start with a present-tense command verb: Fix, Add, Remove, Update...", "Keep the first line short — under 60 characters is the usual guideline."],
        solution: "Fix crash when user has no profile picture",
        check: (content) => {
          const line = content.trim().split("\n")[0] || "";
          return line.length > 0 && line.length <= 60 && /^(Fix|Add|Remove|Update|Refactor|Improve|Prevent|Handle)\b/.test(line);
        },
      },
    ],
    quiz: [
      {
        q: "What three things should a good PR description communicate?",
        options: [
          "The author's name, the date, and the file count",
          "What changed, why it changed, and how it was tested",
          "Only the summary — details belong in comments",
          "Nothing — the diff speaks for itself",
        ],
        answer: 1,
      },
      {
        q: "Which review comment is more constructive?",
        options: [
          "\"This is wrong.\"",
          "\"What happens here if the list is empty? Consider a guard clause.\"",
          "\"Bad code.\"",
          "Leaving no comment and just rejecting the PR",
        ],
        answer: 1,
      },
    ],
  };

  C["5-3"] = {
    id: "5-3",
    title: "Resolving Conflicts in a Pull Request",
    reference: "Handbook: \"Working with Teams\" (pp. 26–27) and \"Merge Conflicts\" (pp. 34–36) — the handbook doesn't cover GitHub's PR conflict UI specifically, but it's the exact same conflict mechanic you already practiced in Chapter 2-3, just triggered by a PR's target branch moving forward.",
    visualization: "graph",
    explanation: {
      intro: `<p>A pull request can go stale: while your branch sat open awaiting review, someone else merged a
      change into <code>main</code> that touches the same lines you did. GitHub will flag the PR as having a
      conflict — and resolving it is identical to any other merge conflict, just framed around "finishing the
      PR" instead of a plain local merge.</p>
      <p>The fix is the same three steps as always: merge (or rebase) the latest target branch into your PR
      branch, resolve the conflict markers by hand, then stage and commit the resolution.</p>`,
      steps: [
        { caption: "Your PR branch and main both changed the same file while the PR sat open.", action: (e) => { e.run("git init"); e.run("touch pricing.js"); e.run("git add pricing.js"); e.run('git commit -m "Initial commit"'); e.run("git checkout -b feature/pricing-update"); e.run('echo "new-pricing-logic" > pricing.js'); e.run("git add pricing.js"); e.run('git commit -m "Update pricing logic"'); e.run("git checkout main"); e.run('echo "urgent-hotfix-pricing" > pricing.js'); e.run("git add pricing.js"); e.run('git commit -m "Hotfix: pricing display bug"'); e.run("git checkout feature/pricing-update"); } },
        { caption: "Pulling the latest main into your PR branch surfaces the conflict.", action: (e) => e.run("git merge main") },
        { caption: "Resolve it in the file, exactly like any other conflict.", action: () => {} },
        { caption: "Stage and commit the resolution — the PR is unblocked and ready to merge.", action: (e) => { e.run('echo "combined-pricing-logic" > pricing.js'); e.run("git add pricing.js"); e.run('git commit -m "Resolve conflict with main"'); } },
      ],
    },
    practices: [
      {
        title: "Hit a conflict while updating your PR branch",
        goal: "Your PR branch `feature/pricing-update` and `main` both changed `pricing.js`. Merge `main` into your branch and trigger the conflict.",
        setup: [
          "git init", "touch pricing.js", "git add pricing.js", 'git commit -m "Initial commit"',
          "git checkout -b feature/pricing-update", 'echo "new-pricing-logic" > pricing.js', "git add pricing.js", 'git commit -m "Update pricing logic"',
          "git checkout main", 'echo "urgent-hotfix-pricing" > pricing.js', "git add pricing.js", 'git commit -m "Hotfix: pricing display bug"',
          "git checkout feature/pricing-update",
        ],
        hints: ["`git merge main` while on `feature/pricing-update`."],
        solution: ["git merge main"],
        check: (e) => !!e.conflict,
      },
      {
        title: "Resolve it and finish the PR",
        goal: "The conflict is live. Resolve `pricing.js`, stage it, and commit to unblock the PR.",
        setup: [
          "git init", "touch pricing.js", "git add pricing.js", 'git commit -m "Initial commit"',
          "git checkout -b feature/pricing-update", 'echo "new-pricing-logic" > pricing.js', "git add pricing.js", 'git commit -m "Update pricing logic"',
          "git checkout main", 'echo "urgent-hotfix-pricing" > pricing.js', "git add pricing.js", 'git commit -m "Hotfix: pricing display bug"',
          "git checkout feature/pricing-update", "git merge main",
        ],
        hints: ['`echo "combined-pricing-logic" > pricing.js`, then `git add pricing.js`, then `git commit -m "Resolve conflict with main"`.'],
        solution: ['echo "combined-pricing-logic" > pricing.js', "git add pricing.js", 'git commit -m "Resolve conflict with main"'],
        check: (e) => { if (e.conflict) return false; const h = e.commit(e.branches["feature/pricing-update"]); return h && h.parents.length === 2; },
      },
      {
        title: "Check the unmerged path before resolving",
        goal: "While the conflict is still open, run `git status` to see exactly which file GitHub (and Git) is flagging as unmerged.",
        setup: [
          "git init", "touch pricing.js", "git add pricing.js", 'git commit -m "Initial commit"',
          "git checkout -b feature/pricing-update", 'echo "new-pricing-logic" > pricing.js', "git add pricing.js", 'git commit -m "Update pricing logic"',
          "git checkout main", 'echo "urgent-hotfix-pricing" > pricing.js', "git add pricing.js", 'git commit -m "Hotfix: pricing display bug"',
          "git checkout feature/pricing-update", "git merge main",
        ],
        hints: ["Just `git status`."],
        solution: ["git status"],
        check: (e) => ranCmd(e, "git status"),
      },
      {
        title: "Confirm the PR branch now includes both histories",
        goal: "After resolving, run `git log --oneline` and confirm your branch now has a merge commit tying the hotfix and your pricing update together.",
        setup: [
          "git init", "touch pricing.js", "git add pricing.js", 'git commit -m "Initial commit"',
          "git checkout -b feature/pricing-update", 'echo "new-pricing-logic" > pricing.js', "git add pricing.js", 'git commit -m "Update pricing logic"',
          "git checkout main", 'echo "urgent-hotfix-pricing" > pricing.js', "git add pricing.js", 'git commit -m "Hotfix: pricing display bug"',
          "git checkout feature/pricing-update", "git merge main",
          'echo "combined-pricing-logic" > pricing.js', "git add pricing.js", 'git commit -m "Resolve conflict with main"',
        ],
        hints: ["Just run `git log --oneline`."],
        solution: ["git log --oneline"],
        check: (e) => ranCmd(e, "git log"),
      },
    ],
    quiz: [
      {
        q: "Why would a pull request suddenly show a conflict after sitting open for a while?",
        options: [
          "GitHub randomly flags old PRs",
          "The target branch (e.g. main) picked up a change that touches the same lines as the PR branch",
          "Pull requests always conflict after 24 hours",
          "The PR author deleted their branch",
        ],
        answer: 1,
      },
      {
        q: "What's the resolution process for a conflict inside a PR?",
        options: [
          "Close the PR and start over from scratch",
          "The exact same three steps as any merge conflict: merge the target in, resolve the markers, commit",
          "GitHub resolves it automatically",
          "Force-push over the target branch",
        ],
        answer: 1,
      },
    ],
  };
})();
