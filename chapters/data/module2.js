/* Module 2 · Branching & Merging — fully authored chapter content. */
(function () {
  const C = window.CHAPTER_CONTENT;
  const ranCmd = (e, prefix) => e.history.some((c) => c.trim().toLowerCase().startsWith(prefix));

  C["2-1"] = {
    id: "2-1",
    title: "Branches: Parallel Timelines",
    reference: "Handbook: \"Branching\" (pp. 28–29).",
    visualization: "graph",
    explanation: {
      intro: `<p>A branch is nothing more than a movable label pointing at a commit. When you create a branch,
      you're not copying any files — you're just adding a new pointer that can move independently as you make
      new commits. This is why Git branching is instant and cheap, and why teams create branches constantly:
      one per feature, one per bugfix, one per experiment.</p>
      <p><code>HEAD</code> is a special pointer that tracks which branch (or commit) you currently have
      checked out — it's how Git knows where your next commit should attach.</p>`,
      steps: [
        { caption: "We start on `main` with two commits already made.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); e.run('echo "v1" > app.js'); e.run("git add app.js"); e.run('git commit -m "Add feature A"'); } },
        { caption: "Create a new branch called `feature`. It points at the same commit as `main` — for now.", action: (e) => e.run("git branch feature") },
        { caption: "Switch onto it with `git checkout feature` (or the newer `git switch feature`).", action: (e) => e.run("git checkout feature") },
        { caption: "Commit on `feature` — only the `feature` label moves forward. `main` stays exactly where it was.", action: (e) => { e.run('echo "v2" > app.js'); e.run("git add app.js"); e.run('git commit -m "Work on feature B"'); } },
        { caption: "Two independent timelines now exist from the same starting point — that's the whole idea.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Create a branch without switching",
        goal: "Create a new branch called `feature` — but stay on `main` for now.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["`git branch feature` creates a branch without moving HEAD."],
        solution: ["git branch feature"],
        check: (e) => !!e.branches.feature && e.currentBranch() === "main",
      },
      {
        title: "Switch onto it",
        goal: "Switch your working branch to `feature`.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git branch feature"],
        hints: ["`git checkout feature` or `git switch feature`."],
        solution: ["git checkout feature"],
        check: (e) => e.currentBranch() === "feature",
      },
      {
        title: "Create and switch in one step",
        goal: "Create a brand-new branch called `hotfix` and switch onto it in a single command.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["`git checkout -b hotfix` (or `git switch -c hotfix`) does both at once."],
        solution: ["git checkout -b hotfix"],
        check: (e) => e.currentBranch() === "hotfix" && !!e.branches.hotfix,
      },
      {
        title: "Prove main stays untouched",
        goal: "Switch to `feature` and make a commit there — then confirm `main` is still at its original commit.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git branch feature", "git checkout feature"],
        hints: ['`echo "x" > app.js`, `git add app.js`, `git commit -m "Feature work"`.'],
        solution: ['echo "x" > app.js', "git add app.js", 'git commit -m "Feature work"'],
        check: (e) => e.branches.feature !== e.branches.main && e.currentBranch() === "feature",
      },
      {
        title: "List your branches",
        goal: "Run `git branch` to list all branches and see which one is currently checked out.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git branch feature", "git branch hotfix"],
        hints: ["Just `git branch` — the current branch is marked with a `*`."],
        solution: ["git branch"],
        check: (e) => e.history.some((c) => c.trim() === "git branch") && Object.keys(e.branches).length >= 3,
      },
    ],
    quiz: [
      {
        q: "What is a Git branch, technically?",
        options: [
          "A full copy of every file in the project",
          "A movable pointer/label that refers to a specific commit",
          "A separate Git repository",
          "A backup stored on GitHub",
        ],
        answer: 1,
      },
      {
        q: "What does HEAD point to?",
        options: ["The very first commit ever made", "The branch or commit you currently have checked out", "The remote repository", "The staging area"],
        answer: 1,
      },
      {
        q: "Why are Git branches considered 'cheap' to create?",
        options: [
          "They cost money on GitHub",
          "Creating one just adds a new pointer — no files are copied",
          "They automatically delete themselves after a day",
          "They require a server round-trip",
        ],
        answer: 1,
      },
    ],
  };

  C["2-2"] = {
    id: "2-2",
    title: "Merging Branches Together",
    reference: "Handbook: \"Merging Branches\" (pp. 30–31).",
    visualization: "graph",
    explanation: {
      intro: `<p>Once work on a branch is ready, you bring it back into another branch with <code>git
      merge</code>. Git handles this in one of two ways:</p>
      <p><strong>Fast-forward merge</strong> — if the target branch hasn't moved since you branched off, Git
      simply slides its pointer forward. No new commit is needed.</p>
      <p><strong>Three-way merge</strong> — if both branches have new commits, Git creates a brand-new
      <em>merge commit</em> with two parents, weaving the histories together.</p>`,
      steps: [
        { caption: "main and feature share a common starting point, then diverge with their own commits.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); e.run("git branch feature"); e.run('echo "main-change" > app.js'); e.run("git add app.js"); e.run('git commit -m "Update on main"'); e.run("git checkout feature"); e.run("touch styles.css"); e.run('echo "feature-change" > styles.css'); e.run("git add styles.css"); e.run('git commit -m "Work on feature"'); } },
        { caption: "Switch back to main — this is the branch that will receive the merge.", action: (e) => e.run("git checkout main") },
        { caption: "Run `git merge feature`. Since both sides changed different content, Git creates a merge commit with two parents.", action: (e) => e.run("git merge feature") },
        { caption: "main now contains everything from both branches, joined at a single merge commit.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "A simple fast-forward merge",
        goal: "`feature` is ahead of `main` and `main` hasn't moved — merge `feature` into `main` and watch Git fast-forward instead of creating a new commit.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git checkout -b feature",
          'echo "feature-work" > app.js', "git add app.js", 'git commit -m "Feature work"',
          "git checkout main",
        ],
        hints: ["Just run `git merge feature` while on `main`."],
        solution: ["git merge feature"],
        check: (e) => e.branches.main === e.branches.feature,
      },
      {
        title: "A real three-way merge",
        goal: "Both `main` and `feature` changed different files since they diverged — merge `feature` into `main` and get a two-parent merge commit.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git branch feature",
          'echo "main-change" > app.js', "git add app.js", 'git commit -m "Update on main"',
          "git checkout feature",
          "touch styles.css", 'echo "feature-change" > styles.css', "git add styles.css", 'git commit -m "Work on feature"',
          "git checkout main",
        ],
        hints: ["Make sure you're on `main` first (`git branch` to check).", "Then run `git merge feature`."],
        solution: ["git merge feature"],
        check: (e) => { const head = e.commit(e.branches.main); return head && head.parents.length === 2; },
      },
      {
        title: "Merge two feature branches in sequence",
        goal: "Merge `feature-a` into `main`, then merge `feature-b` into `main` too — a common real-world pattern.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git branch feature-a", "git branch feature-b",
          "git checkout feature-a", "touch a.css", 'echo "a" > a.css', "git add a.css", 'git commit -m "Feature A"',
          "git checkout feature-b", "touch b.css", 'echo "b" > b.css', "git add b.css", 'git commit -m "Feature B"',
          "git checkout main",
        ],
        hints: ["`git merge feature-a` first, then `git merge feature-b`."],
        solution: ["git merge feature-a", "git merge feature-b"],
        check: (e) => { const head = e.commit(e.branches.main); return head && "a.css" in head.files && "b.css" in head.files; },
      },
      {
        title: "Merging an already-included branch",
        goal: "`old-branch` never moved past where `main` already is — merge it anyway and confirm Git reports there's nothing to do.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git branch old-branch",
          'echo "main-work" > app.js', "git add app.js", 'git commit -m "Work on main"',
        ],
        hints: ["Run `git merge old-branch` — Git will say \"Already up to date.\""],
        solution: ["git merge old-branch"],
        check: (e) => ranCmd(e, "git merge") && !e.conflict,
      },
    ],
    quiz: [
      {
        q: "What is a 'fast-forward' merge?",
        options: [
          "A merge that skips testing",
          "When the target branch hasn't diverged, so Git just moves its pointer forward with no new commit",
          "A merge that only works on GitHub",
          "A merge that deletes the source branch automatically",
        ],
        answer: 1,
      },
      {
        q: "What makes a merge commit special compared to a normal commit?",
        options: ["It has no message", "It has two (or more) parent commits", "It can't be reverted", "It doesn't get an id"],
        answer: 1,
      },
    ],
  };

  C["2-3"] = {
    id: "2-3",
    title: "Merge Conflicts (and how to survive them)",
    reference: "Handbook: \"Merge Conflicts\" (pp. 34–36).",
    visualization: "graph",
    explanation: {
      intro: `<p>A conflict happens only when <strong>both branches changed the same part of the same
      file</strong> in different ways — Git genuinely can't guess which version you want, so it stops and asks
      you. It marks the disputed spot directly inside the file with <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;
      HEAD</code>, <code>=======</code>, and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; branch-name</code> markers.
      Your job: edit the file to keep what you actually want, remove the markers, stage the file, and
      commit.</p>`,
      steps: [
        { caption: "Two branches both edit the same line of the same file.", action: (e) => { e.run("git init"); e.run("touch config.js"); e.run("git add config.js"); e.run('git commit -m "Initial commit"'); e.run("git branch feature"); e.run('echo "version-A" > config.js'); e.run("git add config.js"); e.run('git commit -m "Set version A on main"'); e.run("git checkout feature"); e.run('echo "version-B" > config.js'); e.run("git add config.js"); e.run('git commit -m "Set version B on feature"'); e.run("git checkout main"); } },
        { caption: "Merging now triggers a conflict — Git can't auto-resolve two different edits to the same content.", action: (e) => e.run("git merge feature") },
        { caption: "You open the file, decide which version (or combination) is correct, and remove the conflict markers.", action: () => {} },
        { caption: "Stage the resolved file and commit — the merge is now complete.", action: (e) => { e.run('echo "version-A-and-B-combined" > config.js'); e.run("git add config.js"); e.run('git commit -m "Merge feature, resolve conflict"'); } },
      ],
    },
    practices: [
      {
        title: "Trigger a conflict",
        goal: "Merge `feature` into `main` and watch Git report a conflict in `config.js`.",
        setup: [
          "git init", "touch config.js", "git add config.js", 'git commit -m "Initial commit"',
          "git branch feature",
          'echo "version-A" > config.js', "git add config.js", 'git commit -m "Set version A on main"',
          "git checkout feature",
          'echo "version-B" > config.js', "git add config.js", 'git commit -m "Set version B on feature"',
          "git checkout main",
        ],
        hints: ["Just run `git merge feature`."],
        solution: ["git merge feature"],
        check: (e) => !!e.conflict,
      },
      {
        title: "Resolve it",
        goal: "A conflict is already waiting for you in `config.js`. Fix the file, stage it, and commit to complete the merge.",
        setup: [
          "git init", "touch config.js", "git add config.js", 'git commit -m "Initial commit"',
          "git branch feature",
          'echo "version-A" > config.js', "git add config.js", 'git commit -m "Set version A on main"',
          "git checkout feature",
          'echo "version-B" > config.js', "git add config.js", 'git commit -m "Set version B on feature"',
          "git checkout main",
          "git merge feature",
        ],
        hints: [
          'Overwrite the file with your resolved content: `echo "resolved" > config.js`',
          "Then `git add config.js` and `git commit -m \"Resolve conflict\"`.",
        ],
        solution: ['echo "resolved" > config.js', "git add config.js", 'git commit -m "Resolve conflict"'],
        check: (e) => { if (e.conflict) return false; const head = e.commit(e.branches.main); return head && head.parents.length === 2; },
      },
      {
        title: "Resolve a second conflict",
        goal: "Same situation, different file — resolve the conflict in `theme.css` the same way.",
        setup: [
          "git init", "touch theme.css", "git add theme.css", 'git commit -m "Initial commit"',
          "git branch feature",
          'echo "dark-theme" > theme.css', "git add theme.css", 'git commit -m "Dark theme on main"',
          "git checkout feature",
          'echo "light-theme" > theme.css', "git add theme.css", 'git commit -m "Light theme on feature"',
          "git checkout main",
          "git merge feature",
        ],
        hints: ['`echo "auto-theme" > theme.css`, then `git add theme.css`, then `git commit -m "Resolve theme conflict"`.'],
        solution: ['echo "auto-theme" > theme.css', "git add theme.css", 'git commit -m "Resolve theme conflict"'],
        check: (e) => { if (e.conflict) return false; const head = e.commit(e.branches.main); return head && head.parents.length === 2; },
      },
      {
        title: "Inspect an active conflict",
        goal: "While the conflict is still unresolved, run `git status` to see the unmerged path Git is warning you about.",
        setup: [
          "git init", "touch config.js", "git add config.js", 'git commit -m "Initial commit"',
          "git branch feature",
          'echo "version-A" > config.js', "git add config.js", 'git commit -m "Set version A on main"',
          "git checkout feature",
          'echo "version-B" > config.js', "git add config.js", 'git commit -m "Set version B on feature"',
          "git checkout main",
          "git merge feature",
        ],
        hints: ["Just run `git status` before resolving anything."],
        solution: ["git status"],
        check: (e) => ranCmd(e, "git status"),
      },
    ],
    quiz: [
      {
        q: "When does Git actually raise a merge conflict?",
        options: [
          "Every single time you run `git merge`",
          "Only when both branches changed the same part of the same file differently",
          "Whenever two branches exist at once",
          "Only when using GitHub, never locally",
        ],
        answer: 1,
      },
      {
        q: "What are the three steps to resolve a conflict?",
        options: [
          "Delete the branch, reclone, try again",
          "Edit the file to the correct content, `git add` it, then commit",
          "Run `git conflict --fix`",
          "Ignore it — Git resolves it automatically after 24 hours",
        ],
        answer: 1,
      },
    ],
  };

  C["2-4"] = {
    id: "2-4",
    title: "Rebasing: A Cleaner History",
    reference: "Handbook: \"Git Rebase\" (pp. 42–44).",
    visualization: "graph",
    explanation: {
      intro: `<p><code>git rebase</code> takes the commits unique to your branch and replays them, one by one,
      on top of another branch's latest commit — as if you'd started your work from there all along. The
      result is a straight, linear history instead of a history full of merge commits.</p>
      <p>Rule of thumb: rebase branches you own and haven't shared yet. Once others are building on your
      branch, prefer merging — rebasing rewrites commit ids, which breaks history for anyone who already
      pulled the old ones.</p>`,
      steps: [
        { caption: "main and feature diverge, each with their own commit.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); e.run("git branch feature"); e.run('echo "main-update" > app.js'); e.run("git add app.js"); e.run('git commit -m "Update on main"'); e.run("git checkout feature"); e.run('echo "feature-update" >> app.js'); e.run("git add app.js"); e.run('git commit -m "Work on feature"'); } },
        { caption: "Run `git rebase main` while on `feature`.", action: (e) => e.run("git rebase main") },
        { caption: "Feature's commit is replayed on top of main's latest commit — same work, brand-new commit id, straight-line history.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "A basic rebase",
        goal: "While on `feature`, rebase it onto `main` so the history becomes a straight line.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git branch feature",
          'echo "main-update" > app.js', "git add app.js", 'git commit -m "Update on main"',
          "git checkout feature",
          'echo "feature-update" >> app.js', "git add app.js", 'git commit -m "Work on feature"',
        ],
        hints: ["Make sure you're on `feature` (check with `git branch`)", "Run `git rebase main`"],
        solution: ["git rebase main"],
        check: (e) => e.currentBranch() === "feature" && e.isAncestor(e.branches.main, e.branches.feature) && e.branches.main !== e.branches.feature,
      },
      {
        title: "Rebase multiple commits",
        goal: "`feature` has two commits of its own — rebase all of them onto the latest `main` in one shot.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git branch feature",
          'echo "main-update" > app.js', "git add app.js", 'git commit -m "Update on main"',
          "git checkout feature",
          "touch a.txt", "git add a.txt", 'git commit -m "Feature step 1"',
          "touch b.txt", "git add b.txt", 'git commit -m "Feature step 2"',
        ],
        hints: ["Still just one command: `git rebase main` — Git replays every commit unique to `feature`."],
        solution: ["git rebase main"],
        check: (e) => {
          if (!e.isAncestor(e.branches.main, e.branches.feature)) return false;
          const head = e.commit(e.branches.feature);
          return head && "a.txt" in head.files && "b.txt" in head.files;
        },
      },
      {
        title: "Confirm the history is linear",
        goal: "After rebasing, verify with `git log` that no commit along `feature`'s chain is a merge commit (none should have two parents).",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git branch feature",
          'echo "main-update" > app.js', "git add app.js", 'git commit -m "Update on main"',
          "git checkout feature",
          'echo "feature-update" >> app.js', "git add app.js", 'git commit -m "Work on feature"',
          "git rebase main",
        ],
        hints: ["Just run `git log` and look at the chain — every commit should have a single parent."],
        solution: ["git log"],
        check: (e) => {
          if (!ranCmd(e, "git log")) return false;
          let id = e.headCommitId();
          while (id) { if (e.commits[id].parents.length > 1) return false; id = e.commits[id].parents[0]; }
          return true;
        },
      },
      {
        title: "Rebase when there's nothing to do",
        goal: "`feature` already contains everything from `main` — rebase it anyway and see Git report it's already up to date.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git checkout -b feature",
          "touch a.txt", "git add a.txt", 'git commit -m "Feature work"',
        ],
        hints: ["Run `git rebase main` — since `feature` is already ahead, nothing needs to move."],
        solution: ["git rebase main"],
        check: (e) => ranCmd(e, "git rebase"),
      },
    ],
    quiz: [
      {
        q: "What does `git rebase main` do while you're on a feature branch?",
        options: [
          "Deletes main",
          "Replays your branch's commits on top of main's latest commit, producing a linear history",
          "Merges main into feature with a merge commit",
          "Renames your branch to main",
        ],
        answer: 1,
      },
      {
        q: "What's the safest rule of thumb for rebasing?",
        options: [
          "Always rebase, never merge",
          "Never rebase, always merge",
          "Rebase branches only you are working on; prefer merging once others depend on your branch",
          "Rebase only on Fridays",
        ],
        answer: 2,
      },
    ],
  };
})();
