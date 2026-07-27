/* gitEngine.js
   A small, self-contained simulation of Git's core model, built for teaching.
   It is NOT a real git implementation — it models commits/branches/refs/index/
   working-directory well enough that the standard commands behave the way a
   learner would expect, so the visualizer and exercises stay honest. */

function shortId() {
  return Math.random().toString(16).slice(2, 9);
}

class GitEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.initialized = false;
    this.commits = {};        // id -> {id, parents:[id], message, files:{name:content}, timestamp}
    this.branches = {};       // name -> commitId
    this.HEAD = { type: "branch", ref: "main" };
    this.index = {};          // staged snapshot: name -> content
    this.workdir = {};        // working directory files: name -> content
    this.lastCommitFiles = {}; // files as of HEAD commit (for diff/status)
    this.stash = [];          // [{id, message, index, workdir}]
    this.tags = {};           // name -> commitId
    this.remotes = { origin: null }; // origin: { branches: {name: commitId} } | null
    this.conflict = null;     // {branch, files:[name]} while a merge conflict is active
    this.history = [];        // executed command strings, for transcript display
  }

  // ---------- helpers ----------

  headCommitId() {
    if (this.HEAD.type === "branch") return this.branches[this.HEAD.ref] || null;
    return this.HEAD.ref;
  }

  currentBranch() {
    return this.HEAD.type === "branch" ? this.HEAD.ref : null;
  }

  commit(id) {
    return this.commits[id] || null;
  }

  isAncestor(ancestorId, descendantId) {
    if (ancestorId === descendantId) return true;
    const seen = new Set();
    const stack = [descendantId];
    while (stack.length) {
      const cur = stack.pop();
      if (cur === ancestorId) return true;
      if (seen.has(cur)) continue;
      seen.add(cur);
      const c = this.commit(cur);
      if (c) stack.push(...c.parents);
    }
    return false;
  }

  snapshotFiles() {
    return { ...this.lastCommitFiles, ...this.index };
  }

  hasUncommittedChanges() {
    const staged = Object.keys(this.index).length > 0;
    const modified = Object.keys(this.workdir).some(
      (f) => this.workdir[f] !== (this.lastCommitFiles[f] ?? this.index[f])
    );
    const untracked = Object.keys(this.workdir).some(
      (f) => !(f in this.lastCommitFiles) && !(f in this.index)
    );
    return { staged, modified, untracked };
  }

  ensureInit() {
    if (!this.initialized) throw new Error("not a git repository (run `git init` first)");
  }

  makeCommit(message, parents) {
    const id = shortId();
    const files = { ...(parents[0] ? this.commits[parents[0]].files : {}), ...this.index };
    this.commits[id] = { id, parents: [...parents], message, files, timestamp: Date.now() };
    return id;
  }

  // ---------- public command entrypoint ----------

  run(line) {
    const raw = line.trim();
    if (!raw) return { output: "", error: false };
    this.history.push(raw);
    try {
      const out = this.dispatch(raw);
      return { output: out ?? "", error: false };
    } catch (e) {
      return { output: e.message, error: true };
    }
  }

  dispatch(raw) {
    const tokens = tokenize(raw);
    const cmd = tokens[0];

    if (cmd === "touch") return this.cmdTouch(tokens.slice(1));
    if (cmd === "rm") return this.cmdRm(tokens.slice(1));
    if (cmd === "cat") return this.cmdCat(tokens.slice(1));
    if (cmd === "echo") return this.cmdEcho(tokens.slice(1), raw);
    if (cmd === "ls") return Object.keys(this.workdir).join("  ") || "(empty)";
    if (cmd === "clear") return "\x1bCLEAR\x1b";

    if (cmd !== "git") {
      throw new Error(`command not found: ${cmd}`);
    }
    const sub = tokens[1];
    const args = tokens.slice(2);

    switch (sub) {
      case "init": return this.cmdInit();
      case "status": return this.cmdStatus();
      case "add": return this.cmdAdd(args);
      case "commit": return this.cmdCommit(args);
      case "log": return this.cmdLog(args);
      case "diff": return this.cmdDiff(args);
      case "branch": return this.cmdBranch(args);
      case "checkout": return this.cmdCheckout(args);
      case "switch": return this.cmdSwitch(args);
      case "merge": return this.cmdMerge(args);
      case "rebase": return this.cmdRebase(args);
      case "reset": return this.cmdReset(args);
      case "revert": return this.cmdRevert(args);
      case "stash": return this.cmdStash(args);
      case "cherry-pick": return this.cmdCherryPick(args);
      case "tag": return this.cmdTag(args);
      case "remote": return this.cmdRemote(args);
      case "clone": return this.cmdClone(args);
      case "fetch": return this.cmdFetch(args);
      case "pull": return this.cmdPull(args);
      case "push": return this.cmdPush(args);
      case "restore": return this.cmdRestore(args);
      case "submodule": return this.cmdSubmodule(args);
      case "bisect": return this.cmdBisect(args);
      case "worktree": return this.cmdWorktree(args);
      case "show": return this.cmdShow(args);
      case undefined: throw new Error("usage: git <command> [<args>]");
      default: throw new Error(`git: '${sub}' is not a recognized command in this sandbox`);
    }
  }

  // ---------- file system commands ----------

  cmdTouch(args) {
    if (!args.length) throw new Error("usage: touch <file>");
    for (const f of args) if (!(f in this.workdir)) this.workdir[f] = "";
    return "";
  }

  cmdRm(args) {
    if (!args.length) throw new Error("usage: rm <file>");
    for (const f of args) delete this.workdir[f];
    return "";
  }

  cmdCat(args) {
    const f = args[0];
    if (!f) throw new Error("usage: cat <file>");
    if (!(f in this.workdir)) throw new Error(`cat: ${f}: No such file`);
    return this.workdir[f] || "(empty file)";
  }

  cmdEcho(args, raw) {
    const m = raw.match(/echo\s+"([^"]*)"\s*(>>|>)\s*(\S+)/) || raw.match(/echo\s+(\S+)\s*(>>|>)\s*(\S+)/);
    if (!m) throw new Error('usage: echo "text" > file   (or  >>  to append)');
    const [, text, op, file] = m;
    if (op === ">") this.workdir[file] = text;
    else this.workdir[file] = (this.workdir[file] || "") + "\n" + text;
    return "";
  }

  // ---------- git commands ----------

  cmdInit() {
    if (this.initialized) return "Reinitialized existing Git repository";
    this.initialized = true;
    this.branches.main = null;
    this.HEAD = { type: "branch", ref: "main" };
    return "Initialized empty Git repository in .git/";
  }

  cmdStatus() {
    this.ensureInit();
    const lines = [`On branch ${this.currentBranch() ?? "(detached HEAD)"}`];
    if (this.conflict) {
      lines.push("You have unmerged paths (fix conflicts and run \"git add\" then \"git commit\")");
      lines.push("  both modified:   " + this.conflict.files.join(", "));
      return lines.join("\n");
    }
    const staged = Object.keys(this.index);
    const known = new Set([...Object.keys(this.lastCommitFiles), ...Object.keys(this.index)]);
    const modified = Object.keys(this.workdir).filter(
      (f) => known.has(f) && this.workdir[f] !== (this.index[f] ?? this.lastCommitFiles[f])
    );
    const untracked = Object.keys(this.workdir).filter((f) => !known.has(f));

    if (staged.length) {
      lines.push("Changes to be committed:");
      staged.forEach((f) => lines.push(`  new file/modified:   ${f}`));
    }
    if (modified.length) {
      lines.push("Changes not staged for commit:");
      modified.forEach((f) => lines.push(`  modified:   ${f}`));
    }
    if (untracked.length) {
      lines.push("Untracked files:");
      untracked.forEach((f) => lines.push(`  ${f}`));
    }
    if (!staged.length && !modified.length && !untracked.length) {
      lines.push("nothing to commit, working tree clean");
    }
    return lines.join("\n");
  }

  cmdAdd(args) {
    this.ensureInit();
    if (!args.length) throw new Error("usage: git add <file>|.");
    const files = args[0] === "." ? Object.keys(this.workdir) : args;
    for (const f of files) {
      if (!(f in this.workdir)) throw new Error(`pathspec '${f}' did not match any files`);
      this.index[f] = this.workdir[f];
      if (this.conflict) this.conflict.resolved.add(f);
    }
    return "";
  }

  cmdCommit(args) {
    this.ensureInit();
    if (this.conflict) {
      const unresolved = this.conflict.files.filter((f) => !this.conflict.resolved.has(f));
      if (unresolved.length) {
        throw new Error(`cannot commit: still unmerged: ${unresolved.join(", ")} (edit the file, then \`git add\` it)`);
      }
    }
    const mIdx = args.indexOf("-m");
    if (mIdx === -1 || !args[mIdx + 1]) throw new Error('usage: git commit -m "message"');
    const message = args.slice(mIdx + 1).join(" ").replace(/^"|"$/g, "");
    if (!Object.keys(this.index).length) throw new Error("nothing to commit, working tree clean (stage files with `git add` first)");

    let id;
    if (this.conflict) {
      id = this.makeCommitFromFiles(message, [this.conflict.ours, this.conflict.theirs], { ...this.lastCommitFiles, ...this.index });
      this.conflict = null;
    } else {
      const parentId = this.headCommitId();
      id = this.makeCommit(message, parentId ? [parentId] : []);
    }

    if (this.HEAD.type === "branch") {
      this.branches[this.HEAD.ref] = id;
    } else {
      this.HEAD = { type: "commit", ref: id };
    }
    this.lastCommitFiles = this.commits[id].files;
    this.index = {};
    return `[${this.currentBranch() ?? "detached"} ${id}] ${message}`;
  }

  cmdLog(args) {
    this.ensureInit();
    const oneline = args.includes("--oneline");
    let id = this.headCommitId();
    if (!id) return "";
    const lines = [];
    const seen = new Set();
    const stack = [id];
    const ordered = [];
    while (stack.length) {
      const cur = stack.shift();
      if (seen.has(cur)) continue;
      seen.add(cur);
      ordered.push(cur);
      const c = this.commit(cur);
      stack.push(...c.parents);
    }
    ordered.sort((a, b) => this.commits[b].timestamp - this.commits[a].timestamp);
    for (const cid of ordered) {
      const c = this.commits[cid];
      if (oneline) lines.push(`${cid} ${c.message}`);
      else lines.push(`commit ${cid}\n    ${c.message}\n`);
    }
    return lines.join("\n");
  }

  cmdDiff(args) {
    this.ensureInit();
    const staged = args.includes("--staged") || args.includes("--cached");
    const base = staged ? this.lastCommitFiles : { ...this.lastCommitFiles, ...this.index };
    const compare = staged ? this.index : this.workdir;
    const names = new Set([...Object.keys(base), ...Object.keys(compare)]);
    const lines = [];
    for (const name of names) {
      if (base[name] !== compare[name] && (staged ? name in this.index : true)) {
        if (base[name] === undefined) lines.push(`+++ ${name} (new file)`);
        else if (compare[name] === undefined) continue;
        else if (base[name] !== compare[name]) lines.push(`~~~ ${name} changed`);
      }
    }
    return lines.length ? lines.join("\n") : "(no differences)";
  }

  cmdBranch(args) {
    this.ensureInit();
    if (!args.length) {
      return Object.keys(this.branches)
        .map((b) => (b === this.currentBranch() ? `* ${b}` : `  ${b}`))
        .join("\n");
    }
    if (args[0] === "-d" || args[0] === "-D") {
      const name = args[1];
      if (name === this.currentBranch()) throw new Error(`cannot delete branch '${name}' checked out`);
      delete this.branches[name];
      return `Deleted branch ${name}`;
    }
    const name = args[0];
    if (this.branches[name]) throw new Error(`a branch named '${name}' already exists`);
    this.branches[name] = this.headCommitId();
    return "";
  }

  cmdCheckout(args) {
    this.ensureInit();
    if (args[0] === "-b") return this._createAndSwitch(args[1]);
    return this._switchTo(args[0]);
  }

  cmdSwitch(args) {
    this.ensureInit();
    if (args[0] === "-c") return this._createAndSwitch(args[1]);
    return this._switchTo(args[0]);
  }

  _createAndSwitch(name) {
    if (!name) throw new Error("branch name required");
    if (this.branches[name]) throw new Error(`a branch named '${name}' already exists`);
    this.branches[name] = this.headCommitId();
    this.HEAD = { type: "branch", ref: name };
    return `Switched to a new branch '${name}'`;
  }

  _switchTo(name) {
    if (!name) throw new Error("branch or commit required");
    const { modified, untracked } = this.hasUncommittedChanges();
    if (modified) throw new Error("cannot switch branches: you have uncommitted changes (commit or stash them first)");
    if (name in this.branches) {
      this.HEAD = { type: "branch", ref: name };
      this.lastCommitFiles = this.branches[name] ? this.commits[this.branches[name]].files : {};
    } else {
      const id = this.resolveRef(name);
      if (!id || !this.commits[id]) throw new Error(`pathspec '${name}' did not match any branch or commit`);
      this.HEAD = { type: "commit", ref: id };
      this.lastCommitFiles = this.commits[id].files;
    }
    this.workdir = { ...this.lastCommitFiles };
    this.index = {};
    void untracked;
    return `Switched to '${name}'`;
  }

  cmdMerge(args) {
    this.ensureInit();
    const other = args[0];
    if (!other || !this.branches[other]) throw new Error(`branch '${other}' not found`);
    const ours = this.headCommitId();
    const theirs = this.branches[other];

    if (!ours) { // fast-forward from nothing
      this.branches[this.currentBranch()] = theirs;
      this.lastCommitFiles = this.commits[theirs].files;
      this.workdir = { ...this.lastCommitFiles };
      return `Fast-forward to ${theirs}`;
    }
    if (this.isAncestor(theirs, ours)) return "Already up to date.";
    if (this.isAncestor(ours, theirs)) {
      this.branches[this.currentBranch()] = theirs;
      this.lastCommitFiles = this.commits[theirs].files;
      this.workdir = { ...this.lastCommitFiles };
      return `Fast-forward\n${this.currentBranch()} is now at ${theirs}`;
    }

    // three-way merge: detect file-level conflicts (same file changed differently on both sides)
    const base = this._mergeBase(ours, theirs);
    const baseFiles = base ? this.commits[base].files : {};
    const oursFiles = this.commits[ours].files;
    const theirsFiles = this.commits[theirs].files;
    const names = new Set([...Object.keys(oursFiles), ...Object.keys(theirsFiles)]);
    const conflicts = [];
    const merged = { ...oursFiles };
    for (const name of names) {
      const b = baseFiles[name];
      const o = oursFiles[name];
      const t = theirsFiles[name];
      if (o === t) { merged[name] = o; continue; }
      if (o === b) { merged[name] = t; continue; }   // only theirs changed
      if (t === b) { merged[name] = o; continue; }   // only ours changed
      conflicts.push(name);
      merged[name] = `<<<<<<< HEAD\n${o ?? ""}\n=======\n${t ?? ""}\n>>>>>>> ${other}`;
    }

    if (conflicts.length) {
      this.conflict = { branch: other, files: conflicts, ours, theirs, resolved: new Set() };
      this.workdir = merged;
      this.index = {};
      return `Auto-merging...\nCONFLICT (content): Merge conflict in ${conflicts.join(", ")}\nFix conflicts and then commit the result.`;
    }

    const id = this.makeCommitFromFiles(`Merge branch '${other}'`, [ours, theirs], merged);
    this.branches[this.currentBranch()] = id;
    this.lastCommitFiles = merged;
    this.workdir = { ...merged };
    this.index = {};
    return `Merge made by the 'recursive' strategy.`;
  }

  makeCommitFromFiles(message, parents, files) {
    const id = shortId();
    this.commits[id] = { id, parents: [...parents], message, files: { ...files }, timestamp: Date.now() };
    return id;
  }

  _mergeBase(a, b) {
    const ancestorsOfA = new Set();
    let stack = [a];
    while (stack.length) {
      const cur = stack.pop();
      if (ancestorsOfA.has(cur)) continue;
      ancestorsOfA.add(cur);
      stack.push(...this.commit(cur).parents);
    }
    stack = [b];
    const seen = new Set();
    while (stack.length) {
      const cur = stack.shift();
      if (ancestorsOfA.has(cur)) return cur;
      if (seen.has(cur)) continue;
      seen.add(cur);
      stack.push(...this.commit(cur).parents);
    }
    return null;
  }

  cmdRebase(args) {
    this.ensureInit();
    const onto = args[0];
    if (!onto || !this.branches[onto]) throw new Error(`branch '${onto}' not found`);
    const cur = this.currentBranch();
    if (!cur) throw new Error("cannot rebase in detached HEAD in this sandbox");
    const ontoId = this.branches[onto];
    const curId = this.branches[cur];
    if (this.isAncestor(ontoId, curId)) return "Current branch is already up to date.";

    const base = this._mergeBase(curId, ontoId);
    const chain = [];
    let c = curId;
    while (c && c !== base) { chain.unshift(c); c = this.commits[c].parents[0]; }

    let parent = ontoId;
    for (const oldId of chain) {
      const old = this.commits[oldId];
      const newFiles = { ...this.commits[parent].files, ...diffOnly(base ? this.commits[base].files : {}, old.files) };
      parent = this.makeCommitFromFiles(old.message, [parent], newFiles);
    }
    this.branches[cur] = parent;
    this.lastCommitFiles = this.commits[parent].files;
    this.workdir = { ...this.lastCommitFiles };
    this.index = {};
    return `Successfully rebased and updated refs/heads/${cur}.`;
  }

  resolveRef(ref) {
    if (!ref) return this.headCommitId();
    if (ref === "HEAD") return this.headCommitId();
    let m = ref.match(/^HEAD~(\d+)$/);
    if (m) {
      let id = this.headCommitId();
      let n = parseInt(m[1], 10);
      while (n-- > 0 && id) id = this.commits[id].parents[0];
      return id || null;
    }
    m = ref.match(/^HEAD(\^+)$/);
    if (m) {
      let id = this.headCommitId();
      let n = m[1].length;
      while (n-- > 0 && id) id = this.commits[id].parents[0];
      return id || null;
    }
    if (this.branches[ref]) return this.branches[ref];
    if (this.tags[ref]) return this.tags[ref];
    if (this.commits[ref]) return ref;
    return null;
  }

  cmdReset(args) {
    this.ensureInit();
    let mode = "mixed";
    let target = args[0];
    if (target === "--soft" || target === "--mixed" || target === "--hard") {
      mode = target.slice(2);
      target = args[1];
    }
    target = target || "HEAD";
    const id = this.resolveRef(target);
    if (!id || !this.commits[id]) throw new Error(`unknown revision: ${target}`);

    const oldHeadFiles = this.headCommitId() ? this.commits[this.headCommitId()].files : {};
    const newHeadFiles = this.commits[id].files;

    if (this.currentBranch()) this.branches[this.currentBranch()] = id;
    else this.HEAD = { type: "commit", ref: id };

    if (mode === "soft") {
      // the commits being "undone" reappear staged, exactly like real git
      const reappearing = diffOnly(newHeadFiles, oldHeadFiles);
      this.index = { ...this.index, ...reappearing };
    } else if (mode === "mixed") {
      this.index = {};
    } else if (mode === "hard") {
      this.index = {};
      this.workdir = { ...newHeadFiles };
    }
    this.lastCommitFiles = newHeadFiles;
    return `HEAD is now at ${id}`;
  }

  cmdRevert(args) {
    this.ensureInit();
    const target = args[0];
    const id = this.resolveRef(target);
    const c = this.commits[id];
    if (!c) throw new Error(`bad revision '${target}'`);
    const parentFiles = c.parents[0] ? this.commits[c.parents[0]].files : {};
    const inverse = { ...this.headCommitId() ? this.commits[this.headCommitId()].files : {} };
    for (const name of Object.keys({ ...c.files, ...parentFiles })) {
      inverse[name] = parentFiles[name];
      if (parentFiles[name] === undefined) delete inverse[name];
    }
    const parent = this.headCommitId();
    const newId = this.makeCommitFromFiles(`Revert "${c.message}"`, parent ? [parent] : [], inverse);
    if (this.currentBranch()) this.branches[this.currentBranch()] = newId;
    this.lastCommitFiles = inverse;
    this.workdir = { ...inverse };
    return `[${this.currentBranch()} ${newId}] Revert "${c.message}"`;
  }

  cmdStash(args) {
    this.ensureInit();
    const action = args[0] || "push";
    if (action === "push" || action === undefined) {
      const { modified, untracked } = this.hasUncommittedChanges();
      if (!modified && !untracked && !Object.keys(this.index).length) return "No local changes to save";
      this.stash.push({ id: shortId(), index: { ...this.index }, workdir: { ...this.workdir } });
      this.index = {};
      this.workdir = { ...this.lastCommitFiles };
      return `Saved working directory and index state WIP on ${this.currentBranch()}`;
    }
    if (action === "pop" || action === "apply") {
      const top = this.stash[this.stash.length - 1];
      if (!top) throw new Error("no stash entries found");
      this.index = { ...top.index };
      this.workdir = { ...this.workdir, ...top.workdir };
      if (action === "pop") this.stash.pop();
      return "Dropped stash entry (restored working directory)";
    }
    if (action === "list") {
      return this.stash.map((s, i) => `stash@{${i}}: WIP`).join("\n") || "(no stash entries)";
    }
    throw new Error(`git stash: unknown action '${action}'`);
  }

  cmdCherryPick(args) {
    this.ensureInit();
    const id = this.resolveRef(args[0]);
    const c = this.commits[id];
    if (!c) throw new Error(`bad revision '${args[0]}'`);
    const parentFiles = c.parents[0] ? this.commits[c.parents[0]].files : {};
    const changed = diffOnly(parentFiles, c.files);
    const head = this.headCommitId();
    const newFiles = { ...(head ? this.commits[head].files : {}), ...changed };
    const newId = this.makeCommitFromFiles(c.message, head ? [head] : [], newFiles);
    if (this.currentBranch()) this.branches[this.currentBranch()] = newId;
    this.lastCommitFiles = newFiles;
    this.workdir = { ...newFiles };
    return `[${this.currentBranch()} ${newId}] ${c.message}`;
  }

  cmdTag(args) {
    this.ensureInit();
    if (!args.length) return Object.keys(this.tags).join("\n");
    const name = args[0];
    this.tags[name] = this.headCommitId();
    return "";
  }

  cmdRemote(args) {
    this.ensureInit();
    if (args[0] === "add") {
      this.remotes[args[1]] = { branches: {} };
      return "";
    }
    if (!args.length) return Object.keys(this.remotes).filter((r) => this.remotes[r]).join("\n");
    return "";
  }

  cmdClone() {
    throw new Error("`git clone` isn't simulated in this sandbox — this exercise starts from `git init` instead");
  }

  cmdFetch() {
    this.ensureInit();
    if (!this.remotes.origin) throw new Error("no remote 'origin' — run `git remote add origin <url>` first");
    return "Fetching origin\n(simulated: nothing new)";
  }

  cmdPull(args) {
    this.ensureInit();
    this.cmdFetch(args);
    return this.cmdMerge([this.currentBranch()]) || "Already up to date.";
  }

  cmdPush(args) {
    this.ensureInit();
    if (!this.remotes.origin) throw new Error("no remote 'origin' — run `git remote add origin <url>` first");
    const branch = this.currentBranch();
    this.remotes.origin.branches[branch] = this.headCommitId();
    return `To origin\n * [new branch]      ${branch} -> ${branch}`;
  }

  cmdRestore(args) {
    this.ensureInit();
    const staged = args.includes("--staged");
    const file = args.filter((a) => a !== "--staged")[0];
    if (!file) throw new Error("usage: git restore [--staged] <file>");
    if (staged) {
      delete this.index[file];
    } else {
      this.workdir[file] = this.lastCommitFiles[file] ?? this.index[file] ?? "";
    }
    return "";
  }

  cmdShow(args) {
    this.ensureInit();
    const id = this.resolveRef(args[0]);
    const c = this.commits[id];
    if (!c) throw new Error(`bad revision '${args[0]}'`);
    return `commit ${c.id}\nMessage: ${c.message}\nParents: ${c.parents.join(", ") || "(none — root commit)"}\nFiles: ${Object.keys(c.files).join(", ") || "(none)"}`;
  }

  cmdSubmodule(args) {
    this.ensureInit();
    if (!this.submodules) this.submodules = {};
    const action = args[0];
    if (action === "add") {
      const url = args[1], path = args[2] || (url ? url.split("/").pop().replace(/\.git$/, "") : undefined);
      if (!url || !path) throw new Error("usage: git submodule add <url> <path>");
      this.submodules[path] = { url };
      this.workdir[path + "/.gitkeep"] = "";
      return `Cloning into '${path}'...\nSubmodule '${path}' (${url}) registered.`;
    }
    if (action === "status" || action === undefined) {
      const entries = Object.entries(this.submodules);
      return entries.length ? entries.map(([p, s]) => `+${shortId()} ${p} (${s.url})`).join("\n") : "(no submodules registered)";
    }
    throw new Error(`git submodule: unknown action '${action}'`);
  }

  cmdBisect(args) {
    this.ensureInit();
    const action = args[0];
    if (action === "start") {
      this.bisect = { active: true, bad: null, good: null, candidates: null, current: null };
      return "Bisecting: waiting for a bad and a good commit to begin narrowing down.";
    }
    if (!this.bisect) throw new Error("not currently bisecting — run `git bisect start` first");

    if (action === "reset") {
      this.bisect = null;
      const branch = Object.keys(this.branches).find((b) => this.branches[b]) || "main";
      this._switchTo(branch);
      return "Bisect reset — back on " + branch;
    }
    if (!this.bisect.active) throw new Error("bisect already converged — run `git bisect reset` to finish up");

    if (action === "bad") {
      const id = args[1] ? this.resolveRef(args[1]) : this.headCommitId();
      if (!id) throw new Error(`bad revision '${args[1]}'`);
      this.bisect.bad = id;
      return this._bisectMaybeNarrow();
    }
    if (action === "good") {
      const id = args[1] ? this.resolveRef(args[1]) : this.headCommitId();
      if (!id) throw new Error(`bad revision '${args[1]}'`);
      this.bisect.good = id;
      return this._bisectMaybeNarrow();
    }
    throw new Error(`git bisect: unknown action '${action}'`);
  }

  _bisectMaybeNarrow() {
    const { bad, good } = this.bisect;
    if (!bad || !good) return "Recorded. Mark more commits with `git bisect good <id>` / `git bisect bad <id>` until both ends are known.";
    if (!this.isAncestor(good, bad)) return "The good commit must be an ancestor of the bad commit.";
    const chain = [];
    let c = bad;
    while (c && c !== good) { chain.unshift(c); c = this.commits[c].parents[0]; }
    this.bisect.candidates = chain;
    if (chain.length <= 1) {
      this.bisect.active = false;
      return chain.length === 1
        ? `Bisect complete! ${chain[0]} is the first bad commit.`
        : "Bisect complete — good and bad are adjacent, no commit narrowed further.";
    }
    // pick a midpoint strictly between the known-good and known-bad ends,
    // so we never re-offer a commit whose status is already known
    const mid = chain[Math.floor((chain.length - 1) / 2)];
    this.bisect.current = mid;
    this.HEAD = { type: "commit", ref: mid };
    this.lastCommitFiles = this.commits[mid].files;
    this.workdir = { ...this.lastCommitFiles };
    return `Bisecting: ~${chain.length} commits left to test.\nChecked out ${mid} — test it, then mark \`git bisect good\` or \`git bisect bad\`.`;
  }

  cmdWorktree(args) {
    this.ensureInit();
    if (!this.worktrees) this.worktrees = {};
    const action = args[0];
    if (action === "add") {
      const path = args[1], branch = args[2] || path;
      if (!path) throw new Error("usage: git worktree add <path> [<branch>]");
      this.worktrees[path] = { branch };
      return `Preparing worktree (new branch or existing '${branch}')\nWorktree added at ${path}`;
    }
    if (action === "list" || action === undefined) {
      const entries = Object.entries(this.worktrees);
      return entries.length ? entries.map(([p, w]) => `${p}  [${w.branch}]`).join("\n") : "(no additional worktrees)";
    }
    if (action === "remove") {
      delete this.worktrees[args[1]];
      return `Removed worktree ${args[1]}`;
    }
    throw new Error(`git worktree: unknown action '${action}'`);
  }
}

function diffOnly(base, target) {
  const out = {};
  for (const name of Object.keys(target)) {
    if (base[name] !== target[name]) out[name] = target[name];
  }
  return out;
}

function tokenize(line) {
  const tokens = [];
  const re = /"([^"]*)"|(\S+)/g;
  let m;
  while ((m = re.exec(line))) tokens.push(m[1] !== undefined ? m[1] : m[2]);
  return tokens;
}

window.GitEngine = GitEngine;
