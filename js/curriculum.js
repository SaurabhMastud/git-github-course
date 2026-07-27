/* Curriculum map: the full course structure, basics -> mastery.
   status: "ready" (fully built: visualization + narration + sandbox + quiz)
           "coming-soon" (placeholder, not authored yet) */

const CURRICULUM = [
  {
    id: "m1",
    title: "Module 1 · Foundations",
    summary: "What version control is, installing Git, and your first commits.",
    icon: "seedling",
    chapters: [
      { id: "1-1", title: "Why Version Control? Why Git?", status: "ready" },
      { id: "1-2", title: "Installing & Configuring Git", status: "ready" },
      { id: "1-3", title: "Your First Repo: init, add, commit", status: "ready" },
      { id: "1-4", title: "status, diff, log & .gitignore", status: "ready" },
    ],
  },
  {
    id: "m2",
    title: "Module 2 · Branching & Merging",
    summary: "The core superpower of Git: parallel lines of work.",
    icon: "git-branch",
    chapters: [
      { id: "2-1", title: "Branches: Parallel Timelines", status: "ready" },
      { id: "2-2", title: "Merging Branches Together", status: "ready" },
      { id: "2-3", title: "Merge Conflicts (and how to survive them)", status: "ready" },
      { id: "2-4", title: "Rebasing: A Cleaner History", status: "ready" },
    ],
  },
  {
    id: "m3",
    title: "Module 3 · Undoing Things",
    summary: "Every safety net Git gives you when things go wrong.",
    icon: "undo",
    chapters: [
      { id: "3-1", title: "git restore & unstaging files", status: "ready" },
      { id: "3-2", title: "git reset: soft, mixed & hard", status: "ready" },
      { id: "3-3", title: "git revert: undoing in public", status: "ready" },
      { id: "3-4", title: "Stashing work in progress", status: "ready" },
    ],
  },
  {
    id: "m4",
    title: "Module 4 · Remotes & GitHub Basics",
    summary: "Taking your repo to the cloud and working with others.",
    icon: "cloud",
    chapters: [
      { id: "4-1", title: "Remotes: clone, fetch, pull, push", status: "ready" },
      { id: "4-2", title: "Creating a GitHub Repo & README", status: "ready" },
      { id: "4-3", title: "Forking & Pull Requests", status: "ready" },
      { id: "4-4", title: "Issues, Projects & the GitHub UI", status: "ready" },
    ],
  },
  {
    id: "m5",
    title: "Module 5 · Team Workflows",
    summary: "How real teams branch, review, and ship together.",
    icon: "users",
    chapters: [
      { id: "5-1", title: "Branching Strategies (Git Flow, GitHub Flow, Trunk-based)", status: "ready" },
      { id: "5-2", title: "Code Review & PR Etiquette", status: "ready" },
      { id: "5-3", title: "Resolving Conflicts in a Pull Request", status: "ready" },
    ],
  },
  {
    id: "m6",
    title: "Module 6 · Advanced Git",
    summary: "Power tools for rewriting, inspecting, and debugging history.",
    icon: "wrench",
    chapters: [
      { id: "6-1", title: "Interactive Rebase (squash, reorder, edit)", status: "ready" },
      { id: "6-2", title: "Cherry-picking Commits", status: "ready" },
      { id: "6-3", title: "Git Hooks", status: "ready" },
      { id: "6-4", title: "Submodules & Subtrees", status: "ready" },
      { id: "6-5", title: "Tags & Releases", status: "ready" },
      { id: "6-6", title: "Git Internals: objects, blobs, trees, refs", status: "ready" },
      { id: "6-7", title: "git bisect: hunting down bugs", status: "ready" },
      { id: "6-8", title: "Worktrees", status: "ready" },
    ],
  },
  {
    id: "m7",
    title: "Module 7 · Advanced GitHub",
    summary: "Automation, publishing, and governance on GitHub.",
    icon: "github",
    chapters: [
      { id: "7-1", title: "GitHub Actions & CI Basics", status: "ready" },
      { id: "7-2", title: "GitHub Pages", status: "ready" },
      { id: "7-3", title: "Branch Protection & CODEOWNERS", status: "ready" },
      { id: "7-4", title: "The GitHub CLI (gh)", status: "ready" },
    ],
  },
  {
    id: "m8",
    title: "Module 8 · Mastery & Best Practices",
    summary: "Habits that separate proficient users from masters.",
    icon: "trophy",
    chapters: [
      { id: "8-1", title: "Writing Great Commit Messages", status: "ready" },
      { id: "8-2", title: ".gitignore, .gitattributes & Git LFS", status: "ready" },
      { id: "8-3", title: "Signing Commits & Basic Git Security", status: "ready" },
      { id: "8-4", title: "Capstone: Simulate a Real Team Project", status: "ready" },
    ],
  },
];

function flattenChapters() {
  const out = [];
  for (const mod of CURRICULUM) {
    for (const ch of mod.chapters) {
      out.push({ ...ch, moduleId: mod.id, moduleTitle: mod.title });
    }
  }
  return out;
}

function findChapterMeta(chapterId) {
  return flattenChapters().find((c) => c.id === chapterId) || null;
}

function findModule(moduleId) {
  return CURRICULUM.find((m) => m.id === moduleId) || null;
}

function neighborChapters(chapterId) {
  const flat = flattenChapters();
  const idx = flat.findIndex((c) => c.id === chapterId);
  return {
    prev: idx > 0 ? flat[idx - 1] : null,
    next: idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null,
  };
}

function neighborModules(moduleId) {
  const idx = CURRICULUM.findIndex((m) => m.id === moduleId);
  return {
    prev: idx > 0 ? CURRICULUM[idx - 1] : null,
    next: idx >= 0 && idx < CURRICULUM.length - 1 ? CURRICULUM[idx + 1] : null,
  };
}

function courseStats() {
  const flat = flattenChapters();
  const ready = flat.filter((c) => c.status === "ready");
  let exerciseCount = 0;
  if (window.CHAPTER_CONTENT) {
    for (const ch of ready) {
      const content = window.CHAPTER_CONTENT[ch.id];
      if (content && Array.isArray(content.practices)) exerciseCount += content.practices.length;
    }
  }
  return {
    modules: CURRICULUM.length,
    chapters: flat.length,
    readyChapters: ready.length,
    exercises: exerciseCount,
  };
}

window.CURRICULUM = CURRICULUM;
window.flattenChapters = flattenChapters;
window.findChapterMeta = findChapterMeta;
window.findModule = findModule;
window.neighborChapters = neighborChapters;
window.neighborModules = neighborModules;
window.courseStats = courseStats;
