/* Module 4 · Remotes & GitHub Basics — fully authored chapter content. */
(function () {
  const C = window.CHAPTER_CONTENT;
  const ranCmd = (e, prefix) => e.history.some((c) => c.trim().toLowerCase() === prefix);
  const chainLen = (e) => { let n = 0, id = e.headCommitId(); while (id) { n++; id = e.commits[id].parents[0]; } return n; };

  C["4-1"] = {
    id: "4-1",
    title: "Remotes: clone, fetch, pull, push",
    reference: "Handbook: \"Cloning Existing Projects\" (pp. 50–51) and \"Working Alone with Git\" (pp. 24–25).",
    visualization: "graph",
    explanation: {
      intro: `<p>Everything you've done so far has lived only on your machine. A <strong>remote</strong> is just
      a named pointer to another copy of your repository — almost always one hosted on GitHub, conventionally
      named <code>origin</code>.</p>
      <p><code>git clone</code> downloads a full copy of a remote repo (this sandbox skips it — a clone is
      really just "<code>git init</code> + connect a remote + pull everything down"). Once connected:
      <code>git fetch</code> downloads what's new on the remote <em>without</em> touching your working files;
      <code>git pull</code> does a fetch and then immediately merges it in; <code>git push</code> uploads your
      local commits so the remote catches up to you.</p>`,
      steps: [
        { caption: "Start with a local repo and one commit.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); } },
        { caption: "Connect it to a remote named `origin` — this is what `git clone` sets up automatically for you.", action: (e) => e.run("git remote add origin https://github.com/you/project.git") },
        { caption: "`git push` uploads your commit so the remote matches your local branch.", action: (e) => e.run("git push") },
        { caption: "Make another local commit...", action: (e) => { e.run('echo "v2" > app.js'); e.run("git add app.js"); e.run('git commit -m "Add feature"'); } },
        { caption: "`git fetch` would check for remote changes without touching your files; `git pull` fetches AND merges in one step.", action: () => {} },
      ],
    },
    practices: [
      {
        title: "Register a remote",
        goal: "Add a remote named `origin` pointing at a GitHub URL.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["`git remote add origin https://github.com/you/repo.git`"],
        solution: ["git remote add origin https://github.com/you/repo.git"],
        check: (e) => !!e.remotes.origin,
      },
      {
        title: "Push your commit",
        goal: "With `origin` already connected, push your current branch so the remote catches up.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git remote add origin https://github.com/you/repo.git"],
        hints: ["`git push`"],
        solution: ["git push"],
        check: (e) => !!e.remotes.origin && e.remotes.origin.branches[e.currentBranch()] === e.headCommitId(),
      },
      {
        title: "Fetch without merging",
        goal: "Run `git fetch` to check the remote for updates — notice it doesn't touch your working directory at all.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git remote add origin https://github.com/you/repo.git", "git push"],
        hints: ["Just `git fetch`."],
        solution: ["git fetch"],
        check: (e) => ranCmd(e, "git fetch"),
      },
      {
        title: "Pull to fetch and merge in one step",
        goal: "Run `git pull` — the fetch-then-merge shortcut you'll use daily to stay in sync with a team.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"', "git remote add origin https://github.com/you/repo.git", "git push"],
        hints: ["Just `git pull`."],
        solution: ["git pull"],
        check: (e) => ranCmd(e, "git pull"),
      },
      {
        title: "The full remote workflow, start to finish",
        goal: "Starting from a bare repo: connect a remote called `origin`, commit a file, and push it — all in one sequence.",
        setup: ["git init"],
        hints: [
          "`git remote add origin <url>` first.",
          "Then `touch app.js`, `git add app.js`, `git commit -m \"Initial commit\"`.",
          "Then `git push`.",
        ],
        solution: [
          "git remote add origin https://github.com/you/repo.git",
          "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git push",
        ],
        check: (e) => !!e.headCommitId() && !!e.remotes.origin && e.remotes.origin.branches[e.currentBranch()] === e.headCommitId(),
      },
    ],
    quiz: [
      {
        q: "What is a Git \"remote\"?",
        options: [
          "A backup file on your own machine",
          "A named pointer to another copy of the repository, usually hosted on GitHub",
          "A type of branch",
          "A GitHub-only concept with no relation to Git itself",
        ],
        answer: 1,
      },
      {
        q: "What's the key difference between `git fetch` and `git pull`?",
        options: [
          "There is no difference",
          "`fetch` downloads remote changes without merging; `pull` downloads AND merges them",
          "`pull` only works on GitHub Desktop",
          "`fetch` deletes local commits",
        ],
        answer: 1,
      },
      {
        q: "What does `git push` do?",
        options: ["Downloads remote commits", "Uploads your local commits so the remote branch catches up", "Deletes the remote", "Creates a pull request automatically"],
        answer: 1,
      },
    ],
  };

  C["4-2"] = {
    id: "4-2",
    title: "Creating a GitHub Repo & README",
    reference: "Handbook: \"GitHub Essentials\" (pp. 47–49).",
    visualization: "workflow",
    explanation: {
      intro: `<p>A GitHub repository is created from the "New repository" button on github.com — you give it a
      name, choose public or private, and optionally let GitHub generate a starter <code>README.md</code>,
      <code>.gitignore</code>, and license file for you.</p>
      <p>The README is the front door of your project: it's the file GitHub renders automatically on the repo's
      homepage. A good one tells a stranger, in under a minute, what the project does, how to install it, and
      how to use it. Once the GitHub repo exists, you connect your local repo to it exactly the way you
      practiced in the last chapter: <code>git remote add origin &lt;url&gt;</code>, then <code>git
      push</code>.</p>`,
      steps: [
        { caption: "On GitHub, you click \"New repository\" and give it a name.", action: () => {}, diagramState: "workdir" },
        { caption: "Locally, you write a README describing the project.", action: (e) => { e.run("git init"); e.run("touch README.md"); e.run('echo "# My Project" > README.md'); }, diagramState: "workdir" },
        { caption: "Stage and commit it, just like any other file.", action: (e) => { e.run("git add README.md"); e.run('git commit -m "Add README"'); }, diagramState: "committed" },
        { caption: "Connect the remote and push — now the README renders on your GitHub repo's homepage.", action: (e) => { e.run("git remote add origin https://github.com/you/project.git"); e.run("git push"); } },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Write a README title and description",
        goal: "Write a README with a top-level markdown heading (`# Project Name`) followed by at least one sentence describing what the project does.",
        filename: "README.md",
        starterContent: "",
        hints: ["Start the file with `# Your Project Name` on its own line.", "Follow it with a short sentence explaining the project."],
        solution: "# Task Tracker\n\nA simple command-line app for tracking your daily to-dos.",
        check: (content) => /^#\s+\S+/m.test(content) && content.replace(/^#.*$/m, "").trim().length > 15,
      },
      {
        type: "file-edit",
        title: "Add an installation section",
        goal: "Add an `## Installation` (or `## Usage`) heading with a fenced code block (using triple backticks) showing a command to run.",
        filename: "README.md",
        starterContent: "# Task Tracker\n\nA simple command-line app for tracking your daily to-dos.\n",
        hints: ["Add a line like `## Installation`.", "Below it, wrap a command in triple backticks, e.g. ```\\nnpm install\\n```."],
        solution: "# Task Tracker\n\nA simple command-line app for tracking your daily to-dos.\n\n## Installation\n\n```\nnpm install\n```",
        check: (content) => /##\s*(Installation|Usage)/i.test(content) && content.includes("```"),
      },
      {
        type: "file-edit",
        title: "Mention a license",
        goal: "Add a short section naming a license for the project (e.g. MIT).",
        filename: "README.md",
        starterContent: "# Task Tracker\n\nA simple command-line app for tracking your daily to-dos.\n",
        hints: ["Add something like `## License` followed by a line naming a license, e.g. \"MIT\"."],
        solution: "# Task Tracker\n\n## License\n\nMIT",
        check: (content) => /licen[cs]e/i.test(content) && content.length > 20,
      },
      {
        title: "Connect your new repo to GitHub",
        goal: "Commit your README locally, then connect it to a remote GitHub repo and push.",
        setup: ["git init", "touch README.md", 'echo "# Task Tracker" > README.md', "git add README.md", 'git commit -m "Add README"'],
        hints: ["`git remote add origin <url>`, then `git push`."],
        solution: ["git remote add origin https://github.com/you/project.git", "git push"],
        check: (e) => !!e.remotes.origin && e.remotes.origin.branches[e.currentBranch()] === e.headCommitId(),
      },
    ],
    quiz: [
      {
        q: "What is the README.md file for?",
        options: [
          "It's required by Git internals and has no visible purpose",
          "GitHub automatically renders it on the repository's homepage as the project's front door",
          "It stores your Git configuration",
          "It's a hidden file only visible via the CLI",
        ],
        answer: 1,
      },
      {
        q: "After creating a repo on GitHub, how do you connect an existing local repo to it?",
        options: [
          "You can't — you must always start with `git clone`",
          "`git remote add origin <url>`, then `git push`",
          "Just `git commit`",
          "Rename your local folder to match the GitHub repo name",
        ],
        answer: 1,
      },
    ],
  };

  C["4-3"] = {
    id: "4-3",
    title: "Forking & Pull Requests",
    reference: "Handbook: \"Working with Teams\" (pp. 26–27).",
    visualization: "graph",
    explanation: {
      intro: `<p>To contribute to a project you don't have write access to, you <strong>fork</strong> it — GitHub
      makes you your own server-side copy. You then clone <em>your fork</em>, make changes on a branch, and
      push that branch to your fork (not the original).</p>
      <p>From there you open a <strong>pull request (PR)</strong>: a request asking the original project's
      maintainers to review and merge your branch. A PR shows a diff, collects comments, and — once approved —
      gets merged, exactly like the merges you've already practiced.</p>
      <p><strong>Fork vs. clone, in one line:</strong> a fork creates a new repository (on GitHub, under your
      account); a clone downloads an existing repository to your machine. Contributing to someone else's
      project typically means doing both, in that order.</p>`,
      steps: [
        { caption: "You fork someone else's project on GitHub — now you own a copy.", action: () => {} },
        { caption: "Locally, you create a branch for your change.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Initial commit"'); e.run("git checkout -b fix-typo"); } },
        { caption: "You commit your fix on that branch.", action: (e) => { e.run('echo "corrected" > app.js'); e.run("git add app.js"); e.run('git commit -m "Fix typo in app.js"'); } },
        { caption: "Push the branch to YOUR fork, then open a pull request against the original repo.", action: (e) => { e.run("git remote add origin https://github.com/you/their-project.git"); e.run("git push"); } },
      ],
    },
    practices: [
      {
        title: "Prepare your contribution branch",
        goal: "Create a branch called `fix-typo` and commit a change on it.",
        setup: ["git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"'],
        hints: ["`git checkout -b fix-typo`, then edit, add, and commit."],
        solution: ["git checkout -b fix-typo", 'echo "corrected" > app.js', "git add app.js", 'git commit -m "Fix typo"'],
        check: (e) => e.currentBranch() === "fix-typo" && e.branches["fix-typo"] !== e.branches.main,
      },
      {
        title: "Push your branch to your fork",
        goal: "Connect a remote (representing your fork) and push the `fix-typo` branch to it.",
        setup: [
          "git init", "touch app.js", "git add app.js", 'git commit -m "Initial commit"',
          "git checkout -b fix-typo", 'echo "corrected" > app.js', "git add app.js", 'git commit -m "Fix typo"',
        ],
        hints: ["`git remote add origin <url>`, then `git push`."],
        solution: ["git remote add origin https://github.com/you/their-project.git", "git push"],
        check: (e) => !!e.remotes.origin && e.remotes.origin.branches["fix-typo"] === e.branches["fix-typo"],
      },
      {
        type: "file-edit",
        title: "Write a clear pull request description",
        goal: "Write a short PR description explaining what you changed and why, so a reviewer understands it at a glance.",
        filename: "PULL_REQUEST.md",
        starterContent: "",
        hints: ["Mention what was broken (the typo/bug) and what your change does about it."],
        solution: "Fixes a typo in app.js that caused the wrong label to display. Verified locally before pushing.",
        check: (content) => content.length > 30 && /(fix|typo|bug|correct)/i.test(content),
      },
      {
        type: "file-edit",
        title: "Fork vs. clone, in your own words",
        goal: "Explain, in a sentence or two, the difference between forking a repo and cloning one.",
        filename: "notes.md",
        starterContent: "",
        hints: ["A fork creates a new copy on GitHub under your account; a clone downloads a copy to your machine."],
        solution: "Forking creates your own copy of the repository on GitHub. Cloning downloads a copy (yours or someone else's) to your local machine.",
        check: (content) => /fork/i.test(content) && /clon/i.test(content) && content.length > 40,
      },
    ],
    quiz: [
      {
        q: "What does forking a repository on GitHub do?",
        options: [
          "Downloads it to your computer",
          "Creates your own server-side copy of it under your GitHub account",
          "Deletes the original",
          "Merges it into your existing project",
        ],
        answer: 1,
      },
      {
        q: "What is a pull request?",
        options: [
          "A request to download a repository",
          "A request asking maintainers to review and merge your branch into their project",
          "A GitHub billing feature",
          "Another name for `git pull`",
        ],
        answer: 1,
      },
      {
        q: "In the typical open-source contribution flow, what comes right after forking?",
        options: ["Opening a pull request immediately", "Cloning your fork locally and creating a branch", "Deleting the original repo", "Merging to main directly"],
        answer: 1,
      },
    ],
  };

  C["4-4"] = {
    id: "4-4",
    title: "Issues, Projects & the GitHub UI",
    reference: "Handbook: \"GitHub Essentials\" (pp. 47–49).",
    visualization: "workflow",
    explanation: {
      intro: `<p>Beyond code, GitHub gives every repo a few collaboration tools worth knowing:</p>
      <p><strong>Issues</strong> — trackable units of work: bug reports, feature requests, questions. Each has
      a title, description, labels (like <code>bug</code> or <code>enhancement</code>), and an assignee.<br/>
      <strong>Projects</strong> — kanban-style boards that organize issues and pull requests into columns like
      "To do", "In progress", "Done".<br/>
      A handy trick: mentioning <code>Fixes #12</code> in a commit message or PR description automatically
      closes issue #12 when that commit lands on the default branch.</p>`,
      steps: [
        { caption: "Someone reports a bug by opening an Issue with a title and description.", action: () => {} },
        { caption: "It gets labeled `bug` and added to a Project board's \"To do\" column.", action: () => {} },
        { caption: "You fix it, and reference the issue right in your commit message.", action: (e) => { e.run("git init"); e.run("touch app.js"); e.run("git add app.js"); e.run('git commit -m "Fixes #12: correct off-by-one error"'); } },
        { caption: "When that commit reaches the default branch, GitHub automatically closes issue #12.", action: () => {} },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Write a well-formed bug report",
        goal: "Write an issue with a clear title, steps to reproduce, and the expected vs. actual behavior.",
        filename: "ISSUE.md",
        starterContent: "",
        hints: ["Include a \"Steps to reproduce\" section and an \"Expected vs actual\" comparison."],
        solution: "Title: Login button does nothing on Safari\n\nSteps to reproduce:\n1. Open the app in Safari\n2. Click Login\n\nExpected: the login modal opens.\nActual: nothing happens, no console error.",
        check: (content) => content.length > 40 && /(steps|reproduce)/i.test(content) && /expected/i.test(content),
      },
      {
        type: "file-edit",
        title: "Write a feature request",
        goal: "Write an issue proposing a new feature, with a clear title and a sentence on why it'd be useful.",
        filename: "ISSUE.md",
        starterContent: "",
        hints: ["State what you want added and why it helps users."],
        solution: "Title: Add dark mode\n\nA lot of users have asked for a dark theme option — it would reduce eye strain for night-time use.",
        check: (content) => content.length > 30 && /(feature|add|request)/i.test(content),
      },
      {
        type: "file-edit",
        title: "Triage: pick the right labels",
        goal: "A user reports the app crashes on startup. Write down which labels you'd apply (e.g. `bug`, `priority:high`) and why.",
        filename: "triage-notes.md",
        starterContent: "",
        hints: ["A crash on startup is both a `bug` and probably high priority."],
        solution: "Labels: bug, priority:high — a startup crash blocks all users from using the app at all, so it needs urgent attention.",
        check: (content) => /bug/i.test(content) && content.length > 15,
      },
      {
        title: "Reference an issue from a commit",
        goal: 'Commit a fix with a message that references an issue using the "Fixes #<number>" convention, so GitHub would auto-close it.',
        setup: ["git init", "touch app.js"],
        hints: ['`git add app.js`, then `git commit -m "Fixes #12: correct the off-by-one error"`.'],
        solution: ["git add app.js", 'git commit -m "Fixes #12: correct the off-by-one error"'],
        check: (e) => { const h = e.headCommitId(); return !!h && /fixes #\d+/i.test(e.commits[h].message); },
      },
    ],
    quiz: [
      {
        q: "What is a GitHub Issue used for?",
        options: ["Only for reporting security vulnerabilities", "Tracking a unit of work — a bug, feature request, or question", "Storing binary files", "Replacing commits"],
        answer: 1,
      },
      {
        q: "What does a Project board typically organize?",
        options: ["Git branches only", "Issues and pull requests into columns like To do / In progress / Done", "Commit messages", "Remote URLs"],
        answer: 1,
      },
      {
        q: 'What happens if a commit on the default branch includes "Fixes #12" in its message?',
        options: ["Nothing, it's just text", "GitHub automatically closes issue #12", "It deletes issue #12", "It creates a new issue"],
        answer: 1,
      },
    ],
  };
})();
