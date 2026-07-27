/* Module 6 · Advanced Git — fully authored chapter content. */
(function () {
  const C = window.CHAPTER_CONTENT;
  const ranCmd = (e, prefix) => e.history.some((c) => c.trim().toLowerCase() === prefix.toLowerCase());
  const ranCmdStarts = (e, prefix) => e.history.some((c) => c.trim().toLowerCase().startsWith(prefix.toLowerCase()));
  const chainLen = (e) => { let n = 0, id = e.headCommitId(); while (id) { n++; id = e.commits[id].parents[0]; } return n; };

  C["6-1"] = {
    id: "6-1",
    title: "Interactive Rebase (squash, reorder, edit)",
    reference: "Handbook: \"Git Rebase\" (pp. 42–44) covers the plain rebase this technique builds on — interactive rebase itself isn't covered there.",
    visualization: "graph",
    explanation: {
      intro: `<p>Real Git has <code>git rebase -i</code>, an "interactive rebase" that opens a list of your
      recent commits and lets you reorder them, squash several into one, reword messages, or drop commits
      entirely, before replaying them.</p>
      <p>This sandbox doesn't simulate the interactive editor, but there's a technique real developers use
      constantly that achieves the most common case — squashing your last few commits into one clean commit —
      using tools you already know: <code>git reset --soft HEAD~N</code> followed by a single fresh
      <code>git commit</code>. The soft reset rewinds the branch pointer N commits but leaves everything from
      those commits sitting staged, ready to be folded into one new commit.</p>`,
      steps: [
        { caption: "Three small commits happened when really this should've been one.", action: (e) => { e.run("git init"); e.run("touch a.txt"); e.run("git add a.txt"); e.run('git commit -m "Start feature"'); e.run("touch b.txt"); e.run("git add b.txt"); e.run('git commit -m "wip"'); e.run("touch c.txt"); e.run("git add c.txt"); e.run('git commit -m "wip again"'); } },
        { caption: "`git reset --soft HEAD~2` rewinds two commits — their changes reappear staged, not lost.", action: (e) => e.run("git reset --soft HEAD~2") },
        { caption: "One fresh commit folds everything into a single, clean entry in history.", action: (e) => e.run('git commit -m "Add feature files"') },
        { caption: "Same end result as an interactive squash — three messy commits became one meaningful one.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Squash your last two commits",
        goal: "Three commits exist. Squash the last two into one, using `git reset --soft HEAD~2` followed by a single new commit.",
        setup: ["git init", "touch a.txt", "git add a.txt", 'git commit -m "A"', "touch b.txt", "git add b.txt", 'git commit -m "B"', "touch c.txt", "git add c.txt", 'git commit -m "C"'],
        hints: ["`git reset --soft HEAD~2`, then `git commit -m \"B and C combined\"`."],
        solution: ["git reset --soft HEAD~2", 'git commit -m "B and C combined"'],
        check: (e) => {
          const h = e.commit(e.headCommitId());
          return chainLen(e) === 2 && h && "a.txt" in h.files && "b.txt" in h.files && "c.txt" in h.files;
        },
      },
      {
        title: "Squash three commits into one",
        goal: "Four commits exist. Squash the last three into a single commit, leaving just two commits total.",
        setup: [
          "git init", "touch a.txt", "git add a.txt", 'git commit -m "A"',
          "touch b.txt", "git add b.txt", 'git commit -m "B"',
          "touch c.txt", "git add c.txt", 'git commit -m "C"',
          "touch d.txt", "git add d.txt", 'git commit -m "D"',
        ],
        hints: ["`git reset --soft HEAD~3`, then commit once."],
        solution: ["git reset --soft HEAD~3", 'git commit -m "B, C and D combined"'],
        check: (e) => {
          const h = e.commit(e.headCommitId());
          return chainLen(e) === 2 && h && ["a.txt", "b.txt", "c.txt", "d.txt"].every((f) => f in h.files);
        },
      },
      {
        title: "Reword your last commit's message",
        goal: 'Two commits exist. Rewrite the last commit\'s message to exactly "Add authentication middleware" without changing which files it touched.',
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "First commit"', "touch auth.js", "git add auth.js", 'git commit -m "wip auth stuff"'],
        hints: ["`git reset --soft HEAD~1`, then `git commit -m \"Add authentication middleware\"` — same technique as squashing, just with N=1."],
        solution: ["git reset --soft HEAD~1", 'git commit -m "Add authentication middleware"'],
        check: (e) => {
          const h = e.commit(e.headCommitId());
          return chainLen(e) === 2 && h && h.message === "Add authentication middleware" && "auth.js" in h.files;
        },
      },
      {
        title: "Confirm the squash actually reduced the history",
        goal: "The last three of four commits are already squashed for you. Run `git log --oneline` and confirm only two commits remain.",
        setup: [
          "git init", "touch a.txt", "git add a.txt", 'git commit -m "A"',
          "touch b.txt", "git add b.txt", 'git commit -m "B"',
          "touch c.txt", "git add c.txt", 'git commit -m "C"',
          "git reset --soft HEAD~2", 'git commit -m "B and C combined"',
        ],
        hints: ["Just run `git log --oneline`."],
        solution: ["git log --oneline"],
        check: (e) => ranCmd(e, "git log --oneline") && chainLen(e) === 2,
      },
    ],
    quiz: [
      {
        q: "What can `git rebase -i` do that a plain `git rebase` can't?",
        options: [
          "Nothing, they're identical",
          "Reorder, squash, reword, or drop individual commits before replaying them",
          "Delete a remote repository",
          "Merge two unrelated repositories",
        ],
        answer: 1,
      },
      {
        q: "Why does `git reset --soft HEAD~N` followed by one commit effectively squash N commits?",
        options: [
          "It doesn't — it deletes them",
          "The soft reset rewinds the pointer but leaves those commits' changes staged, so one new commit captures all of them together",
          "It only works with exactly 2 commits",
          "It requires an internet connection",
        ],
        answer: 1,
      },
      {
        q: "Is it safe to squash commits that you've already pushed and that a teammate has built on top of?",
        options: [
          "Yes, always",
          "Generally no — like any history rewrite, it changes commit ids and can conflict with what others already have",
          "Only on Fridays",
          "Squashing never changes commit ids",
        ],
        answer: 1,
      },
    ],
  };

  C["6-2"] = {
    id: "6-2",
    title: "Cherry-picking Commits",
    reference: "Not covered in the companion handbook — this one's beyond its beginner scope, though it builds directly on the merging and history concepts it does teach.",
    visualization: "graph",
    explanation: {
      intro: `<p><code>git cherry-pick &lt;commit&gt;</code> takes one specific commit from anywhere in your
      repository and replays just that commit's own change onto your current branch — without bringing along
      anything else from wherever it came from.</p>
      <p>Compare that to merge (brings an entire branch's history) or rebase (replays a whole sequence).
      Cherry-pick is the scalpel: perfect for grabbing a single bugfix out of a branch that also has a bunch
      of unrelated, unfinished work you don't want yet.</p>`,
      steps: [
        { caption: "A hotfix branch has exactly one small, urgent fix.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); e.run("git checkout -b hotfix"); e.run("touch fix.js"); e.run("git add fix.js"); e.run('git commit -m "Fix critical bug"'); } },
        { caption: "Back on main, `git cherry-pick hotfix` grabs just that fix — by branch name, since it's the tip.", action: (e) => { e.run("git checkout main"); e.run("git cherry-pick hotfix"); } },
        { caption: "main now has the fix, as a brand-new commit — hotfix's history was never merged in.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Cherry-pick a fix from another branch",
        goal: "A `hotfix` branch has one commit with a critical fix. While on `main`, cherry-pick it by referencing the branch name directly.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git checkout -b hotfix", "touch fix.js", "git add fix.js", 'git commit -m "Fix critical bug"', "git checkout main"],
        hints: ["A branch name always refers to its tip commit — `git cherry-pick hotfix`."],
        solution: ["git cherry-pick hotfix"],
        check: (e) => {
          const h = e.commit(e.branches.main);
          return e.currentBranch() === "main" && h && "fix.js" in h.files && e.branches.main !== e.branches.hotfix;
        },
      },
      {
        title: "Cherry-pick isolates just one commit's own change",
        goal: "`feature` has two commits: an unrelated setup commit, then a wanted fix. Cherry-pick only the latest one onto `main` — the unrelated file should NOT come along.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git checkout -b feature",
          "touch unrelated.txt", "git add unrelated.txt", 'git commit -m "Unrelated setup work"',
          "touch fix.txt", "git add fix.txt", 'git commit -m "The actual fix"',
          "git checkout main",
        ],
        hints: ["`git cherry-pick feature` — cherry-pick only ever applies a commit's OWN diff from its parent, so the earlier unrelated commit is naturally excluded."],
        solution: ["git cherry-pick feature"],
        check: (e) => { const h = e.commit(e.branches.main); return !!h && "fix.txt" in h.files && !("unrelated.txt" in h.files); },
      },
      {
        title: "Cherry-pick using a tag",
        goal: "A commit on a `release` branch is tagged `checkpoint`. From `main`, cherry-pick it using the tag name instead of the branch name.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git checkout -b release", "touch feature.txt", "git add feature.txt", 'git commit -m "Release feature"', "git tag checkpoint",
          "git checkout main",
        ],
        hints: ["Tags work as references too: `git cherry-pick checkpoint`."],
        solution: ["git cherry-pick checkpoint"],
        check: (e) => { const h = e.commit(e.branches.main); return !!h && "feature.txt" in h.files; },
      },
      {
        title: "Confirm it's a distinct new commit",
        goal: "After cherry-picking from `hotfix` onto `main`, run `git log` and notice `main` now has its own commit id for that change — cherry-pick copies the change, not the original commit itself.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git checkout -b hotfix", "touch fix.js", "git add fix.js", 'git commit -m "Fix critical bug"', "git checkout main", "git cherry-pick hotfix"],
        hints: ["Just run `git log`."],
        solution: ["git log"],
        check: (e) => ranCmdStarts(e, "git log") && e.branches.main !== e.branches.hotfix,
      },
    ],
    quiz: [
      {
        q: "What does `git cherry-pick <commit>` do?",
        options: [
          "Merges an entire branch",
          "Applies one specific commit's change onto your current branch, as a new commit",
          "Deletes a commit",
          "Renames a branch",
        ],
        answer: 1,
      },
      {
        q: "If a branch has 5 commits and you cherry-pick only its 3rd one, what comes along with it?",
        options: [
          "All 5 commits",
          "Just that commit's own changes relative to its parent — nothing from the other 4",
          "Nothing, cherry-pick always fails on non-tip commits",
          "Only the commit message, no file changes",
        ],
        answer: 1,
      },
    ],
  };

  C["6-3"] = {
    id: "6-3",
    title: "Git Hooks",
    reference: "Not covered in the companion handbook — hooks are a level past its beginner scope.",
    visualization: "graph",
    explanation: {
      intro: `<p>Git hooks are scripts that Git runs automatically at specific points in its workflow — a
      <code>pre-commit</code> hook runs right before a commit is created, a <code>commit-msg</code> hook runs
      after you write a message but before the commit is finalized, and a <code>pre-push</code> hook runs
      before anything is uploaded to a remote. They live as plain executable scripts inside
      <code>.git/hooks/</code>.</p>
      <p>The superpower: if a hook script exits with a non-zero status, Git aborts the action. That's how
      teams automatically block commits with linting errors, or pushes with failing tests, without anyone
      having to remember to run a check by hand.</p>`,
      steps: [
        { caption: "A repository has a habit of accidentally committing debug leftovers.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); } },
        { caption: "A pre-commit hook script can scan staged files and reject the commit if it finds something like a stray TODO or console.log.", action: () => {} },
        { caption: "If the hook exits non-zero, Git stops — the commit never happens until the issue's fixed.", action: () => {} },
        { caption: "No one has to remember to check manually — the safety net runs on every single commit, automatically.", action: () => {} },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Write a pre-commit hook that blocks TODOs",
        goal: 'Write a `.git/hooks/pre-commit` shell script that searches staged files for the text "TODO" and exits with a non-zero status (aborting the commit) if it finds one.',
        filename: ".git/hooks/pre-commit",
        starterContent: "#!/bin/sh\n# This hook runs before every commit.\n# TODO: search staged files for the word TODO, and block the commit if found.\n",
        hints: [
          "Use `git diff --cached` to look at staged changes.",
          "Pipe it through `grep TODO`, and `exit 1` if grep finds a match.",
        ],
        solution: '#!/bin/sh\nif git diff --cached | grep -q "TODO"; then\n  echo "Commit rejected: staged changes contain a TODO."\n  exit 1\nfi\nexit 0\n',
        check: (content) => /grep/i.test(content) && /TODO/.test(content) && /exit\s+1/.test(content),
      },
      {
        type: "file-edit",
        title: "Write a commit-msg hook enforcing a format",
        goal: "Write a `.git/hooks/commit-msg` script that rejects any commit message shorter than 10 characters.",
        filename: ".git/hooks/commit-msg",
        starterContent: "#!/bin/sh\n# $1 is the path to a temp file containing the commit message.\n",
        hints: [
          "Read the message with something like `MSG=$(cat \"$1\")`.",
          "Check its length, e.g. with `${#MSG}`, and `exit 1` if it's too short.",
        ],
        solution: '#!/bin/sh\nMSG=$(cat "$1")\nif [ ${#MSG} -lt 10 ]; then\n  echo "Commit message too short."\n  exit 1\nfi\n',
        check: (content) => /\$1/.test(content) && /exit\s+1/.test(content) && /(length|#MSG|<\s*10|-lt)/i.test(content),
      },
      {
        type: "file-edit",
        title: "Write a pre-push hook that runs tests",
        goal: "Write a `.git/hooks/pre-push` script that runs a test command and blocks the push if the tests fail.",
        filename: ".git/hooks/pre-push",
        starterContent: "#!/bin/sh\n# This hook runs before `git push` uploads anything.\n",
        hints: ["Run your test command, e.g. `npm test`.", "Check its exit code and `exit 1` to block the push if it's non-zero."],
        solution: '#!/bin/sh\nnpm test\nif [ $? -ne 0 ]; then\n  echo "Tests failed — push blocked."\n  exit 1\nfi\n',
        check: (content) => /(npm test|test)/i.test(content) && /exit\s+1/.test(content),
      },
      {
        type: "file-edit",
        title: "Explain what makes a hook actually block an action",
        goal: "In a few words, write down the ONE thing every one of these hook scripts must do to actually stop Git from proceeding.",
        filename: "notes.txt",
        starterContent: "",
        hints: ["Think about exit codes — what does a script return to signal failure?"],
        solution: "Exit with a non-zero status code (e.g. `exit 1`) — that's the only thing Git checks to decide whether to abort.",
        check: (content) => /exit/i.test(content) && /(non.?zero|1\b|fail)/i.test(content),
      },
    ],
    quiz: [
      {
        q: "Where do Git hook scripts live in a repository?",
        options: [".github/hooks/", ".git/hooks/", "hooks.config.js", "package.json"],
        answer: 1,
      },
      {
        q: "How does a hook actually stop Git from proceeding (e.g. blocking a commit)?",
        options: [
          "It can't — hooks are informational only",
          "By exiting with a non-zero status code",
          "By deleting the .git folder",
          "By sending an email to Git's servers",
        ],
        answer: 1,
      },
      {
        q: "Which hook would you use to block a push when tests are failing?",
        options: ["pre-commit", "commit-msg", "pre-push", "post-merge"],
        answer: 2,
      },
    ],
  };

  C["6-4"] = {
    id: "6-4",
    title: "Submodules & Subtrees",
    reference: "Not covered in the companion handbook — this is genuinely beyond-the-crash-course material.",
    visualization: "graph",
    explanation: {
      intro: `<p>Sometimes a project needs to include another entire Git repository inside it — a shared
      library, say. Two tools solve this differently:</p>
      <p><strong>Submodules</strong> (<code>git submodule add &lt;url&gt; &lt;path&gt;</code>) keep the
      embedded project as its own separate repository, just linked in at a specific commit. Your repo only
      stores a pointer to it, not its full history.</p>
      <p><strong>Subtrees</strong> (<code>git subtree add --prefix=&lt;path&gt; &lt;repo&gt; &lt;branch&gt;</code>)
      instead copy the other project's files directly into your repository's own history — no separate
      repository to manage, but your repo grows to include all of it.</p>`,
      steps: [
        { caption: "A project needs a shared UI library from another repository.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); } },
        { caption: "`git submodule add <url> <path>` links it in as a pointer to that exact commit, without merging its history in.", action: (e) => e.run("git submodule add https://example.com/ui-lib.git libs/ui-lib") },
        { caption: "`git submodule status` shows every linked submodule and which commit it's pinned to.", action: (e) => e.run("git submodule status") },
        { caption: "A subtree, by contrast, would copy the library's files directly into this repo's own commit history instead.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Add a submodule",
        goal: "Link in a shared library as a submodule at `libs/ui-lib`, pointing at `https://example.com/ui-lib.git`.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["`git submodule add https://example.com/ui-lib.git libs/ui-lib`"],
        solution: ["git submodule add https://example.com/ui-lib.git libs/ui-lib"],
        check: (e) => !!(e.submodules && e.submodules["libs/ui-lib"]),
      },
      {
        title: "Check submodule status",
        goal: "A submodule is already registered. Run `git submodule status` to see it listed.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git submodule add https://example.com/ui-lib.git libs/ui-lib"],
        hints: ["`git submodule status`"],
        solution: ["git submodule status"],
        check: (e) => ranCmd(e, "git submodule status"),
      },
      {
        title: "Add a second submodule",
        goal: "Link in a second library, `https://example.com/icons.git`, at path `libs/icons` — you should now have two submodules registered.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git submodule add https://example.com/ui-lib.git libs/ui-lib"],
        hints: ["`git submodule add https://example.com/icons.git libs/icons`"],
        solution: ["git submodule add https://example.com/icons.git libs/icons"],
        check: (e) => e.submodules && Object.keys(e.submodules).length >= 2,
      },
      {
        type: "file-edit",
        title: "Recall the subtree command",
        goal: "Write the `git subtree add` command that would copy a library's `main` branch from `https://example.com/ui-lib.git` into this repo at `libs/ui-lib`, squashing its history into one commit.",
        filename: "command.txt",
        starterContent: "",
        hints: ["Shape: `git subtree add --prefix=<path> <repo-url> <branch> --squash`"],
        solution: "git subtree add --prefix=libs/ui-lib https://example.com/ui-lib.git main --squash",
        check: (content) => /git subtree add/.test(content) && /--prefix=/.test(content) && /main/.test(content),
      },
    ],
    quiz: [
      {
        q: "What does a Git submodule actually store in the parent repository?",
        options: [
          "A full copy of the other repository's entire history",
          "A pointer to a specific commit in the other, separate repository",
          "Nothing — submodules don't store anything",
          "A compiled binary",
        ],
        answer: 1,
      },
      {
        q: "How does a subtree differ from a submodule?",
        options: [
          "They're identical",
          "A subtree copies the other project's files directly into your own history, instead of linking to a separate repo",
          "Subtrees only work on GitHub",
          "Subtrees can't be updated",
        ],
        answer: 1,
      },
    ],
  };

  C["6-5"] = {
    id: "6-5",
    title: "Tags & Releases",
    reference: "Handbook: \"Git Tags\" (pp. 45–46).",
    visualization: "graph",
    explanation: {
      intro: `<p>A tag is a permanent, named pointer to one specific commit — unlike a branch, it never moves.
      Tags are how you mark meaningful points in history, most commonly release versions: <code>v1.0</code>,
      <code>v2.1.3</code>, and so on.</p>
      <p><code>git tag &lt;name&gt;</code> tags whatever commit you currently have checked out.
      <code>git tag</code> alone lists every tag in the repository.</p>`,
      steps: [
        { caption: "A project reaches a stable point worth marking.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Stable release candidate"'); } },
        { caption: "`git tag v1.0` marks this exact commit permanently as version 1.0.", action: (e) => e.run("git tag v1.0") },
        { caption: "Work continues with new commits — the tag stays fixed on that one commit, never moving with the branch.", action: (e) => { e.run("touch feature.js"); e.run("git add feature.js"); e.run('git commit -m "Start v1.1 work"'); } },
        { caption: "`git tag` lists every marker you've placed, letting you jump back to any release instantly.", action: (e) => e.run("git tag") },
      ],
    },
    practices: [
      {
        title: "Tag the current commit",
        goal: 'Tag your current commit as "v1.0".',
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ['`git tag v1.0`'],
        solution: ["git tag v1.0"],
        check: (e) => e.tags["v1.0"] === e.headCommitId(),
      },
      {
        title: "List your tags",
        goal: "Two tags already exist. Run `git tag` to list all of them.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git tag v1.0", "touch b.js", "git add b.js", 'git commit -m "More work"', "git tag v1.1"],
        hints: ["`git tag` with no arguments lists everything."],
        solution: ["git tag"],
        check: (e) => ranCmd(e, "git tag") && Object.keys(e.tags).length >= 2,
      },
      {
        title: "Tag an older commit, not the latest one",
        goal: 'A `snapshot` branch marks your very first commit. Check it out, then tag that commit "v0.1" — since `git tag` always tags whatever is currently checked out.',
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "First commit"', "git branch snapshot", "touch b.js", "git add b.js", 'git commit -m "Second commit"'],
        hints: ["`git checkout snapshot` first (moves you to the first commit), then `git tag v0.1`."],
        solution: ["git checkout snapshot", "git tag v0.1"],
        check: (e) => {
          const id = e.tags["v0.1"];
          return !!id && e.commits[id] && e.commits[id].parents.length === 0;
        },
      },
      {
        title: "Multiple releases over time",
        goal: 'Tag the current commit "v1.0", make one more commit, then tag that one "v1.1" — end with both tags present.',
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ['`git tag v1.0`, then `touch b.js`, `git add b.js`, `git commit -m "next"`, then `git tag v1.1`.'],
        solution: ["git tag v1.0", "touch b.js", "git add b.js", 'git commit -m "next"', "git tag v1.1"],
        check: (e) => !!e.tags["v1.0"] && !!e.tags["v1.1"] && e.tags["v1.0"] !== e.tags["v1.1"],
      },
    ],
    quiz: [
      {
        q: "How is a tag different from a branch?",
        options: [
          "There's no difference",
          "A tag is a fixed pointer to one commit forever; a branch pointer keeps moving as you commit",
          "Tags can only be created on GitHub",
          "Branches can't be deleted, tags can",
        ],
        answer: 1,
      },
      {
        q: "What commit does `git tag v1.0` mark?",
        options: ["The very first commit ever made", "Whatever commit is currently checked out (HEAD)", "A random commit", "The most recent tag"],
        answer: 1,
      },
    ],
  };

  C["6-6"] = {
    id: "6-6",
    title: "Git Internals: objects, blobs, trees, refs",
    reference: "Handbook: \"Git History\" (pp. 37–38) — the internals themselves go a layer deeper than the handbook covers.",
    visualization: "graph",
    explanation: {
      intro: `<p>Every commit id you've been looking at — those short random-looking strings — isn't a
      sequential number. It's a content hash: Git looks at a commit's content (its snapshot, message, parent,
      author) and derives an id directly from it. Two commits with identical content anywhere would get the
      identical id.</p>
      <p>This is why commit ids look nothing like "commit #47" — they're addresses computed from content
      itself, which is also why they're unpredictable and can't be guessed in advance. <code>git show</code>
      lets you inspect exactly what's stored inside any one of them: its message, its parent(s), and the files
      it captured.</p>`,
      steps: [
        { caption: "Two commits exist, each with their own generated id.", action: (e) => { e.run("git init"); e.run("touch a.txt"); e.run("git add a.txt"); e.run('git commit -m "First"'); e.run("touch b.txt"); e.run("git add b.txt"); e.run('git commit -m "Second"'); } },
        { caption: "`git show HEAD` reveals exactly what's inside the current commit object.", action: (e) => e.run("git show HEAD") },
        { caption: "`git show HEAD~1` reaches back and inspects the previous commit the same way.", action: (e) => e.run("git show HEAD~1") },
        { caption: "Notice each commit stores its parent's id directly — that chain of pointers IS your project's history.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Inspect the current commit",
        goal: "Use `git show` to inspect the details of your current HEAD commit.",
        setup: ["git init", "touch a.txt", "git add a.txt", 'git commit -m "First"'],
        hints: ["Just `git show` (defaults to HEAD)."],
        solution: ["git show"],
        check: (e) => ranCmdStarts(e, "git show"),
      },
      {
        title: "Inspect an earlier commit directly",
        goal: "Two commits exist. Use `git show HEAD~1` to inspect the FIRST one specifically, without checking it out.",
        setup: ["git init", "touch a.txt", "git add a.txt", 'git commit -m "First"', "touch b.txt", "git add b.txt", 'git commit -m "Second"'],
        hints: ["`git show HEAD~1`"],
        solution: ["git show HEAD~1"],
        check: (e) => ranCmd(e, "git show HEAD~1"),
      },
      {
        title: "See that a tag points at the same object",
        goal: 'A commit is tagged "v1.0". Use `git show v1.0` to confirm the tag reveals the exact same commit details as the commit itself.',
        setup: ["git init", "touch a.txt", "git add a.txt", 'git commit -m "First"', "git tag v1.0"],
        hints: ["`git show v1.0` — a tag name works as a reference, same as a branch name or HEAD."],
        solution: ["git show v1.0"],
        check: (e) => ranCmd(e, "git show v1.0"),
      },
      {
        title: "Trace the parent chain",
        goal: "Make three commits, then use `git log` to see each one listed — notice every commit (except the very first) has a parent that's also just another commit id.",
        setup: ["git init", "touch a.txt", "git add a.txt", 'git commit -m "First"', "touch b.txt", "git add b.txt", 'git commit -m "Second"', "touch c.txt", "git add c.txt", 'git commit -m "Third"'],
        hints: ["Just run `git log`."],
        solution: ["git log"],
        check: (e) => ranCmdStarts(e, "git log") && chainLen(e) === 3,
      },
    ],
    quiz: [
      {
        q: "What determines a commit's id in Git?",
        options: [
          "A sequential counter, like #1, #2, #3",
          "A hash derived from the commit's own content (snapshot, message, parent, author)",
          "The current date and time only",
          "Whatever the user types in as the id",
        ],
        answer: 1,
      },
      {
        q: "What does `git show <ref>` let you do?",
        options: [
          "Delete a commit",
          "Inspect the details stored inside a specific commit object, without checking it out",
          "Rename a branch",
          "Push to a remote",
        ],
        answer: 1,
      },
    ],
  };

  C["6-7"] = {
    id: "6-7",
    title: "git bisect: hunting down bugs",
    reference: "Not covered in the companion handbook — this is genuinely beyond-the-crash-course material.",
    visualization: "graph",
    explanation: {
      intro: `<p>Say a bug exists somewhere in the last 50 commits, but you don't know which one introduced it.
      Checking each commit one at a time could take forever. <code>git bisect</code> automates a binary
      search instead: you tell it one commit you know is <em>bad</em> (the bug is present) and one you know is
      <em>good</em> (no bug), and it checks out commits in between for you to test, narrowing the range in
      half each time until it pinpoints the exact commit that broke things.</p>`,
      steps: [
        { caption: "A bug exists somewhere between an old known-good point and the current broken tip.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Known good"'); e.run("git branch checkpoint"); e.run("touch b.js"); e.run("git add b.js"); e.run('git commit -m "Change 2"'); e.run("touch c.js"); e.run("git add c.js"); e.run('git commit -m "Change 3 (introduces the bug)"'); } },
        { caption: "`git bisect start` begins the search.", action: (e) => e.run("git bisect start") },
        { caption: "Mark the current tip as bad — the bug is present right now.", action: (e) => e.run("git bisect bad") },
        { caption: "Check out the known-good checkpoint and mark it good — Git now has both boundaries.", action: (e) => { e.run("git checkout checkpoint"); e.run("git bisect good"); } },
        { caption: "Git automatically checks out a commit halfway between them for you to test next.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Start a bisect session",
        goal: "Begin a bisect search.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Known good"', "touch b.js", "git add b.js", 'git commit -m "Bug introduced"'],
        hints: ["`git bisect start`"],
        solution: ["git bisect start"],
        check: (e) => !!(e.bisect && e.bisect.active),
      },
      {
        title: "Mark the current tip as bad",
        goal: "A bisect session is running. The bug is present right now — mark the current commit as bad.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Known good"', "touch b.js", "git add b.js", 'git commit -m "Bug introduced"', "git bisect start"],
        hints: ["`git bisect bad` (with no argument, it marks whatever's currently checked out)."],
        solution: ["git bisect bad"],
        check: (e) => !!(e.bisect && e.bisect.bad),
      },
      {
        title: "Provide a known-good boundary and let Git narrow it down",
        goal: 'A `checkpoint` branch marks an old commit known to be bug-free. Check it out, mark it good, and watch Git check out a candidate commit to test next.',
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Known good"', "git branch checkpoint",
          "touch b.js", "git add b.js", 'git commit -m "Change 2"',
          "touch c.js", "git add c.js", 'git commit -m "Change 3"',
          "git bisect start", "git bisect bad",
        ],
        hints: ["`git checkout checkpoint`, then `git bisect good`."],
        solution: ["git checkout checkpoint", "git bisect good"],
        check: (e) => !!(e.bisect && e.bisect.good),
      },
      {
        title: "Finish and return to normal work",
        goal: "A bisect search is mid-way through narrowing things down. Stop it and return to a normal branch with `git bisect reset`.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Known good"', "git branch checkpoint",
          "touch b.js", "git add b.js", 'git commit -m "Change 2"',
          "touch c.js", "git add c.js", 'git commit -m "Change 3"',
          "git bisect start", "git bisect bad", "git checkout checkpoint", "git bisect good",
        ],
        hints: ["`git bisect reset`"],
        solution: ["git bisect reset"],
        check: (e) => e.bisect === null && !!e.currentBranch(),
      },
    ],
    quiz: [
      {
        q: "What does `git bisect` automate?",
        options: [
          "Merging branches",
          "A binary search through commit history to find exactly which commit introduced a bug",
          "Writing commit messages",
          "Deleting old branches",
        ],
        answer: 1,
      },
      {
        q: "What two pieces of information does `git bisect` need to start narrowing things down?",
        options: [
          "A username and password",
          "One commit known to be bad, and one commit known to be good",
          "The exact line number of the bug",
          "Nothing — it figures it out automatically",
        ],
        answer: 1,
      },
    ],
  };

  C["6-8"] = {
    id: "6-8",
    title: "Worktrees",
    reference: "Not covered in the companion handbook — this is genuinely beyond-the-crash-course material.",
    visualization: "graph",
    explanation: {
      intro: `<p>Normally, checking out a different branch changes the files on disk in your one working
      directory — you can only "look at" one branch at a time. <code>git worktree add &lt;path&gt;
      &lt;branch&gt;</code> instead gives you a second, independent working directory for another branch,
      backed by the exact same repository and history.</p>
      <p>That means you can have your feature branch open in one folder and urgently check out <code>main</code>
      in another folder at the same time — no stashing, no switching, no losing your place.</p>`,
      steps: [
        { caption: "You're deep in feature work and an urgent hotfix comes in.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); e.run("git branch hotfix"); } },
        { caption: "Instead of stashing and switching, add a second worktree for the hotfix branch.", action: (e) => e.run("git worktree add ../hotfix-wt hotfix") },
        { caption: "Now two independent folders exist, each checked out to a different branch of the SAME repository.", action: () => {} },
        { caption: "`git worktree list` shows every extra working directory currently attached.", action: (e) => e.run("git worktree list") },
      ],
    },
    practices: [
      {
        title: "Add a worktree for another branch",
        goal: "A `hotfix` branch exists. Add a worktree for it at `../hotfix-wt`.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git branch hotfix"],
        hints: ["`git worktree add ../hotfix-wt hotfix`"],
        solution: ["git worktree add ../hotfix-wt hotfix"],
        check: (e) => !!(e.worktrees && e.worktrees["../hotfix-wt"] && e.worktrees["../hotfix-wt"].branch === "hotfix"),
      },
      {
        title: "List your worktrees",
        goal: "A worktree is already set up. Run `git worktree list` to see it.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git branch hotfix", "git worktree add ../hotfix-wt hotfix"],
        hints: ["`git worktree list`"],
        solution: ["git worktree list"],
        check: (e) => ranCmd(e, "git worktree list"),
      },
      {
        title: "Add a second worktree",
        goal: "Add another worktree, this time for a new branch `experiment`, at path `../experiment-wt`.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git branch hotfix", "git worktree add ../hotfix-wt hotfix", "git checkout -b experiment", "git checkout main"],
        hints: ["`git worktree add ../experiment-wt experiment`"],
        solution: ["git worktree add ../experiment-wt experiment"],
        check: (e) => e.worktrees && Object.keys(e.worktrees).length >= 2,
      },
      {
        title: "Remove a worktree when you're done",
        goal: "Remove the `../hotfix-wt` worktree once the hotfix is finished.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git branch hotfix", "git worktree add ../hotfix-wt hotfix"],
        hints: ["`git worktree remove ../hotfix-wt`"],
        solution: ["git worktree remove ../hotfix-wt"],
        check: (e) => !e.worktrees || !e.worktrees["../hotfix-wt"],
      },
    ],
    quiz: [
      {
        q: "What problem does `git worktree` solve?",
        options: [
          "It lets you have multiple independent working directories for different branches of the same repository, at the same time",
          "It compresses your repository to save space",
          "It merges branches automatically",
          "It's a GitHub-only feature",
        ],
        answer: 0,
      },
      {
        q: "Without worktrees, what do you normally have to do to work on a different branch?",
        options: [
          "Nothing, branches are all visible at once by default",
          "Check out that branch, which changes the files in your one working directory",
          "Clone the entire repository again every time",
          "Create a new GitHub account",
        ],
        answer: 1,
      },
    ],
  };
})();
