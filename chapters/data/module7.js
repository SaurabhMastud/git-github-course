/* Module 7 · Advanced GitHub — fully authored chapter content.
   These are GitHub PLATFORM features (Actions, Pages, branch protection,
   the gh CLI) — none of them are local git commands, so gitEngine.js does
   not simulate them. Every practice here uses the file-edit exercise type:
   the learner authors real content (a workflow file, a CODEOWNERS file, a
   gh command) in a textarea, validated by a lenient pattern check rather
   than a strict parser, since real-world formatting varies. */
(function () {
  const C = window.CHAPTER_CONTENT;

  C["7-1"] = {
    id: "7-1",
    title: "GitHub Actions & CI Basics",
    reference: "Not covered in the companion handbook — it stops at GUI tooling (GitHub Desktop, pp. 52–55; Git in VS Code, pp. 57–59). Actions is automation on top of GitHub, beyond the crash course.",
    visualization: "workflow",
    explanation: {
      intro: `<p><strong>GitHub Actions</strong> runs scripts automatically in response to events in your
      repository — a push, a pull request, a schedule. The most common use is <strong>CI (Continuous
      Integration)</strong>: every time someone pushes code, a workflow spins up a clean machine, checks out
      the code, and runs your test suite, so broken code gets flagged before it's merged.</p>
      <p>Workflows live as YAML files under <code>.github/workflows/</code>. Each file declares <em>when</em>
      it runs (<code>on:</code>), and one or more <em>jobs</em>, each made of ordered <em>steps</em>.</p>`,
      steps: [
        { caption: "A workflow file lives at .github/workflows/ci.yml — GitHub watches that folder automatically.", action: () => {}, diagramState: "workdir" },
        { caption: "The `on:` key declares the trigger — e.g. run on every push.", action: () => {}, diagramState: "workdir" },
        { caption: "A `jobs:` block defines what happens: check out the code, install dependencies, run tests.", action: () => {}, diagramState: "staged" },
        { caption: "Push to GitHub, and Actions runs this automatically on their servers — no local trigger needed.", action: () => {}, diagramState: "committed" },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Write a basic CI workflow",
        goal: "Author `.github/workflows/ci.yml` so it triggers on every push and runs a step that executes your test suite.",
        filename: ".github/workflows/ci.yml",
        starterContent: "# TODO: name this workflow and wire up the trigger + test step\n",
        hints: [
          "You need a top-level `on:` key that includes `push`.",
          "You need a `jobs:` block with at least one job containing `steps:`.",
          "One step should actually run tests, e.g. `run: npm test`.",
        ],
        solution: "name: CI\non:\n  push:\n    branches: [main]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm install\n      - run: npm test",
        check: (content) => /on:/.test(content) && /push/.test(content) && /jobs:/.test(content) && /steps:/.test(content) && /run:/.test(content),
      },
      {
        type: "file-edit",
        title: "Also run on pull requests",
        goal: "Extend the trigger so the workflow runs on pull requests too, not just direct pushes — this is what lets CI check a PR before it's merged.",
        filename: ".github/workflows/ci.yml",
        starterContent: "name: CI\non:\n  push:\n    branches: [main]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test\n",
        hints: ["Add `pull_request:` alongside `push:` under the `on:` key."],
        solution: "name: CI\non:\n  push:\n    branches: [main]\n  pull_request:\n    branches: [main]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test",
        check: (content) => /on:/.test(content) && /push/.test(content) && /pull_request/.test(content) && /jobs:/.test(content),
      },
      {
        type: "file-edit",
        title: "Add a second job",
        goal: "Add a second job (e.g. a `lint` job) that runs alongside your `test` job, so linting and testing happen independently.",
        filename: ".github/workflows/ci.yml",
        starterContent: "name: CI\non:\n  push:\n    branches: [main]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test\n",
        hints: ["Under `jobs:`, add a sibling key like `lint:` at the same indentation as `test:`, with its own `runs-on:` and `steps:`."],
        solution: "name: CI\non:\n  push:\n    branches: [main]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test\n  lint:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm run lint",
        check: (content) => {
          const jobsIdx = content.indexOf("jobs:");
          if (jobsIdx === -1) return false;
          const jobsSection = content.slice(jobsIdx + "jobs:".length);
          const jobNames = (jobsSection.match(/^\s{2}[\w-]+:\s*$/gm) || []).length;
          return jobNames >= 2;
        },
      },
      {
        type: "file-edit",
        title: "Recall the right gh command to watch a run",
        goal: "Type the `gh` CLI command that lists recent GitHub Actions workflow runs for the current repository.",
        filename: "terminal answer",
        starterContent: "",
        hints: ["The subcommand group for Actions in `gh` is `run`.", "Try `gh run list`."],
        solution: "gh run list",
        check: (content) => /^gh\s+run\s+list\b/.test(content.trim()),
      },
    ],
    quiz: [
      {
        q: "Where do GitHub Actions workflow files live in a repository?",
        options: [".github/actions/", ".github/workflows/", "workflows/", ".ci/"],
        answer: 1,
      },
      {
        q: "What does the `on:` key in a workflow file control?",
        options: ["Which branch to merge into", "What event triggers the workflow (push, pull_request, schedule, etc.)", "The commit message format", "Who can approve the workflow"],
        answer: 1,
      },
      {
        q: "Why run CI on pull requests, not just on pushes to main?",
        options: [
          "It's required by GitHub, no choice involved",
          "So problems are caught before code merges into main, not after",
          "PRs run faster than pushes",
          "It disables branch protection",
        ],
        answer: 1,
      },
    ],
  };

  C["7-2"] = {
    id: "7-2",
    title: "GitHub Pages",
    reference: "Not covered in the companion handbook (it focuses on Git workflows and GUI tools, not GitHub's hosting features) — this is a bonus platform feature beyond the crash course.",
    visualization: "workflow",
    explanation: {
      intro: `<p><strong>GitHub Pages</strong> turns a repository into a free static website. You pick a source
      — usually the <code>main</code> branch, or a dedicated <code>gh-pages</code> branch, or a
      <code>/docs</code> folder — and GitHub builds and serves whatever HTML/CSS/JS is there at a
      <code>username.github.io</code> URL (or a custom domain you attach).</p>
      <p>It's commonly used for project documentation, portfolios, and — fittingly — course sites just like
      this one.</p>`,
      steps: [
        { caption: "A repo has an index.html at its root — that's all a static site needs.", action: () => {}, diagramState: "workdir" },
        { caption: "In repo Settings → Pages, you choose a source: a branch (and optionally a folder like /docs).", action: () => {}, diagramState: "staged" },
        { caption: "GitHub builds and publishes it at https://username.github.io/repo-name/.", action: () => {}, diagramState: "committed" },
        { caption: "Push an update to that branch, and the live site updates within a minute or two — no separate deploy step needed.", action: () => {} },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Author a minimal Pages-ready homepage",
        goal: "Write a minimal `index.html` that would work as a GitHub Pages homepage — a valid HTML document with a `<title>` and some visible content.",
        filename: "index.html",
        starterContent: "<!-- TODO: write a minimal valid HTML page -->\n",
        hints: ["Needs `<html>`, a `<head>` with `<title>`, and a `<body>` with visible content."],
        solution: "<!doctype html>\n<html>\n<head><title>My Project</title></head>\n<body><h1>Welcome</h1></body>\n</html>",
        check: (content) => /<html/i.test(content) && /<title>/i.test(content) && /<body/i.test(content),
      },
      {
        type: "file-edit",
        title: "Decide the publishing source",
        goal: "Write one sentence stating which branch and folder you'd configure as the Pages source for a docs site kept in a `/docs` folder on `main`, and why.",
        filename: "settings note",
        starterContent: "",
        hints: ["Mention both the branch name (`main`) and the folder (`/docs`)."],
        solution: "I'd set the source to the main branch, /docs folder, since that keeps the published site's files separate from the rest of the project without needing a dedicated branch.",
        check: (content) => /main/i.test(content) && /docs/i.test(content),
      },
      {
        type: "file-edit",
        title: "Custom domains need HTTPS too",
        goal: "Write the name of the file GitHub Pages uses to remember a custom domain, and note that GitHub can auto-provision an HTTPS certificate for it.",
        filename: "notes",
        starterContent: "",
        hints: ["The file is literally named `CNAME`, placed at the repo root.", "Mention HTTPS/certificate."],
        solution: "A file named CNAME at the repository root holds the custom domain. GitHub Pages can automatically provision and renew an HTTPS certificate for it.",
        check: (content) => /cname/i.test(content) && /https|certificate/i.test(content),
      },
      {
        type: "file-edit",
        title: "Recall the gh command to check a Pages deployment",
        goal: "Type the `gh` CLI command family used to inspect deployments for a repo (hint: it's not Pages-specific — Pages deployments show up alongside other GitHub deployments via the `api` or `run` commands).",
        filename: "terminal answer",
        starterContent: "",
        hints: ["Try `gh run list` — Pages builds show up as workflow runs too."],
        solution: "gh run list",
        check: (content) => /^gh\s+(run\s+list|api\s+)/.test(content.trim()),
      },
    ],
    quiz: [
      {
        q: "What does GitHub Pages actually do?",
        options: [
          "Runs your test suite",
          "Serves the contents of your repository as a static website",
          "Backs up your commits",
          "Manages pull request reviews",
        ],
        answer: 1,
      },
      {
        q: "Where can a Pages site be published from?",
        options: ["Only a branch called gh-pages, nothing else", "A chosen branch, optionally restricted to a /docs folder", "Only from a paid GitHub plan", "Only from GitHub Actions artifacts, never a branch"],
        answer: 1,
      },
      {
        q: "What file tells GitHub Pages about a custom domain?",
        options: ["DOMAIN.txt", "CNAME", "pages.config", "index.domain"],
        answer: 1,
      },
    ],
  };

  C["7-3"] = {
    id: "7-3",
    title: "Branch Protection & CODEOWNERS",
    reference: "Not covered in the companion handbook — repository governance features are beyond its scope (it covers the Git workflow itself, e.g. \"Working with Teams\", pp. 26–27, but not GitHub's admin-side controls).",
    visualization: "workflow",
    explanation: {
      intro: `<p><strong>Branch protection rules</strong> stop risky things from happening directly on important
      branches (usually <code>main</code>): blocking force-pushes, requiring pull request reviews before
      merging, requiring CI checks to pass first, and preventing the branch from being deleted.</p>
      <p><strong>CODEOWNERS</strong> is a plain-text file (<code>.github/CODEOWNERS</code>) that maps file
      paths to the people or teams responsible for them. Combined with a "require review from Code Owners"
      protection rule, GitHub automatically requests a review from the right person whenever a matching file
      changes.</p>`,
      steps: [
        { caption: "Without protection, anyone with write access can push straight to main — including force-pushes that rewrite history.", action: () => {}, diagramState: "workdir" },
        { caption: "A branch protection rule on `main` can require pull requests, passing CI, and reviews before merging.", action: () => {}, diagramState: "staged" },
        { caption: "A CODEOWNERS file maps paths like /api/ to @backend-team — GitHub auto-requests their review on matching changes.", action: () => {}, diagramState: "staged" },
        { caption: "Together: main stays stable, and the right eyes see the right changes automatically.", action: () => {}, diagramState: "committed" },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Write a CODEOWNERS file",
        goal: "Author a `.github/CODEOWNERS` file: assign `@frontend-team` to everything under `/src/ui/`, and `@backend-team` to everything under `/src/api/`.",
        filename: ".github/CODEOWNERS",
        starterContent: "# path                owner\n",
        hints: ["Each line is: a path pattern, then one or more @owners, separated by whitespace.", "e.g. `/src/ui/ @frontend-team`"],
        solution: "/src/ui/  @frontend-team\n/src/api/ @backend-team",
        check: (content) => /\/src\/ui\/?\s+@frontend-team/.test(content) && /\/src\/api\/?\s+@backend-team/.test(content),
      },
      {
        type: "file-edit",
        title: "Cover the whole repo with a fallback owner",
        goal: "Add a catch-all rule to the CODEOWNERS file so any file NOT matched by a more specific rule defaults to `@maintainers`.",
        filename: ".github/CODEOWNERS",
        starterContent: "/src/ui/  @frontend-team\n/src/api/ @backend-team\n",
        hints: ["A single `*` pattern matches everything — put it first, since CODEOWNERS uses \"last match wins\" for anything more specific."],
        solution: "* @maintainers\n/src/ui/  @frontend-team\n/src/api/ @backend-team",
        check: (content) => /^\*\s+@maintainers/m.test(content) && /@frontend-team/.test(content),
      },
      {
        type: "file-edit",
        title: "Pick the right protection settings",
        goal: "List three branch protection settings you'd enable on `main` for a team of 5 engineers shipping weekly, and briefly say why each matters.",
        filename: "protection checklist",
        starterContent: "",
        hints: ["Consider: require pull request before merging, require status checks (CI) to pass, require review approvals, block force pushes, require CODEOWNERS review."],
        solution: "1) Require a pull request before merging — no direct pushes to main. 2) Require status checks (CI) to pass — broken code can't merge. 3) Block force-pushes — history on main can't be rewritten out from under the team.",
        check: (content) => {
          const hits = ["pull request", "status check", "ci", "force", "review"].filter((k) => content.toLowerCase().includes(k));
          return hits.length >= 3;
        },
      },
      {
        type: "file-edit",
        title: "Recall the gh command to view protection rules",
        goal: "Type the `gh api` command shape you'd use to inspect branch protection settings for `main` via the GitHub API (exact repo name isn't important — focus on getting the command shape right).",
        filename: "terminal answer",
        starterContent: "",
        hints: ["Branch protection lives under `repos/{owner}/{repo}/branches/{branch}/protection` in the REST API.", "`gh api repos/OWNER/REPO/branches/main/protection`"],
        solution: "gh api repos/OWNER/REPO/branches/main/protection",
        check: (content) => /^gh\s+api\s+.*branches\/main\/protection/.test(content.trim()),
      },
    ],
    quiz: [
      {
        q: "What does a branch protection rule on `main` typically prevent?",
        options: [
          "Anyone from ever reading the code",
          "Direct unreviewed pushes, force-pushes, or merges without passing checks",
          "Cloning the repository",
          "Creating new branches anywhere in the repo",
        ],
        answer: 1,
      },
      {
        q: "What does a CODEOWNERS file do?",
        options: [
          "Deletes files owned by inactive users",
          "Maps file paths to the people/teams who should review changes to them",
          "Lists who is allowed to clone the repo",
          "Sets file permissions on disk",
        ],
        answer: 1,
      },
    ],
  };

  C["7-4"] = {
    id: "7-4",
    title: "The GitHub CLI (gh)",
    reference: "Not covered in the companion handbook — it walks through GitHub Desktop (pp. 52–55) and VS Code integration (pp. 57–59) as GUI options, but not the command-line `gh` tool.",
    visualization: "workflow",
    explanation: {
      intro: `<p>The <strong>GitHub CLI</strong> (<code>gh</code>) brings GitHub-specific actions — the things
      you'd otherwise click through on github.com — into your terminal: creating pull requests, browsing
      issues, checking CI runs, even reviewing a diff, all without leaving the command line.</p>
      <p>It complements <code>git</code> rather than replacing it: <code>git</code> handles your local history
      and remotes, <code>gh</code> handles GitHub's PRs, issues, releases, and Actions runs.</p>`,
      steps: [
        { caption: "`gh repo create` sets up a new GitHub repository straight from your terminal.", action: () => {}, diagramState: "workdir" },
        { caption: "`gh pr create` opens a pull request for your current branch — no browser needed.", action: () => {}, diagramState: "staged" },
        { caption: "`gh pr view --web` or `gh issue list` let you browse without ever leaving the terminal.", action: () => {}, diagramState: "committed" },
        { caption: "`gh pr merge` merges it once it's approved — the whole PR lifecycle, from the command line.", action: () => {} },
      ],
    },
    practices: [
      {
        type: "file-edit",
        title: "Create a pull request from the CLI",
        goal: "Type the `gh` command to open a pull request titled \"Add login page\" with the body \"Implements the new login flow.\"",
        filename: "terminal answer",
        starterContent: "",
        hints: ["`gh pr create --title \"...\" --body \"...\"`"],
        solution: 'gh pr create --title "Add login page" --body "Implements the new login flow."',
        check: (content) => /^gh\s+pr\s+create\b/.test(content.trim()) && /--title/.test(content) && /--body/.test(content),
      },
      {
        type: "file-edit",
        title: "List open issues",
        goal: "Type the `gh` command that lists open issues in the current repository.",
        filename: "terminal answer",
        starterContent: "",
        hints: ["`gh issue list`"],
        solution: "gh issue list",
        check: (content) => /^gh\s+issue\s+list\b/.test(content.trim()),
      },
      {
        type: "file-edit",
        title: "Clone a repository by owner/name",
        goal: "Type the `gh` command to clone the repository `octocat/hello-world`.",
        filename: "terminal answer",
        starterContent: "",
        hints: ["`gh repo clone owner/repo`"],
        solution: "gh repo clone octocat/hello-world",
        check: (content) => /^gh\s+repo\s+clone\s+\S+\/\S+/.test(content.trim()),
      },
      {
        type: "file-edit",
        title: "Merge an approved pull request",
        goal: "Type the `gh` command to merge pull request #42 using a squash merge.",
        filename: "terminal answer",
        starterContent: "",
        hints: ["`gh pr merge <number> --squash`"],
        solution: "gh pr merge 42 --squash",
        check: (content) => /^gh\s+pr\s+merge\s+42\b/.test(content.trim()) && /--squash/.test(content),
      },
    ],
    quiz: [
      {
        q: "What is `gh` for, relative to `git`?",
        options: [
          "A full replacement for git",
          "A CLI for GitHub-specific actions (PRs, issues, releases) that complements git's local/remote history commands",
          "A GUI-only tool",
          "An alternative version control system",
        ],
        answer: 1,
      },
      {
        q: "Which command opens a new pull request from the terminal?",
        options: ["git pr new", "gh pr create", "git request-pull --open", "gh open pr"],
        answer: 1,
      },
      {
        q: "Which command lists open issues in the current repository?",
        options: ["gh issue list", "git issues", "gh list issues", "git log --issues"],
        answer: 0,
      },
    ],
  };
})();
