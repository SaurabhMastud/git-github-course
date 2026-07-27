/* Module 1 · Foundations — fully authored chapter content. */
(function () {
  const C = window.CHAPTER_CONTENT;
  const ranCmd = (e, prefix) => e.history.some((c) => c.trim().toLowerCase().startsWith(prefix));

  C["1-1"] = {
    id: "1-1",
    title: "Why Version Control? Why Git?",
    reference: "In the CodeWithHarry Git Handbook: \"Version Control Fundamentals\" (pp. 2–5) and \"Git vs GitHub\" (pp. 6–7).",
    visualization: "graph",
    explanation: {
      intro: `<p>Imagine writing a document and wanting to keep every meaningful draft — not as
      <code>essay_final.docx</code>, <code>essay_final2.docx</code>, <code>essay_FINAL_use_this_one.docx</code> —
      but as a clean, searchable timeline you can jump to at any point. That's what a
      <strong>version control system</strong> gives you: a history of snapshots of your project, each one
      labeled and safe to return to.</p>
      <p><strong>Git</strong> is the version control system almost the entire software industry uses. It runs
      entirely on your own machine (no server required), records snapshots called <em>commits</em>, and lets
      you branch off to try ideas without touching your working code. Watch the animation below build up a
      tiny history, one commit at a time.</p>`,
      steps: [
        { caption: "You start with an empty project. No history exists yet.", action: (e) => e.run("git init") },
        { caption: "You write some code and take your first snapshot — a commit.", action: (e) => { e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); } },
        { caption: "You keep working. Every commit remembers its parent, forming a chain.", action: (e) => { e.run('echo "v2" > app.js'); e.run("git add app.js"); e.run('git commit -m "Add core feature"'); } },
        { caption: "Need to try something risky? Branch off — your main history stays untouched.", action: (e) => { e.run("git branch experiment"); } },
        { caption: "This whole chain of snapshots is your project's memory. Nothing is ever silently lost.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Start tracking your project",
        goal: "Initialize a brand-new Git repository in this sandbox.",
        hints: ["The command that turns a plain folder into a Git repository is `git init`."],
        solution: ["git init"],
        check: (e) => e.initialized,
      },
      {
        title: "Check the repo's status",
        goal: "Run `git status` to see that the repo is clean and empty.",
        setup: ["git init"],
        hints: ["Just type `git status` and press Enter."],
        solution: ["git status"],
        check: (e) => ranCmd(e, "git status"),
      },
      {
        title: "Create your first file",
        goal: "Create a file called `app.js`, then run `git status` to see it listed as untracked.",
        setup: ["git init"],
        hints: ["Create the file with `touch app.js`.", "Then check `git status` — untracked files show up separately from staged ones."],
        solution: ["touch app.js", "git status"],
        check: (e) => "app.js" in e.workdir && ranCmd(e, "git status"),
      },
      {
        title: "Make your very first commit",
        goal: 'Create `app.js`, stage it, and commit it with the message "Initial commit".',
        setup: ["git init"],
        hints: ["`touch app.js`, then `git add app.js`, then `git commit -m \"Initial commit\"`."],
        solution: ["touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        check: (e) => { const h = e.headCommitId(); return !!h && "app.js" in e.commit(h).files; },
      },
      {
        title: "Review your history",
        goal: "After committing, run `git log` to see your commit recorded.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["Just run `git log`."],
        solution: ["git log"],
        check: (e) => ranCmd(e, "git log") && !!e.headCommitId(),
      },
    ],
    quiz: [
      {
        q: "What is the main job of a version control system?",
        options: [
          "To compress files so they take up less disk space",
          "To record a history of snapshots so you can track and revisit changes over time",
          "To automatically fix bugs in your code",
          "To replace the need for backups",
        ],
        answer: 1,
      },
      {
        q: "Where does a local Git repository's history live?",
        options: ["On GitHub's servers only", "In the cloud automatically", "On your own machine, inside a hidden .git folder", "In your browser cache"],
        answer: 2,
      },
      {
        q: "What is a 'commit' in Git?",
        options: ["A saved snapshot of your project at a point in time", "A synonym for a GitHub repository", "A type of merge conflict", "A branch name"],
        answer: 0,
      },
    ],
  };

  C["1-2"] = {
    id: "1-2",
    title: "Installing & Configuring Git",
    reference: "Handbook: \"Installing Git\" (pp. 8–9) and \"Configuring Git\" (pp. 12–13).",
    visualization: "workflow",
    explanation: {
      intro: `<p>Before Git can start recording your history, it needs to know two things: <strong>who you
      are</strong>, and <strong>where to look</strong>. On a real machine you'd install Git from
      <code>git-scm.com</code> (or via a package manager like <code>winget</code>, <code>brew</code>, or
      <code>apt</code>), then set your identity once with two commands. This sandbox skips installation — but
      let's walk through the configuration step, since it's the very first thing every real setup needs.</p>`,
      steps: [
        { caption: "Every commit needs an author. Git reads that from your global config.", action: () => {} },
        { caption: "Set your name once — it gets attached to every commit you make.", speak: "You would run: git config dash dash global user dot name, followed by your name in quotes.", action: () => {} },
        { caption: "Set your email the same way — this pairs with your GitHub account later.", speak: "You would run: git config dash dash global user dot email, followed by your email in quotes.", action: () => {} },
        { caption: "That's it — Git is now configured and ready to track any project on your machine.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Initialize the project",
        goal: "Real setup starts with `git config`, but every sandbox exercise here starts the same way: run `git init`.",
        hints: ["Just `git init`."],
        solution: ["git init"],
        check: (e) => e.initialized,
      },
      {
        title: "Stage a new file",
        goal: "Create `config.txt` and stage it with `git add`.",
        setup: ["git init"],
        hints: ["`touch config.txt` then `git add config.txt`."],
        solution: ["touch config.txt", "git add config.txt"],
        check: (e) => "config.txt" in e.index,
      },
      {
        title: "Commit your setup",
        goal: 'Commit the staged file with the message "Project setup".',
        setup: ["git init", "touch config.txt", "git add config.txt"],
        hints: ['`git commit -m "Project setup"`'],
        solution: ['git commit -m "Project setup"'],
        check: (e) => { const h = e.headCommitId(); return !!h && "config.txt" in e.commit(h).files; },
      },
      {
        title: "Confirm a clean tree",
        goal: "After committing, run `git status` and confirm there's nothing left to commit.",
        setup: ["git init", "touch config.txt", "git add config.txt", 'git commit -m "Project setup"'],
        hints: ["Just run `git status` — a clean tree says \"nothing to commit, working tree clean\"."],
        solution: ["git status"],
        check: (e) => {
          if (!ranCmd(e, "git status")) return false;
          const { staged, modified, untracked } = e.hasUncommittedChanges();
          return !staged && !modified && !untracked;
        },
      },
    ],
    quiz: [
      {
        q: "Which command sets your commit author name globally on a real machine?",
        options: ["git set name \"Your Name\"", "git config --global user.name \"Your Name\"", "git identity --name \"Your Name\"", "git init --name \"Your Name\""],
        answer: 1,
      },
      {
        q: "Why does Git need your name and email configured?",
        options: [
          "To send you marketing emails",
          "So every commit you make is attributed to you",
          "It doesn't need them, they're optional metadata nobody uses",
          "To log in to GitHub",
        ],
        answer: 1,
      },
    ],
  };

  C["1-3"] = {
    id: "1-3",
    title: "Your First Repo: init, add, commit",
    reference: "Handbook: \"Your First Git Repository\" (pp. 14–16) and \"The Big Four Git Commands\" (pp. 17–18).",
    visualization: "workflow",
    explanation: {
      intro: `<p>Every change in Git travels through three places before it's permanently recorded:</p>
      <p><strong>1. Working Directory</strong> — the actual files you're editing.<br/>
      <strong>2. Staging Area (the "index")</strong> — a holding area where you choose exactly which changes
      will go into the next commit.<br/>
      <strong>3. Repository</strong> — the permanent, committed history.</p>
      <p>This three-step dance is one of Git's most distinctive ideas: you don't commit everything blindly —
      you deliberately <em>stage</em> what belongs together, then commit it as one clean snapshot.</p>`,
      steps: [
        { caption: "Start a repository with git init.", action: (e) => e.run("git init") },
        { caption: "Create a file — it lives only in the working directory so far.", action: (e) => e.run("touch index.html"), diagramState: "workdir" },
        { caption: "Stage it with `git add` — now it's queued for the next commit.", action: (e) => e.run("git add index.html"), diagramState: "staged" },
        { caption: "Commit it with `git commit -m \"message\"` — now it's permanently in the repository.", action: (e) => e.run('git commit -m "Add homepage"'), diagramState: "committed" },
      ],
    },
    practices: [
      {
        title: "Initialize & create a file",
        goal: "Initialize a repo, then create a file called `notes.txt`.",
        hints: ["`git init`, then `touch notes.txt`."],
        solution: ["git init", "touch notes.txt"],
        check: (e) => e.initialized && "notes.txt" in e.workdir,
      },
      {
        title: "Stage it",
        goal: "Stage `notes.txt` so it's queued for your next commit.",
        setup: ["git init", "touch notes.txt"],
        hints: ["`git add notes.txt`"],
        solution: ["git add notes.txt"],
        check: (e) => "notes.txt" in e.index,
      },
      {
        title: "Commit it",
        goal: 'Commit the staged file with the message "Add notes".',
        setup: ["git init", "touch notes.txt", "git add notes.txt"],
        hints: ['`git commit -m "Add notes"`'],
        solution: ['git commit -m "Add notes"'],
        check: (e) => { const h = e.headCommitId(); return !!h && "notes.txt" in e.commit(h).files; },
      },
      {
        title: "Stage multiple files at once",
        goal: "Create `a.txt` and `b.txt`, then stage both in one command using `git add .`.",
        setup: ["git init"],
        hints: ["`touch a.txt b.txt`", "`git add .` stages every changed/untracked file at once."],
        solution: ["touch a.txt b.txt", "git add ."],
        check: (e) => "a.txt" in e.index && "b.txt" in e.index,
      },
      {
        title: "Commit the staged files together",
        goal: 'Commit both staged files together with the message "Add a and b".',
        setup: ["git init", "touch a.txt b.txt", "git add ."],
        hints: ['`git commit -m "Add a and b"`'],
        solution: ['git commit -m "Add a and b"'],
        check: (e) => { const h = e.headCommitId(); const c = h && e.commit(h); return !!c && "a.txt" in c.files && "b.txt" in c.files; },
      },
    ],
    quiz: [
      {
        q: "What does `git add` actually do?",
        options: [
          "Permanently saves the file to history",
          "Moves a file from the working directory into the staging area",
          "Uploads the file to GitHub",
          "Deletes the file",
        ],
        answer: 1,
      },
      {
        q: "Which command turns staged changes into a permanent snapshot?",
        options: ["git save", "git snapshot", "git commit", "git push"],
        answer: 2,
      },
      {
        q: "Why does Git separate staging from committing instead of just committing everything?",
        options: [
          "It doesn't — staging is a myth",
          "So you can deliberately choose which changes belong in one clean, focused commit",
          "To slow down beginners on purpose",
          "Because committing directly is technically impossible",
        ],
        answer: 1,
      },
    ],
  };

  C["1-4"] = {
    id: "1-4",
    title: "status, diff, log & .gitignore",
    reference: "Handbook: \"Your First Project with Git\" (pp. 19–20) and \"Ignoring Files\" (pp. 21–23).",
    visualization: "graph",
    explanation: {
      intro: `<p>Once you're making commits, you need tools to see where you stand:</p>
      <p><code>git status</code> — what's changed, staged, or untracked right now.<br/>
      <code>git diff</code> — the exact line-by-line changes.<br/>
      <code>git log</code> — the full commit history.<br/>
      <code>.gitignore</code> — a file listing things Git should never track (build output, secrets,
      dependency folders like <code>node_modules</code>).</p>`,
      steps: [
        { caption: "A fresh repo with one commit already made.", action: (e) => { e.run("git init"); e.run("touch readme.md"); e.run("git add readme.md"); e.run('git commit -m "Initial commit"'); } },
        { caption: "Edit the file — `git status` now shows it as modified.", action: (e) => { e.run('echo "hello" > readme.md'); } },
        { caption: "`git diff` would show exactly what changed, line by line.", action: () => {} },
        { caption: "Stage and commit again — `git log` now shows two commits in order.", action: (e) => { e.run("git add readme.md"); e.run('git commit -m "Update readme"'); } },
        { caption: "A `.gitignore` file lists patterns Git should silently skip — like `node_modules/` or `.env`.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Set the baseline",
        goal: "Initialize a repo, create `readme.md`, and commit it.",
        hints: ['`git init`, `touch readme.md`, `git add readme.md`, `git commit -m "Initial commit"`.'],
        solution: ["git init", "touch readme.md", "git add readme.md", 'git commit -m "Initial commit"'],
        check: (e) => { const h = e.headCommitId(); return !!h && "readme.md" in e.commit(h).files; },
      },
      {
        title: "Edit and inspect status",
        goal: "Edit `readme.md`, then run `git status` to see it listed as modified.",
        setup: ["git init", "touch readme.md", "git add readme.md", 'git commit -m "Initial commit"'],
        hints: ['`echo "updated" > readme.md`, then `git status`.'],
        solution: ['echo "updated" > readme.md', "git status"],
        check: (e) => ranCmd(e, "git status") && e.workdir["readme.md"] !== e.lastCommitFiles["readme.md"],
      },
      {
        title: "Inspect the diff",
        goal: "With the file still edited but unstaged, run `git diff` to see exactly what changed.",
        setup: ["git init", "touch readme.md", "git add readme.md", 'git commit -m "Initial commit"', 'echo "updated" > readme.md'],
        hints: ["Just run `git diff`."],
        solution: ["git diff"],
        check: (e) => ranCmd(e, "git diff"),
      },
      {
        title: "Stage and commit the change",
        goal: 'Stage and commit the edit to `readme.md` with the message "Update readme".',
        setup: ["git init", "touch readme.md", "git add readme.md", 'git commit -m "Initial commit"', 'echo "updated" > readme.md'],
        hints: ["`git add readme.md`, then `git commit -m \"Update readme\"`."],
        solution: ["git add readme.md", 'git commit -m "Update readme"'],
        check: (e) => {
          const order = [];
          let id = e.headCommitId();
          while (id) { order.push(id); id = e.commits[id].parents[0]; }
          return order.length >= 2;
        },
      },
      {
        title: "Confirm the full history",
        goal: "Run `git log --oneline` and confirm two commits now exist.",
        setup: ["git init", "touch readme.md", "git add readme.md", 'git commit -m "Initial commit"', 'echo "updated" > readme.md', "git add readme.md", 'git commit -m "Update readme"'],
        hints: ["`git log --oneline`"],
        solution: ["git log --oneline"],
        check: (e) => {
          if (!ranCmd(e, "git log")) return false;
          const order = [];
          let id = e.headCommitId();
          while (id) { order.push(id); id = e.commits[id].parents[0]; }
          return order.length >= 2;
        },
      },
    ],
    quiz: [
      {
        q: "Which command shows exactly which lines changed in a file?",
        options: ["git status", "git diff", "git log", "git show-changes"],
        answer: 1,
      },
      {
        q: "What is a .gitignore file for?",
        options: [
          "Listing files/patterns Git should never track (e.g. build output, secrets)",
          "Deleting files permanently",
          "Ignoring commits you don't like",
          "Renaming branches",
        ],
        answer: 0,
      },
      {
        q: "After committing twice, which command lets you see both commits in order?",
        options: ["git branch", "git log", "git diff", "git status"],
        answer: 1,
      },
    ],
  };
})();
