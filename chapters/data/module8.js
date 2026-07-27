/* Module 8 · Mastery & Best Practices — fully authored chapter content. */
(function () {
  const C = window.CHAPTER_CONTENT;

  function isDecentSubjectLine(text) {
    const line = (text || "").trim().split("\n")[0].trim();
    if (line.length < 10 || line.length > 72) return false;
    if (/^(update|updates|fix|fixes|change|changes|wip|stuff|misc|test|blah|commit)\.?$/i.test(line)) return false;
    return true;
  }

  C["8-1"] = {
    id: "8-1",
    title: "Writing Great Commit Messages",
    reference: "Handbook: \"Git Best Practices\" (pp. 63–65).",
    visualization: "graph",
    explanation: {
      intro: `<p>A commit message is a note to your future self and to everyone else who will ever read this
      history — including you, six months from now, with no memory of why you made this change. "fix stuff" and
      "updates" tell that future reader nothing. A good subject line is short (under ~72 characters), specific,
      and describes <em>what changed and why</em>, not just "I edited a file."</p>
      <p>A common convention: write the subject line as if finishing the sentence "If applied, this commit
      will…" — "Fix login failure for special-character passwords," not "Fixed a bug."</p>`,
      steps: [
        { caption: "Two commits, both with vague, unhelpful messages.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "stuff"'); e.run('echo "v2" > app.js'); e.run("git add app.js"); e.run('git commit -m "fix"'); } },
        { caption: "Six months later, nobody — including the author — can tell what either commit actually did.", action: () => {} },
        { caption: "Compare that to specific, descriptive messages that explain the change and its reason.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Add input validation to signup form"'); e.run('echo "v2" > app.js'); e.run("git add app.js"); e.run('git commit -m "Fix crash when signup form is submitted empty"'); } },
        { caption: "Same two changes — but now the history itself is documentation.", action: () => {} },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "A bug fix",
        goal: "You just fixed a bug where users with special characters in their password couldn't log in. Write a specific commit message for this fix.",
        filename: "commit message",
        starterContent: "",
        hints: ["Name what broke and what you fixed — mention login or password specifically.", 'Something like: "Fix login failure for passwords containing special characters"'],
        solution: "Fix login failure for passwords containing special characters",
        check: (content) => isDecentSubjectLine(content) && /login|password|auth/i.test(content),
      },
      {
        type: "file-edit",
        title: "A new feature",
        goal: "You added dark mode support to the settings page. Write a commit message for this new feature.",
        filename: "commit message",
        starterContent: "",
        hints: ['Something like: "Add dark mode toggle to settings page"'],
        solution: "Add dark mode toggle to settings page",
        check: (content) => isDecentSubjectLine(content) && /dark ?mode|theme/i.test(content),
      },
      {
        type: "file-edit",
        title: "A documentation update",
        goal: "You fixed a typo and clarified the installation instructions in the README. Write a commit message.",
        filename: "commit message",
        starterContent: "",
        hints: ['Something like: "Clarify installation instructions and fix typo in README"'],
        solution: "Clarify installation instructions and fix typo in README",
        check: (content) => isDecentSubjectLine(content) && /readme|doc|install/i.test(content),
      },
      {
        type: "file-edit",
        title: "A breaking change",
        goal: "You renamed the public `getUser()` API function to `fetchUser()`, which breaks existing callers. Write a commit message that makes this breaking change unmistakable.",
        filename: "commit message",
        starterContent: "",
        hints: ["Include the word \"breaking\" so nobody skims past it.", 'Something like: "BREAKING CHANGE: rename getUser() to fetchUser()"'],
        solution: "BREAKING CHANGE: rename getUser() to fetchUser()",
        check: (content) => isDecentSubjectLine(content) && /breaking/i.test(content),
      },
      {
        type: "file-edit",
        title: "Rewrite a vague message",
        goal: "The original commit message was just \"fix stuff.\" What it actually did: fixed a null pointer exception that occurred when a form was submitted empty. Rewrite it properly.",
        filename: "commit message",
        starterContent: "",
        hints: ['Something like: "Fix null pointer exception on empty form submission"'],
        solution: "Fix null pointer exception on empty form submission",
        check: (content) => isDecentSubjectLine(content) && /form|null|exception/i.test(content),
      },
    ],
    quiz: [
      {
        q: "What's wrong with a commit message like \"fix stuff\"?",
        options: [
          "Nothing, brevity is always best",
          "It tells a future reader nothing about what changed or why",
          "Git rejects messages under 20 characters",
          "It has to be exactly one word",
        ],
        answer: 1,
      },
      {
        q: "A good rule of thumb for a commit subject line is to finish which sentence?",
        options: [
          "\"I was working on...\"",
          "\"This commit contains...\"",
          "\"If applied, this commit will...\"",
          "\"Notes to self:\"",
        ],
        answer: 2,
      },
    ],
  };

  C["8-2"] = {
    id: "8-2",
    title: ".gitignore, .gitattributes & Git LFS",
    reference: "Handbook: \"Git Best Practices\" (pp. 63–65) touches on this; Git LFS itself goes beyond the crash course.",
    visualization: "workflow",
    explanation: {
      intro: `<p><code>.gitignore</code> lists files and patterns Git should never track — dependency folders like
      <code>node_modules/</code>, build output, OS junk files like <code>.DS_Store</code>, and secrets like
      <code>.env</code>. A leading <code>!</code> can carve out an exception to an otherwise-ignored pattern.</p>
      <p><code>.gitattributes</code> controls how Git handles specific files — most commonly, normalizing line
      endings (<code>eol=lf</code>) so a file doesn't look "changed" just because one teammate is on Windows and
      another on macOS.</p>
      <p><strong>Git LFS</strong> (Large File Storage) solves a different problem: Git is bad at storing huge
      binary files (videos, design files, datasets) efficiently. LFS stores a small pointer in the repo and keeps
      the actual large file in separate storage — <code>git lfs track "*.psd"</code> tells it which files to
      manage that way.</p>`,
      steps: [
        { caption: "Without a .gitignore, every build artifact and secret risks getting committed by accident.", action: () => {} },
        { caption: "A .gitignore file lists patterns to skip — node_modules/, *.log, .env — silently and permanently.", action: () => {} },
        { caption: ".gitattributes handles a different problem: consistent behavior for tracked files, like line endings.", action: () => {} },
        { caption: "And Git LFS keeps huge binary files out of Git's actual history, storing only a lightweight pointer.", action: () => {} },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Ignore Node.js build artifacts",
        goal: "Write a .gitignore that ignores the `node_modules` folder, all `.log` files, and a top-level `.env` file.",
        filename: ".gitignore",
        starterContent: "",
        hints: ["One pattern per line: `node_modules/`, `*.log`, `.env`"],
        solution: "node_modules/\n*.log\n.env",
        check: (content) => /node_modules/.test(content) && /\*\.log/.test(content) && /\.env/.test(content),
      },
      {
        type: "file-edit",
        title: "Ignore build output & OS junk files",
        goal: "Write .gitignore entries that ignore a `dist/` build folder, the macOS junk file `.DS_Store`, and any `.tmp` files.",
        filename: ".gitignore",
        starterContent: "",
        hints: ["`dist/`, `.DS_Store`, `*.tmp`"],
        solution: "dist/\n.DS_Store\n*.tmp",
        check: (content) => /dist/.test(content) && /\.DS_Store/.test(content) && /\*\.tmp/.test(content),
      },
      {
        type: "file-edit",
        title: "Un-ignore one specific file",
        goal: "You ignore all `.log` files with `*.log`, but you need to keep `important.log` tracked anyway. Write both lines — a leading `!` un-ignores a specific file.",
        filename: ".gitignore",
        starterContent: "",
        hints: ["`*.log` then `!important.log`"],
        solution: "*.log\n!important.log",
        check: (content) => /\*\.log/.test(content) && /!important\.log/.test(content),
      },
      {
        type: "file-edit",
        title: "Consistent line endings with .gitattributes",
        goal: "Write a `.gitattributes` line that forces all text files to use LF line endings, regardless of the contributor's operating system.",
        filename: ".gitattributes",
        starterContent: "",
        hints: ['`* text=auto eol=lf`'],
        solution: "* text=auto eol=lf",
        check: (content) => /text\s*=\s*auto/i.test(content) && /eol\s*=\s*lf/i.test(content),
      },
      {
        type: "file-edit",
        title: "Track large files with Git LFS",
        goal: "Your team started committing large `.psd` design files, bloating the repo. Write the command that tells Git LFS to manage all `.psd` files from now on.",
        filename: "terminal command",
        starterContent: "",
        hints: ['`git lfs track "*.psd"`'],
        solution: 'git lfs track "*.psd"',
        check: (content) => /git\s+lfs\s+track/i.test(content) && /\*\.psd/.test(content),
      },
    ],
    quiz: [
      {
        q: "What does a leading `!` mean in a .gitignore file?",
        options: ["Ignore this pattern with higher priority", "Un-ignore (re-include) a file that an earlier pattern excluded", "Delete the file", "Comment out the line"],
        answer: 1,
      },
      {
        q: "Why use Git LFS for large binary files instead of committing them normally?",
        options: [
          "Git can't store binary files at all",
          "Git stores full copies of every version efficiently, so LFS is unnecessary",
          "Git is inefficient with large binaries; LFS keeps a lightweight pointer in history and stores the actual file elsewhere",
          "LFS makes files smaller automatically",
        ],
        answer: 2,
      },
      {
        q: "What's a common use for .gitattributes?",
        options: ["Ignoring files", "Normalizing line endings across contributors' operating systems", "Setting your commit author name", "Creating branches"],
        answer: 1,
      },
    ],
  };

  C["8-3"] = {
    id: "8-3",
    title: "Signing Commits & Basic Git Security",
    reference: "Handbook: \"Git Best Practices\" (pp. 63–65).",
    visualization: "workflow",
    explanation: {
      intro: `<p>Anyone can set <code>git config user.name</code> to whatever they like — Git doesn't verify
      identity by default. <strong>Commit signing</strong> (with GPG or SSH keys) adds cryptographic proof that a
      commit really came from the person it claims to, which is why platforms like GitHub show a "Verified" badge
      next to signed commits.</p>
      <p>Security isn't only about signing, though. The single most common Git security mistake is committing a
      secret — an API key, password, or token — directly into a file. Once that's pushed, deleting the file in a
      later commit is <em>not enough</em>: the secret still lives in the old commit, in everyone's clone. Real
      remediation means rewriting history (with a tool like <code>git filter-repo</code> or the BFG Repo-Cleaner)
      <em>and</em> treating the leaked credential as compromised — rotate or revoke it immediately.</p>`,
      steps: [
        { caption: "Anyone can claim to be anyone with `git config user.name` — Git trusts you by default.", action: () => {} },
        { caption: "Signing a commit with a GPG or SSH key proves it cryptographically came from you.", action: () => {} },
        { caption: "The bigger everyday risk: committing a secret by accident, and pushing it before noticing.", action: () => {} },
        { caption: "Deleting the file later isn't enough — the secret still lives in old commits. History must be rewritten, and the key rotated.", action: () => {} },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Enable commit signing",
        goal: "Write the .gitconfig lines that enable automatic GPG signing for every commit, and tell Git which key to sign with.",
        filename: ".gitconfig",
        starterContent: "",
        hints: ["`[commit]` section with `gpgsign = true`, and a `[user]` section with `signingkey = <your key id>`."],
        solution: "[commit]\n\tgpgsign = true\n[user]\n\tsigningkey = YOUR_KEY_ID",
        check: (content) => /gpgsign/i.test(content) && /true/i.test(content),
      },
      {
        type: "file-edit",
        title: "Inspect a commit's signature",
        goal: "Write the git command you'd run to view a specific commit and check whether it's GPG-signed and verified.",
        filename: "terminal command",
        starterContent: "",
        hints: ["`git log --show-signature -1`"],
        solution: "git log --show-signature -1",
        check: (content) => /git\s+log/.test(content) && /show-signature/i.test(content),
      },
      {
        type: "file-edit",
        title: "Respond to a leaked secret",
        goal: "An API key was committed two commits ago and already pushed. Explain the two things you must do: (1) the approach that removes it from history, and (2) what must happen to the leaked key itself.",
        filename: "your response",
        starterContent: "",
        hints: ["Name a history-rewriting tool (git filter-repo or BFG Repo-Cleaner).", "And say what has to happen to the key — it can't just be deleted from the file."],
        solution: "Use git filter-repo (or the BFG Repo-Cleaner) to rewrite history and strip the secret from every commit, then force-push. Just as important: treat the leaked key as compromised and revoke/rotate it immediately, since anyone who already cloned the repo may have a copy of the old history.",
        check: (content) => /(filter-repo|bfg)/i.test(content) && /(revoke|rotate|regenerat)/i.test(content),
      },
      {
        type: "file-edit",
        title: "Prevent it before it happens",
        goal: "Prevent secrets from ever being committed in the first place: write .gitignore lines that ignore a file named `.env` and anything inside a `secrets/` folder.",
        filename: ".gitignore",
        starterContent: "",
        hints: ["`.env` and `secrets/`"],
        solution: ".env\nsecrets/",
        check: (content) => /\.env/.test(content) && /secrets/.test(content),
      },
    ],
    quiz: [
      {
        q: "What does a \"Verified\" badge on a signed commit actually prove?",
        options: [
          "The code has no bugs",
          "The commit was cryptographically signed by a key belonging to the claimed author",
          "The commit passed all tests",
          "The commit was reviewed by a human",
        ],
        answer: 1,
      },
      {
        q: "You accidentally committed and pushed an API key. Is deleting it in a new commit enough?",
        options: [
          "Yes, deleting it removes it completely",
          "No — it still exists in the old commit for anyone who has the history; you must rewrite history AND rotate the key",
          "Yes, as long as you write a good commit message",
          "No, you must delete the entire GitHub account",
        ],
        answer: 1,
      },
    ],
  };

  C["8-4"] = {
    id: "8-4",
    title: "Capstone: Simulate a Real Team Project",
    reference: "A natural wrap-up: revisit the handbook's \"Git Cheat Sheet\" (pp. 66–68) and \"Conclusion\" (p. 69) as a quick-reference now that you've used everything in it hands-on.",
    visualization: "graph",
    explanation: {
      intro: `<p>This is the synthesis chapter: no new commands, just everything from the whole course, combined
      the way a real sprint actually uses it — initializing work, branching, stashing a distraction, merging,
      resolving a conflict, and tagging a release. If the earlier chapters were the individual instruments, this
      is playing the whole piece.</p>`,
      steps: [
        { caption: "A sprint starts with a clean repo and a first commit.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); } },
        { caption: "Work happens on a branch, never directly on main.", action: (e) => { e.run("git checkout -b sprint-1"); e.run('echo "feature work" > app.js'); e.run("git add app.js"); e.run('git commit -m "Sprint 1 work"'); } },
        { caption: "When it's ready, it merges back into main.", action: (e) => { e.run("git checkout main"); e.run("git merge sprint-1"); } },
        { caption: "And a finished milestone gets tagged, so it can always be found again.", action: (e) => e.run("git tag v1.0.0") },
        { caption: "Init → branch → commit → merge → tag: the whole course, in five moves.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Kick off the project",
        goal: "Initialize a new repo, create `README.md`, and make your first commit with the message \"Initial commit\".",
        hints: ["`git init`, `touch README.md`, `git add README.md`, then commit."],
        solution: ["git init", "touch README.md", "git add README.md", 'git commit -m "Initial commit"'],
        check: (e) => { const h = e.headCommitId(); return !!h && "README.md" in e.commit(h).files; },
      },
      {
        title: "Start a feature branch, then get interrupted",
        goal: "Create and switch to a branch called `feature/login`. Start editing `README.md` but don't commit — then stash that work in progress.",
        setup: ["git init", "touch README.md", "git add README.md", 'git commit -m "Initial commit"'],
        hints: ["`git checkout -b feature/login`, edit the file, then `git stash`."],
        solution: ["git checkout -b feature/login", 'echo "wip login docs" > README.md', "git stash"],
        check: (e) => e.currentBranch() === "feature/login" && e.stash.length > 0 && e.workdir["README.md"] === e.lastCommitFiles["README.md"],
      },
      {
        title: "Finish the feature and merge it in",
        goal: "Your stash is waiting. Pop it back, commit it, then merge `feature/login` into `main`.",
        setup: [
          "git init", "touch README.md", "git add README.md", 'git commit -m "Initial commit"',
          "git checkout -b feature/login", 'echo "wip login docs" > README.md', "git stash",
        ],
        hints: ["`git stash pop`, `git add README.md`, commit, `git checkout main`, `git merge feature/login`."],
        solution: ["git stash pop", "git add README.md", 'git commit -m "Add login docs"', "git checkout main", "git merge feature/login"],
        check: (e) => {
          if (!e.branches.main || e.branches.main !== e.branches["feature/login"]) return false;
          let n = 0, id = e.headCommitId();
          while (id) { n++; id = e.commits[id].parents[0]; }
          return n >= 2;
        },
      },
      {
        title: "Handle a real integration conflict",
        goal: "A conflict is waiting in `config.js` from merging `feature`. Resolve it, stage it, and commit to finish the merge.",
        setup: [
          "git init", "touch config.js", "git add config.js", 'git commit -m "Initial commit"',
          "git branch feature",
          'echo "version-A" > config.js', "git add config.js", 'git commit -m "Version A"',
          "git checkout feature",
          'echo "version-B" > config.js', "git add config.js", 'git commit -m "Version B"',
          "git checkout main", "git merge feature",
        ],
        hints: ['Overwrite the file with your resolution, e.g. `echo "resolved" > config.js`, then `git add config.js` and commit.'],
        solution: ['echo "resolved" > config.js', "git add config.js", 'git commit -m "Resolve conflict"'],
        check: (e) => { if (e.conflict) return false; const h = e.commit(e.branches.main); return h && h.parents.length === 2; },
      },
      {
        title: "Tag the release",
        goal: "Make a commit, then tag the current commit as `v1.0.0` to mark your first release.",
        hints: ["`git init`, commit, then `git tag v1.0.0`."],
        solution: ["git init", "touch app.js", "git add app.js", 'git commit -m "Release work"', "git tag v1.0.0"],
        check: (e) => !!e.headCommitId() && e.tags["v1.0.0"] === e.headCommitId(),
      },
      {
        title: "Simulate a full sprint, start to finish",
        goal: "Everything at once: initialize a repo and commit on `main`; create and switch to `sprint-1`; commit there; switch back to `main` and merge `sprint-1` in; then tag the result `v1.0.0`.",
        hints: [
          "`git init` → commit → `git checkout -b sprint-1` → edit → commit → `git checkout main` → `git merge sprint-1` → `git tag v1.0.0`.",
        ],
        solution: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git checkout -b sprint-1", 'echo "sprint work" > app.js', "git add app.js", 'git commit -m "Sprint 1 work"',
          "git checkout main", "git merge sprint-1", "git tag v1.0.0",
        ],
        check: (e) => !!e.branches.main && e.branches.main === e.branches["sprint-1"] && !!e.tags["v1.0.0"] && e.tags["v1.0.0"] === e.branches.main,
      },
    ],
    quiz: [
      {
        q: "In a healthy team workflow, where does new work usually happen?",
        options: ["Directly on main", "On a dedicated branch, merged into main once it's ready", "Only in stashes", "It doesn't matter"],
        answer: 1,
      },
      {
        q: "What's a tag for?",
        options: [
          "A temporary branch",
          "A permanent, human-readable label pointing at a specific commit — commonly used for releases",
          "A way to delete old commits",
          "A synonym for a stash",
        ],
        answer: 1,
      },
      {
        q: "Which sequence best describes a typical feature's life cycle in this course?",
        options: [
          "commit → commit → commit, all on main",
          "branch → commit → merge (resolving conflicts if needed) → tag when it's a milestone",
          "stash → delete → reclone",
          "reset --hard whenever something changes",
        ],
        answer: 1,
      },
    ],
  };
})();
