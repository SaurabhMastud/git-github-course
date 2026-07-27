/* Final Certification Exam — practical tasks graded against the same simulated
   Git engine used throughout the course. Scoped to what the live modules
   actually teach (Foundations + Branching & Merging); grows as more modules
   are authored. */
(function () {
  const ranCmd = (e, prefix) => e.history.some((c) => c.trim().toLowerCase().startsWith(prefix));

  window.EXAM_META = {
    title: "Final Certification Exam",
    subtitle: "Prove your practical Git skills — no multiple choice, just the terminal.",
    passRatio: 0.75,
    covers: "Modules 1–2: Foundations, Branching & Merging",
  };

  window.EXAM_TASKS = [
    {
      title: "Initialize & commit",
      goal: 'Initialize a repository, create `project.md`, and make your first commit with the message "Initial commit".',
      hints: ["`git init`, `touch project.md`, `git add project.md`, then commit."],
      solution: ["git init", "touch project.md", "git add project.md", 'git commit -m "Initial commit"'],
      check: (e) => { const h = e.headCommitId(); return !!h && "project.md" in e.commit(h).files; },
    },
    {
      title: "Branch independently",
      goal: "Create a branch called `release`, switch to it, and commit a change there — without touching `main`.",
      setup: ["git init", "touch project.md", "git add project.md", 'git commit -m "Initial commit"'],
      hints: ["`git checkout -b release`, edit the file, `git add`, then commit."],
      solution: ["git checkout -b release", 'echo "v2" > project.md', "git add project.md", 'git commit -m "Release prep"'],
      check: (e) => e.currentBranch() === "release" && e.branches.release !== e.branches.main,
    },
    {
      title: "Fast-forward merge",
      goal: "`release` is ahead of `main`, which hasn't moved. Merge `release` into `main`.",
      setup: [
        "git init", "touch project.md", "git add project.md", 'git commit -m "Initial commit"',
        "git checkout -b release", 'echo "v2" > project.md', "git add project.md", 'git commit -m "Release prep"',
        "git checkout main",
      ],
      hints: ["Just `git merge release` while on `main`."],
      solution: ["git merge release"],
      check: (e) => e.branches.main === e.branches.release,
    },
    {
      title: "Three-way merge",
      goal: "`main` and `feature` each changed a different file since diverging. Merge `feature` into `main` and produce a real merge commit.",
      setup: [
        "git init", "touch project.md", "git add project.md", 'git commit -m "Initial commit"',
        "git branch feature",
        'echo "main-update" > project.md', "git add project.md", 'git commit -m "Update on main"',
        "git checkout feature",
        "touch feature.md", 'echo "new" > feature.md', "git add feature.md", 'git commit -m "Feature work"',
        "git checkout main",
      ],
      hints: ["`git merge feature` — since both sides changed different things, Git needs a merge commit."],
      solution: ["git merge feature"],
      check: (e) => { const h = e.commit(e.branches.main); return h && h.parents.length === 2; },
    },
    {
      title: "Resolve a conflict",
      goal: "A merge conflict is already waiting in `config.js`. Resolve it, stage the fix, and complete the merge.",
      setup: [
        "git init", "touch config.js", "git add config.js", 'git commit -m "Initial commit"',
        "git branch feature",
        'echo "version-A" > config.js', "git add config.js", 'git commit -m "Version A"',
        "git checkout feature",
        'echo "version-B" > config.js', "git add config.js", 'git commit -m "Version B"',
        "git checkout main",
        "git merge feature",
      ],
      hints: ['Overwrite the file with your resolution, e.g. `echo "resolved" > config.js`, then `git add config.js` and commit.'],
      solution: ['echo "resolved" > config.js', "git add config.js", 'git commit -m "Resolve conflict"'],
      check: (e) => { if (e.conflict) return false; const h = e.commit(e.branches.main); return h && h.parents.length === 2; },
    },
    {
      title: "Rebase for a linear history",
      goal: "While on `feature`, rebase it onto `main` so there's a single straight line of commits.",
      setup: [
        "git init", "touch project.md", "git add project.md", 'git commit -m "Initial commit"',
        "git branch feature",
        'echo "main-update" > project.md', "git add project.md", 'git commit -m "Update on main"',
        "git checkout feature",
        'echo "feature-update" >> project.md', "git add project.md", 'git commit -m "Feature work"',
      ],
      hints: ["`git rebase main` while checked out on `feature`."],
      solution: ["git rebase main"],
      check: (e) => e.currentBranch() === "feature" && e.isAncestor(e.branches.main, e.branches.feature) && e.branches.main !== e.branches.feature,
    },
    {
      title: "Diagnose before you act",
      goal: "A file has been edited but not staged. Use `git status` to see it, then `git diff` to see exactly what changed, before staging and committing it.",
      setup: ["git init", "touch project.md", "git add project.md", 'git commit -m "Initial commit"', 'echo "changed" > project.md'],
      hints: ["Run `git status`, then `git diff`, then `git add project.md` and commit."],
      solution: ["git status", "git diff", "git add project.md", 'git commit -m "Update project"'],
      check: (e) => {
        if (!ranCmd(e, "git status") || !ranCmd(e, "git diff")) return false;
        let id = e.headCommitId(), count = 0;
        while (id) { count++; id = e.commits[id].parents[0]; }
        return count >= 2;
      },
    },
    {
      title: "Capstone: full mini-workflow",
      goal: "Starting from a fresh repo: make an initial commit, branch off as `dev`, commit a change there, switch back to `main`, and merge `dev` in.",
      hints: [
        "This combines everything: `git init` → commit → `git checkout -b dev` → edit → commit → `git checkout main` → `git merge dev`.",
      ],
      solution: [
        "git init", "touch app.md", "git add app.md", 'git commit -m "Initial commit"',
        "git checkout -b dev", 'echo "dev work" > app.md', "git add app.md", 'git commit -m "Dev work"',
        "git checkout main", "git merge dev",
      ],
      check: (e) => e.currentBranch() === "main" && e.branches.main === e.branches.dev && !!e.commit(e.branches.main),
    },
  ];
})();
