/* Module 3 · Undoing Things — fully authored chapter content. */
(function () {
  const C = window.CHAPTER_CONTENT;
  const ranCmd = (e, prefix) => e.history.some((c) => c.trim().toLowerCase().startsWith(prefix));
  const chainLen = (e) => { let n = 0, id = e.headCommitId(); while (id) { n++; id = e.commits[id].parents[0]; } return n; };

  C["3-1"] = {
    id: "3-1",
    title: "git restore & unstaging files",
    reference: "The handbook's \"Undoing Mistakes\" section (pp. 39–41) covers the older checkout-based tricks — `git restore` is the modern, more explicit replacement for exactly the same job.",
    visualization: "workflow",
    explanation: {
      intro: `<p><code>git restore</code> is the tool for the two most common "undo" moments before anything's
      committed:</p>
      <p><code>git restore &lt;file&gt;</code> — throws away uncommitted edits in the working directory,
      snapping the file back to whatever was last committed.<br/>
      <code>git restore --staged &lt;file&gt;</code> — unstages a file without touching its content at all;
      your edits stay right where they are, just no longer queued for the next commit.</p>
      <p>Think of it as two independent undo buttons — one for the working directory, one for the staging
      area — that you can use together or separately.</p>`,
      steps: [
        { caption: "Start with a committed file.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); }, diagramState: "committed" },
        { caption: "Edit it — the working directory now differs from the last commit.", action: (e) => e.run('echo "experimental" > app.js'), diagramState: "workdir" },
        { caption: "Changed your mind? `git restore app.js` snaps it right back to the committed version.", action: (e) => e.run("git restore app.js"), diagramState: "committed" },
        { caption: "Now stage an edit instead...", action: (e) => { e.run('echo "wip" > app.js'); e.run("git add app.js"); }, diagramState: "staged" },
        { caption: "`git restore --staged app.js` unstages it — the edit survives in the working directory.", action: (e) => e.run("git restore --staged app.js"), diagramState: "workdir" },
      ],
    },
    practices: [
      {
        title: "Discard an unwanted edit",
        goal: "Edit `app.js`, then use `git restore` to throw the edit away and get back to the committed version.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', 'echo "oops" > app.js'],
        hints: ["`git restore app.js`"],
        solution: ["git restore app.js"],
        check: (e) => e.workdir["app.js"] === e.lastCommitFiles["app.js"],
      },
      {
        title: "Unstage without losing the edit",
        goal: "A file is staged — unstage it with `git restore --staged`, but keep the edit itself in your working directory.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', 'echo "wip" > app.js', "git add app.js"],
        hints: ["`git restore --staged app.js`"],
        solution: ["git restore --staged app.js"],
        check: (e) => !("app.js" in e.index) && e.workdir["app.js"] !== e.lastCommitFiles["app.js"],
      },
      {
        title: "Fully discard staged and unstaged changes",
        goal: "A file is both edited and staged. Discard everything and get back to a completely clean, committed state — using two `git restore` commands.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', 'echo "wip" > app.js', "git add app.js"],
        hints: ["First `git restore --staged app.js`, then `git restore app.js`."],
        solution: ["git restore --staged app.js", "git restore app.js"],
        check: (e) => !("app.js" in e.index) && e.workdir["app.js"] === e.lastCommitFiles["app.js"],
      },
      {
        title: "Check before and after",
        goal: "Edit `app.js`, run `git status` to see it as modified, restore it, then run `git status` again to confirm the tree is clean.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', 'echo "temp" > app.js'],
        hints: ["`git status`, then `git restore app.js`, then `git status` again."],
        solution: ["git status", "git restore app.js", "git status"],
        check: (e) => {
          const statusCount = e.history.filter((c) => c.trim() === "git status").length;
          return statusCount >= 2 && e.workdir["app.js"] === e.lastCommitFiles["app.js"];
        },
      },
    ],
    quiz: [
      {
        q: "What does `git restore <file>` do?",
        options: ["Deletes the file", "Reverts the working directory copy of the file back to the last commit", "Stages the file", "Renames the file"],
        answer: 1,
      },
      {
        q: "What does `git restore --staged <file>` do differently?",
        options: [
          "It also deletes the working directory changes",
          "It unstages the file but leaves your working directory edits alone",
          "It commits the file immediately",
          "It's identical to plain `git restore`",
        ],
        answer: 1,
      },
    ],
  };

  C["3-2"] = {
    id: "3-2",
    title: "git reset: soft, mixed & hard",
    reference: "Handbook: \"Undoing Mistakes\" (pp. 39–41).",
    visualization: "graph",
    explanation: {
      intro: `<p><code>git reset</code> moves your current branch pointer to a different commit — and how much
      else it touches depends on the mode:</p>
      <p><strong>--soft</strong> — moves the branch pointer only. Your staging area and working directory
      don't change at all, so everything from the "undone" commits reappears as staged changes, ready to
      re-commit differently.<br/>
      <strong>--mixed</strong> (the default) — moves the pointer <em>and</em> clears the staging area, but
      leaves your working directory files untouched.<br/>
      <strong>--hard</strong> — moves the pointer, clears staging, <em>and</em> overwrites your working
      directory to match. This is the only one that can destroy uncommitted work — use it deliberately.</p>
      <p><code>HEAD~1</code> means "one commit before HEAD"; <code>HEAD~2</code> means two commits before, and
      so on.</p>`,
      steps: [
        { caption: "Two commits exist on main.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "First commit"'); e.run('echo "v2" > app.js'); e.run("git add app.js"); e.run('git commit -m "Second commit"'); } },
        { caption: "`git reset --soft HEAD~1` moves the pointer back one commit — the second commit's changes reappear staged.", action: (e) => e.run("git reset --soft HEAD~1") },
        { caption: "Re-commit it however you like — nothing was lost, just uncommitted again.", action: (e) => e.run('git commit -m "Second commit, reworded"') },
        { caption: "`git reset --hard HEAD~1` instead would move the pointer back AND wipe the working directory to match — genuinely destructive.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Soft reset: undo a commit, keep everything staged",
        goal: "You have two commits. Soft-reset back one commit — the second commit's change should reappear staged, ready to re-commit.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "First commit"', 'echo "v2" > app.js', "git add app.js", 'git commit -m "Second commit"'],
        hints: ["`git reset --soft HEAD~1`"],
        solution: ["git reset --soft HEAD~1"],
        check: (e) => chainLen(e) === 1 && "app.js" in e.index && e.index["app.js"] === "v2",
      },
      {
        title: "Mixed reset: the default",
        goal: "Reset back one commit using the default (mixed) mode — the change should land back in your working directory, unstaged.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "First commit"', 'echo "v2" > app.js', "git add app.js", 'git commit -m "Second commit"'],
        hints: ["Just `git reset HEAD~1` — mixed is the default when you don't pass a flag."],
        solution: ["git reset HEAD~1"],
        check: (e) => chainLen(e) === 1 && !("app.js" in e.index) && e.workdir["app.js"] === "v2",
      },
      {
        title: "Hard reset: the destructive one",
        goal: "Reset --hard back one commit and confirm the working directory itself reverts to match — no leftover changes anywhere.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "First commit"', 'echo "v2" > app.js', "git add app.js", 'git commit -m "Second commit"'],
        hints: ["`git reset --hard HEAD~1`"],
        solution: ["git reset --hard HEAD~1"],
        check: (e) => e.workdir["app.js"] !== "v2" && !("app.js" in e.index),
      },
      {
        title: "Jump back two commits at once",
        goal: "Three commits exist. Use `git reset --hard HEAD~2` to land exactly on the first one, skipping the two after it.",
        setup: [
          "git init", "touch a.txt", "git add a.txt", 'git commit -m "Commit A"',
          "touch b.txt", "git add b.txt", 'git commit -m "Commit B"',
          "touch c.txt", "git add c.txt", 'git commit -m "Commit C"',
        ],
        hints: ["`HEAD~2` means two commits before HEAD.", "`git reset --hard HEAD~2`"],
        solution: ["git reset --hard HEAD~2"],
        check: (e) => chainLen(e) === 1 && !("b.txt" in e.lastCommitFiles) && !("c.txt" in e.lastCommitFiles),
      },
    ],
    quiz: [
      {
        q: "Which reset mode leaves your working directory files completely untouched?",
        options: ["--hard", "--soft and --mixed both do", "--mixed only", "None of them"],
        answer: 1,
      },
      {
        q: "Which reset mode can permanently discard uncommitted work?",
        options: ["--soft", "--mixed", "--hard", "All three equally"],
        answer: 2,
      },
      {
        q: "What does `HEAD~1` refer to?",
        options: ["The next commit after HEAD", "The commit one step before HEAD", "The first commit ever made", "A branch name"],
        answer: 1,
      },
    ],
  };

  C["3-3"] = {
    id: "3-3",
    title: "git revert: undoing in public",
    reference: "Handbook: \"Undoing Mistakes\" (pp. 39–41).",
    visualization: "graph",
    explanation: {
      intro: `<p><code>git reset</code> rewrites history by moving pointers backward — great for local, unshared
      work. But once commits are pushed and others may have them, rewriting history causes real problems.</p>
      <p><code>git revert &lt;commit&gt;</code> solves this safely: instead of erasing a commit, it creates a
      brand-new commit that applies the exact opposite change. History keeps growing forward — nothing is
      deleted, nothing is rewritten, and everyone's history stays in sync.</p>`,
      steps: [
        { caption: "Two commits exist — the second one turns out to be a mistake.", action: (e) => { e.run("git init"); e.run("touch config.js"); e.run("git add config.js"); e.run('git commit -m "Initial commit"'); e.run('echo "broken-setting" > config.js'); e.run("git add config.js"); e.run('git commit -m "Bad change"'); } },
        { caption: "Instead of erasing it, `git revert` creates a new commit that undoes exactly what it did.", action: (e) => e.run("git revert HEAD") },
        { caption: "History now shows both the mistake AND the fix — an honest, complete record.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Revert the last commit",
        goal: "A bad change was just committed. Revert it — the file should return to its previous content, via a brand-new commit (not by erasing history).",
        setup: ["git init", "touch config.js", "git add config.js", 'git commit -m "Initial commit"', 'echo "broken" > config.js', "git add config.js", 'git commit -m "Bad change"'],
        hints: ["`git revert HEAD`"],
        solution: ["git revert HEAD"],
        check: (e) => {
          let count = 0, id = e.headCommitId();
          while (id) { count++; id = e.commits[id].parents[0]; }
          return count >= 3 && e.workdir["config.js"] === "";
        },
      },
      {
        title: "Revert an older commit, not the newest one",
        goal: "The bad commit isn't your latest one. Use `git log --oneline` to locate it (it's one step before HEAD), then revert it specifically.",
        setup: [
          "git init", "touch config.js", "git add config.js", 'git commit -m "Initial commit"',
          'echo "broken" > config.js', "git add config.js", 'git commit -m "Bad change"',
          "touch readme.md", "git add readme.md", 'git commit -m "Unrelated later commit"',
        ],
        hints: ["`git log --oneline` to see all three ids and confirm \"Bad change\" is one step before HEAD.", "You can reference it as `HEAD~1`: `git revert HEAD~1`"],
        solution: ["git log --oneline", "git revert HEAD~1"],
        check: (e) => chainLen(e) >= 4 && e.workdir["config.js"] === "" && "readme.md" in e.workdir,
      },
      {
        title: "Confirm history stays forward-only",
        goal: "After reverting, run `git log --oneline` and confirm the original 'mistake' commit is still there — revert never deletes history.",
        setup: ["git init", "touch config.js", "git add config.js", 'git commit -m "Initial commit"', 'echo "broken" > config.js', "git add config.js", 'git commit -m "Bad change"', "git revert HEAD"],
        hints: ["Just run `git log --oneline`."],
        solution: ["git log --oneline"],
        check: (e) => ranCmd(e, "git log") && Object.values(e.commits).some((c) => c.message === "Bad change"),
      },
      {
        title: "Revert a revert",
        goal: "You reverted a commit, but on reflection the original change was actually fine. Revert your own revert commit (using `HEAD`) to bring the change back.",
        setup: [
          "git init", "touch config.js", "git add config.js", 'git commit -m "Initial commit"',
          'echo "actually-fine" > config.js', "git add config.js", 'git commit -m "Debated change"',
          "git revert HEAD",
        ],
        hints: ["The revert commit is now HEAD — revert it too: `git revert HEAD`."],
        solution: ["git revert HEAD"],
        check: (e) => chainLen(e) >= 3 && e.workdir["config.js"] === "actually-fine",
      },
    ],
    quiz: [
      {
        q: "Why prefer `git revert` over `git reset` for a commit that's already been pushed and shared?",
        options: [
          "Revert is faster to type",
          "Revert adds a new undo commit instead of rewriting shared history, so it stays in sync for everyone",
          "Reset doesn't work on pushed commits at all",
          "There's no real difference",
        ],
        answer: 1,
      },
      {
        q: "Does `git revert` delete the original mistaken commit from history?",
        options: ["Yes, it's erased", "No — it stays in history, alongside a new commit that undoes it", "Only if you pass --hard", "Only on GitHub"],
        answer: 1,
      },
    ],
  };

  C["3-4"] = {
    id: "3-4",
    title: "Stashing work in progress",
    reference: "Handbook: \"Git Stash\" (pp. 32–33).",
    visualization: "workflow",
    explanation: {
      intro: `<p>Sometimes you're mid-edit and need to switch branches right now — but your changes aren't ready
      to commit. <code>git stash</code> is the shelf you put unfinished work on: it takes your uncommitted
      changes (staged and unstaged), tucks them away, and gives you back a clean working directory.</p>
      <p>Later, <code>git stash pop</code> brings the most recent stash back and removes it from the shelf;
      <code>git stash apply</code> does the same but keeps a copy on the shelf. <code>git stash list</code>
      shows everything you've shelved.</p>`,
      steps: [
        { caption: "You're mid-edit on a file — not ready to commit yet.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); e.run('echo "half-finished idea" > app.js'); } },
        { caption: "Something urgent comes up. `git stash` shelves the edit and cleans your working directory.", action: (e) => e.run("git stash") },
        { caption: "Working directory is clean again — go handle whatever's urgent, switch branches freely.", action: () => {} },
        { caption: "When you're ready, `git stash pop` brings your half-finished work right back.", action: (e) => e.run("git stash pop") },
      ],
    },
    practices: [
      {
        title: "Shelve your work in progress",
        goal: "You have an uncommitted edit. Stash it and confirm your working directory is clean.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', 'echo "wip" > app.js'],
        hints: ["`git stash`"],
        solution: ["git stash"],
        check: (e) => e.workdir["app.js"] === e.lastCommitFiles["app.js"] && e.stash.length > 0,
      },
      {
        title: "Bring it back",
        goal: "A stash is already waiting. Pop it and get your edit back.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', 'echo "wip" > app.js', "git stash"],
        hints: ["`git stash pop`"],
        solution: ["git stash pop"],
        check: (e) => e.workdir["app.js"] === "wip" && e.stash.length === 0,
      },
      {
        title: "Stash, switch branches, then return",
        goal: "Stash your in-progress edit, switch to a new branch called `hotfix`, then switch back to `main` and pop your stash.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', 'echo "wip" > app.js'],
        hints: ["`git stash`, then `git checkout -b hotfix`, then `git checkout main`, then `git stash pop`."],
        solution: ["git stash", "git checkout -b hotfix", "git checkout main", "git stash pop"],
        check: (e) => !!e.branches.hotfix && e.currentBranch() === "main" && e.workdir["app.js"] === "wip" && e.stash.length === 0,
      },
      {
        title: "Check what's on the shelf",
        goal: "Stash two separate edits (one at a time, on different files) and use `git stash list` to see both entries.",
        setup: ["git init", "touch a.txt", "touch b.txt", "git add .", 'git commit -m "Initial commit"'],
        hints: [
          'Edit and stash `a.txt` first: `echo "x" > a.txt`, `git stash`.',
          'Then edit and stash `b.txt`: `echo "y" > b.txt`, `git stash`.',
          "Then `git stash list`.",
        ],
        solution: ['echo "x" > a.txt', "git stash", 'echo "y" > b.txt', "git stash", "git stash list"],
        check: (e) => e.stash.length >= 2 && ranCmd(e, "git stash list"),
      },
    ],
    quiz: [
      {
        q: "What does `git stash` do?",
        options: [
          "Deletes your uncommitted changes permanently",
          "Shelves your uncommitted changes and restores a clean working directory",
          "Commits your changes with a generic message",
          "Creates a new branch",
        ],
        answer: 1,
      },
      {
        q: "What's the difference between `git stash pop` and `git stash apply`?",
        options: [
          "They're identical",
          "`pop` restores the changes and removes them from the stash list; `apply` restores them but keeps the entry",
          "`apply` only works on GitHub",
          "`pop` only works once per repository",
        ],
        answer: 1,
      },
    ],
  };
})();
