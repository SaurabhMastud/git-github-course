/* app.js — hash router, sidebar, home/module/chapter views, progress tracking. */

const els = {
  sidebar: document.getElementById("sidebar"),
  view: document.getElementById("view"),
  topbarLeft: document.getElementById("topbar-left"),
  globalFill: document.getElementById("global-progress-fill"),
  globalText: document.getElementById("global-progress-text"),
  themeToggle: document.getElementById("theme-toggle"),
};

/* ---------- progress ---------- */
function getCompleted() {
  return Store.get("gh-course-completed", {});
}
function markChapterComplete(id) {
  const done = { ...getCompleted(), [id]: true };
  Store.set("gh-course-completed", done);
  renderSidebar();
  updateGlobalProgress();
}
window.markChapterComplete = markChapterComplete;

function updateGlobalProgress() {
  const flat = flattenChapters();
  const done = getCompleted();
  const readyChapters = flat.filter((c) => c.status === "ready");
  const completedReady = readyChapters.filter((c) => done[c.id]).length;
  const pct = readyChapters.length ? Math.round((completedReady / readyChapters.length) * 100) : 0;
  els.globalFill.style.width = pct + "%";
  els.globalText.textContent = pct + "%";
}

/* ---------- theme ---------- */
function initTheme() {
  const saved = Store.get("gh-course-theme", null);
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  els.themeToggle.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    Store.set("gh-course-theme", next);
  });
}

/* ---------- sidebar ---------- */
function renderSidebar() {
  const done = getCompleted();
  const currentId = location.hash.replace("#/chapter/", "");
  els.sidebar.innerHTML = "";

  const brand = document.createElement("div");
  brand.className = "sidebar-brand";
  brand.innerHTML = `<span class="logo-dot"></span> Git &amp; GitHub Mastery`;
  brand.style.cursor = "pointer";
  brand.addEventListener("click", () => (location.hash = "#/"));
  els.sidebar.appendChild(brand);

  CURRICULUM.forEach((mod) => {
    const modEl = document.createElement("div");
    modEl.className = "sidebar-module";
    const title = document.createElement("div");
    title.className = "sidebar-module-title";
    title.textContent = mod.title;
    title.addEventListener("click", () => (location.hash = "#/module/" + mod.id));
    modEl.appendChild(title);

    const chaptersEl = document.createElement("div");
    chaptersEl.className = "sidebar-chapters";
    mod.chapters.forEach((ch) => {
      const chEl = document.createElement("div");
      chEl.className = "sidebar-chapter" + (ch.id === currentId ? " is-active" : "") + (ch.status !== "ready" ? " is-locked" : "");
      const check = document.createElement("span");
      check.className = "chapter-check" + (done[ch.id] ? " is-done" : "");
      check.textContent = done[ch.id] ? "✓" : "";
      chEl.appendChild(check);
      const label = document.createElement("span");
      label.textContent = ch.title;
      chEl.appendChild(label);
      chEl.addEventListener("click", () => (location.hash = "#/chapter/" + ch.id));
      chaptersEl.appendChild(chEl);
    });
    modEl.appendChild(chaptersEl);
    els.sidebar.appendChild(modEl);
  });

  const examLink = document.createElement("div");
  examLink.className = "sidebar-exam-link" + (hash().startsWith("#/exam") ? " is-active" : "");
  examLink.innerHTML = `🎓 <span>${EXAM_META.title}</span>`;
  examLink.addEventListener("click", () => (location.hash = "#/exam"));
  els.sidebar.appendChild(examLink);
}

function hash() { return location.hash || "#/"; }

/* ---------- views ---------- */
function renderHome() {
  els.topbarLeft.innerHTML = "";
  const stats = courseStats();
  els.view.innerHTML = `
    <div class="hero">
      <h1>Learn Git &amp; GitHub — from your first commit to true mastery</h1>
      <p>An interactive course: every chapter pairs a narrated, animated visualization with a real
      in-browser practice sandbox — no installs, no risk to any real repository.</p>
      <div class="hero-stats">
        <div class="hero-stat"><div class="hero-stat-num">${stats.modules}</div><div class="hero-stat-label">Modules</div></div>
        <div class="hero-stat"><div class="hero-stat-num">${stats.chapters}</div><div class="hero-stat-label">Chapters</div></div>
        <div class="hero-stat"><div class="hero-stat-num">${stats.exercises}+</div><div class="hero-stat-label">Practice exercises</div></div>
        <div class="hero-stat"><div class="hero-stat-num">1</div><div class="hero-stat-label">Certification exam</div></div>
      </div>
    </div>
    <div class="module-grid" id="module-grid"></div>
    <div class="exam-cta card" id="exam-cta">
      <div>
        <div class="chapter-eyebrow">🎓 ${EXAM_META.title}</div>
        <p style="margin:6px 0 0; color:var(--text-muted);">${EXAM_META.subtitle} Covers ${EXAM_META.covers}.</p>
      </div>
      <button class="btn btn-primary">Go to exam →</button>
    </div>
  `;
  document.getElementById("exam-cta").addEventListener("click", () => (location.hash = "#/exam"));
  const grid = document.getElementById("module-grid");
  const done = getCompleted();
  CURRICULUM.forEach((mod) => {
    const total = mod.chapters.length;
    const doneCount = mod.chapters.filter((c) => done[c.id]).length;
    const card = document.createElement("div");
    card.className = "module-card";
    card.innerHTML = `
      <div class="module-badge">${doneCount}/${total} complete</div>
      <h3>${mod.title}</h3>
      <p>${mod.summary}</p>
    `;
    card.addEventListener("click", () => (location.hash = "#/module/" + mod.id));
    grid.appendChild(card);
  });
}

function renderModule(moduleId) {
  const mod = findModule(moduleId);
  if (!mod) return renderHome();
  els.topbarLeft.innerHTML = `<a href="#/" style="font-size:0.85rem; color:var(--text-muted);">← All modules</a>`;
  const done = getCompleted();
  const quizScores = Store.get("gh-course-quiz-scores", {});
  const total = mod.chapters.length;
  const doneCount = mod.chapters.filter((c) => done[c.id]).length;
  const readyCount = mod.chapters.filter((c) => c.status === "ready").length;
  let exerciseCount = 0;
  mod.chapters.forEach((ch) => {
    const content = CHAPTER_CONTENT[ch.id];
    if (content && Array.isArray(content.practices)) exerciseCount += content.practices.length;
  });
  const { prev, next } = neighborModules(mod.id);

  els.view.innerHTML = `
    <div class="chapter-header">
      <div class="chapter-eyebrow">Module</div>
      <h1>${mod.title}</h1>
      <p style="color:var(--text-muted)">${mod.summary}</p>
    </div>
    <div class="module-stats-row">
      <div class="module-stat-card"><div class="module-stat-num">${doneCount}/${total}</div><div class="module-stat-label">Chapters complete</div></div>
      <div class="module-stat-card"><div class="module-stat-num">${readyCount}/${total}</div><div class="module-stat-label">Chapters live</div></div>
      <div class="module-stat-card"><div class="module-stat-num">${exerciseCount}</div><div class="module-stat-label">Practice exercises</div></div>
      <div class="module-stat-card"><div class="module-stat-num">~${total * 15}min</div><div class="module-stat-label">Estimated time</div></div>
    </div>
    <div class="lesson-list" id="lesson-list"></div>
    <div class="module-footer-nav">
      ${prev ? `<div class="module-nav-card" id="module-prev"><div class="module-nav-label">← Previous module</div><div class="module-nav-title">${prev.title}</div></div>` : "<div></div>"}
      ${next ? `<div class="module-nav-card is-next" id="module-next"><div class="module-nav-label">Next module →</div><div class="module-nav-title">${next.title}</div></div>` : ""}
    </div>
  `;

  const list = document.getElementById("lesson-list");
  mod.chapters.forEach((ch, i) => {
    const row = document.createElement("div");
    row.className = "lesson-row";
    const isDone = !!done[ch.id];
    const isReady = ch.status === "ready";
    const score = quizScores[ch.id];
    const tags = [];
    if (!isReady) tags.push("Coming soon");
    else {
      tags.push("Sandbox");
      if (typeof score === "number") tags.push(`Quiz ${score}%`);
    }
    row.innerHTML = `
      <div class="lesson-row-num${isDone ? " is-done" : ""}">${isDone ? "✓" : i + 1}</div>
      <div class="lesson-row-body">
        <div class="lesson-row-title">${ch.title}</div>
        <div class="lesson-row-meta">${isReady ? (isDone ? "Completed" : "Ready to start") : "Being authored"}</div>
      </div>
      <div class="lesson-row-tags">${tags.map((t) => `<span class="lesson-row-tag">${t}</span>`).join("")}</div>
      <div class="lesson-row-arrow">→</div>
    `;
    row.addEventListener("click", () => (location.hash = "#/chapter/" + ch.id));
    list.appendChild(row);
  });

  const prevEl = document.getElementById("module-prev");
  const nextEl = document.getElementById("module-next");
  if (prevEl) prevEl.addEventListener("click", () => (location.hash = "#/module/" + prev.id));
  if (nextEl) nextEl.addEventListener("click", () => (location.hash = "#/module/" + next.id));
}

let activeNarrator = null;

function renderChapter(chapterId) {
  const meta = findChapterMeta(chapterId);
  if (!meta) return renderHome();
  els.topbarLeft.innerHTML = `<a href="#/module/${meta.moduleId}" style="font-size:0.85rem; color:var(--text-muted);">← ${meta.moduleTitle}</a>`;

  if (meta.status !== "ready") {
    els.view.innerHTML = `
      <div class="chapter-header"><div class="chapter-eyebrow">${meta.moduleTitle}</div><h1>${meta.title}</h1></div>
      <div class="card coming-soon-card">
        <div class="big">🚧</div>
        <p>This chapter's narrated visualization and sandbox are being authored next.</p>
      </div>
      ${chapterNavHtml(chapterId)}
    `;
    bindChapterNav(chapterId);
    return;
  }

  const content = CHAPTER_CONTENT[chapterId];
  if (!content) {
    els.view.innerHTML = `<div class="card">Content missing for ${chapterId}.</div>`;
    return;
  }

  els.view.innerHTML = `
    <div class="chapter-header">
      <div class="chapter-eyebrow">${meta.moduleTitle}</div>
      <h1>${content.title}</h1>
    </div>
    <div class="tabs">
      <button class="tab-btn is-active" data-tab="learn">📖 Learn</button>
      <button class="tab-btn" data-tab="practice">⌨️ Practice</button>
      <button class="tab-btn" data-tab="quiz">📝 Quiz</button>
    </div>
    <div class="tab-panel is-active" id="panel-learn"></div>
    <div class="tab-panel" id="panel-practice"></div>
    <div class="tab-panel" id="panel-quiz"></div>
    ${chapterNavHtml(chapterId)}
  `;

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("is-active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("is-active"));
      btn.classList.add("is-active");
      document.getElementById("panel-" + btn.dataset.tab).classList.add("is-active");
    });
  });

  renderLearnPanel(content);
  renderPracticePanel(content, chapterId);
  renderQuiz(document.getElementById("panel-quiz"), chapterId, content.quiz);
  bindChapterNav(chapterId);
}

function chapterNavHtml(chapterId) {
  const { prev, next } = neighborChapters(chapterId);
  return `<div class="chapter-nav">
    <span>${prev ? `<button class="btn btn-ghost" id="nav-prev">← ${prev.title}</button>` : "<span></span>"}</span>
    <span>${next ? `<button class="btn btn-primary" id="nav-next">${next.title} →</button>` : "<span></span>"}</span>
  </div>`;
}
function bindChapterNav(chapterId) {
  const { prev, next } = neighborChapters(chapterId);
  const p = document.getElementById("nav-prev");
  const n = document.getElementById("nav-next");
  if (p && prev) p.addEventListener("click", () => (location.hash = "#/chapter/" + prev.id));
  if (n && next) n.addEventListener("click", () => (location.hash = "#/chapter/" + next.id));
}

function renderLearnPanel(content) {
  const panel = document.getElementById("panel-learn");
  panel.innerHTML = `
    <div class="card">
      <div class="explain-text">${content.explanation.intro}</div>
      ${content.reference ? `<div class="ref-callout"><span class="ref-icon">📘</span><span>${content.reference}</span></div>` : ""}
    </div>
    <div class="card">
      <div id="viz-container"></div>
      <div class="narrator-caption" id="narrator-caption">Press play to start the walkthrough.</div>
      <div class="narrator-controls">
        <button id="narrator-restart" title="Restart">⟲</button>
        <button id="narrator-play">▶ Play</button>
        <button id="narrator-mute" title="Mute narration">${Store.get("gh-course-muted", false) ? "🔇" : "🔊"}</button>
        <div class="narrator-progress-track"><div class="narrator-progress-fill" id="narrator-progress-fill"></div></div>
        <button id="narrator-settings-toggle" title="Voice settings">🎚️</button>
      </div>
      <div class="narrator-settings" id="narrator-settings" hidden>
        <label>Volume
          <input type="range" id="narrator-volume" min="0" max="1" step="0.05" value="${Store.get("gh-course-volume", 0.8)}" />
        </label>
        <label>Speed
          <input type="range" id="narrator-rate" min="0.6" max="1.3" step="0.05" value="${Store.get("gh-course-rate", 0.95)}" />
        </label>
        <label>Softness (pitch)
          <input type="range" id="narrator-pitch" min="0.7" max="1.2" step="0.02" value="${Store.get("gh-course-pitch", 0.92)}" />
        </label>
        <label>Voice
          <select id="narrator-voice"></select>
        </label>
      </div>
    </div>
  `;

  const vizContainer = document.getElementById("viz-container");
  const demoEngine = new GitEngine();

  function rerender(step) {
    if (content.visualization === "workflow") {
      renderWorkflowDiagram(vizContainer, { active: (step && step.diagramState) || "committed" });
    } else {
      renderCommitGraph(vizContainer, demoEngine, { animateLast: true });
    }
  }
  rerender();

  if (activeNarrator) activeNarrator.pause();
  const narrator = new Narrator({
    captionEl: document.getElementById("narrator-caption"),
    playBtn: document.getElementById("narrator-play"),
    progressEl: document.getElementById("narrator-progress-fill"),
    onStep: (step) => {
      if (step.action) step.action(demoEngine);
      rerender(step);
    },
    onDone: () => {
      markChapterComplete(content.id);
    },
  });
  activeNarrator = narrator;
  narrator.load(content.explanation.steps);

  document.getElementById("narrator-play").addEventListener("click", () => narrator.toggle());
  document.getElementById("narrator-restart").addEventListener("click", () => {
    demoEngine.reset();
    narrator.restart();
  });
  document.getElementById("narrator-mute").addEventListener("click", (e) => {
    const nowMuted = !narrator.muted;
    narrator.setMuted(nowMuted);
    e.target.textContent = nowMuted ? "🔇" : "🔊";
  });

  const settingsPanel = document.getElementById("narrator-settings");
  document.getElementById("narrator-settings-toggle").addEventListener("click", () => {
    settingsPanel.hidden = !settingsPanel.hidden;
  });
  document.getElementById("narrator-volume").addEventListener("input", (e) => narrator.setVolume(parseFloat(e.target.value)));
  document.getElementById("narrator-rate").addEventListener("input", (e) => narrator.setRate(parseFloat(e.target.value)));
  document.getElementById("narrator-pitch").addEventListener("input", (e) => narrator.setPitch(parseFloat(e.target.value)));

  const voiceSelect = document.getElementById("narrator-voice");
  function populateVoices() {
    const voices = narrator.getVoices();
    if (!voices.length) return;
    const current = narrator.pickDefaultVoice();
    voiceSelect.innerHTML = voices
      .filter((v) => v.lang?.startsWith("en"))
      .map((v) => `<option value="${v.name}" ${current && v.name === current.name ? "selected" : ""}>${v.name} (${v.lang})</option>`)
      .join("");
  }
  populateVoices();
  if (narrator.synth) narrator.synth.addEventListener?.("voiceschanged", populateVoices);
  voiceSelect.addEventListener("change", (e) => narrator.setVoiceName(e.target.value));
}

function getPracticeProgress(chapterId) {
  const all = Store.get("gh-course-practice-progress", {});
  return all[chapterId] || [];
}
function setPracticeDone(chapterId, index, total) {
  const all = Store.get("gh-course-practice-progress", {});
  const arr = [...(all[chapterId] || [])];
  arr[index] = true;
  Store.set("gh-course-practice-progress", { ...all, [chapterId]: arr });
  if (arr.filter(Boolean).length >= total) markChapterComplete(chapterId);
}

function renderPracticePanel(content, chapterId) {
  const panel = document.getElementById("panel-practice");
  const exercises = content.practices;
  let current = 0;

  panel.innerHTML = `
    <div class="card">
      <div class="exercise-stepper" id="exercise-stepper"></div>
      <div class="exercise-goal" id="exercise-goal"></div>
      <div id="practice-body"></div>
      <div id="hint-area"></div>
      <div class="exercise-nav">
        <button class="btn btn-ghost" id="ex-prev">← Previous exercise</button>
        <button class="btn btn-primary" id="ex-next">Next exercise →</button>
      </div>
    </div>
  `;

  const stepperEl = document.getElementById("exercise-stepper");
  const bodyEl = document.getElementById("practice-body");
  const goalEl = document.getElementById("exercise-goal");
  const hintArea = document.getElementById("hint-area");
  const prevBtn = document.getElementById("ex-prev");
  const nextBtn = document.getElementById("ex-next");

  function renderStepper() {
    const progress = getPracticeProgress(chapterId);
    stepperEl.innerHTML = "";
    exercises.forEach((ex, i) => {
      const dot = document.createElement("span");
      dot.className = "stepper-dot" + (i === current ? " is-current" : "") + (progress[i] ? " is-done" : "");
      dot.textContent = progress[i] ? "✓" : String(i + 1);
      dot.title = ex.title || `Exercise ${i + 1}`;
      dot.addEventListener("click", () => loadExercise(i));
      stepperEl.appendChild(dot);
    });
  }

  function markSolved(index, ex) {
    goalEl.classList.add("is-complete");
    goalEl.innerHTML = `✅ <strong>Exercise ${index + 1} of ${exercises.length} complete!</strong> ${ex.goal}`;
    setPracticeDone(chapterId, index, exercises.length);
    renderStepper();
  }

  function loadExercise(index) {
    current = index;
    const ex = exercises[index];
    renderStepper();
    goalEl.className = "exercise-goal";
    goalEl.innerHTML = `🎯 <strong>Exercise ${index + 1} of ${exercises.length}${ex.title ? " — " + ex.title : ""}:</strong> ${ex.goal}`;
    hintArea.innerHTML = `
      ${ex.hints ? `<details class="hint-box"><summary>Need a hint?</summary><ul>${ex.hints.map((h) => `<li>${h}</li>`).join("")}</ul></details>` : ""}
      ${ex.solution ? `<details class="hint-box"><summary>Reveal the solution${ex.type === "file-edit" ? "" : " commands"}</summary><pre class="solution-block">${(Array.isArray(ex.solution) ? ex.solution.join("\n") : ex.solution)}</pre></details>` : ""}
    `;

    if (ex.type === "file-edit") {
      bodyEl.innerHTML = `
        <div class="file-editor-label">📄 ${ex.filename || "file"}</div>
        <textarea class="file-editor" id="file-editor-input" spellcheck="false">${ex.starterContent || ""}</textarea>
        <button class="btn btn-primary" id="file-editor-check" style="margin-top:10px;">Check my work</button>
      `;
      const textarea = document.getElementById("file-editor-input");
      const checkBtn = document.getElementById("file-editor-check");
      const runCheck = () => {
        if (ex.check(textarea.value)) markSolved(index, ex);
      };
      checkBtn.addEventListener("click", runCheck);
      textarea.addEventListener("input", () => {
        if (!goalEl.classList.contains("is-complete")) runCheck();
      });
    } else {
      bodyEl.innerHTML = `<div id="practice-graph"></div><div id="practice-terminal" style="margin-top:16px;"></div>`;
      const graphEl = document.getElementById("practice-graph");
      const engine = new GitEngine();
      function refresh() {
        renderCommitGraph(graphEl, engine, { animateLast: true });
        if (ex.check(engine)) markSolved(index, ex);
      }
      const term = new Terminal(document.getElementById("practice-terminal"), engine, { onChange: refresh });
      if (ex.setup) term.seed(ex.setup);
      refresh();
    }

    prevBtn.disabled = index === 0;
    nextBtn.textContent = index === exercises.length - 1 ? "Restart from exercise 1" : "Next exercise →";
  }

  prevBtn.addEventListener("click", () => { if (current > 0) loadExercise(current - 1); });
  nextBtn.addEventListener("click", () => {
    if (current === exercises.length - 1) loadExercise(0);
    else loadExercise(current + 1);
  });

  loadExercise(0);
}

/* ---------- final certification exam ---------- */
function getExamResult() {
  return Store.get("gh-course-exam", null);
}
function saveExamResult(result) {
  Store.set("gh-course-exam", result);
}

function renderExam() {
  els.topbarLeft.innerHTML = `<a href="#/" style="font-size:0.85rem; color:var(--text-muted);">← Home</a>`;
  const prior = getExamResult();

  els.view.innerHTML = `
    <div class="chapter-header">
      <div class="chapter-eyebrow">Certification</div>
      <h1>🎓 ${EXAM_META.title}</h1>
      <p style="color:var(--text-muted)">${EXAM_META.subtitle} ${EXAM_TASKS.length} practical tasks · covers ${EXAM_META.covers}.</p>
    </div>
    ${prior ? `<div class="card exam-prior ${prior.passed ? "is-good" : "is-needs-work"}">
      Last attempt: <strong>${prior.score}/${prior.total}</strong> (${Math.round((prior.score / prior.total) * 100)}%)
      — ${prior.passed ? "Passed ✅" : "Not passed yet"} ${prior.name ? `for <strong>${prior.name}</strong>` : ""}
    </div>` : ""}
    <div class="card" id="exam-start-card">
      <p>You'll work through ${EXAM_TASKS.length} real Git tasks, one at a time, in a live sandbox terminal — same
      engine as the practice exercises. No hints will be pre-filled; you'll get a nudge only if you ask. Score
      ${Math.round(EXAM_META.passRatio * 100)}% or higher to earn your certificate.</p>
      <button class="btn btn-primary" id="exam-start-btn">${prior ? "Retake exam" : "Start exam"}</button>
    </div>
    <div id="exam-runner"></div>
  `;
  document.getElementById("exam-start-btn").addEventListener("click", startExam);
}

function startExam() {
  document.getElementById("exam-start-card").style.display = "none";
  const runner = document.getElementById("exam-runner");
  const results = new Array(EXAM_TASKS.length).fill(null); // null=pending, true=pass, false=skipped
  let current = 0;

  function renderTaskDots() {
    return `<div class="exercise-stepper">${EXAM_TASKS.map((t, i) => {
      const cls = i === current ? "is-current" : results[i] === true ? "is-done" : results[i] === false ? "is-skipped" : "";
      const label = results[i] === true ? "✓" : results[i] === false ? "✕" : String(i + 1);
      return `<span class="stepper-dot ${cls}">${label}</span>`;
    }).join("")}</div>`;
  }

  function loadTask(index) {
    current = index;
    const task = EXAM_TASKS[index];
    runner.innerHTML = `
      <div class="card">
        ${renderTaskDots()}
        <div class="exercise-goal" id="exam-goal">🎯 <strong>Task ${index + 1} of ${EXAM_TASKS.length} — ${task.title}:</strong> ${task.goal}</div>
        <div id="exam-graph"></div>
        <div id="exam-terminal" style="margin-top:16px;"></div>
        <div id="exam-hint-area"></div>
        <div class="exercise-nav">
          <button class="btn btn-ghost" id="exam-hint-btn">Show a hint</button>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-ghost" id="exam-skip-btn">Skip this task</button>
            <button class="btn btn-primary" id="exam-continue-btn" disabled>Continue →</button>
          </div>
        </div>
      </div>
    `;
    const engine = new GitEngine();
    const graphEl = document.getElementById("exam-graph");
    const goalEl = document.getElementById("exam-goal");
    const continueBtn = document.getElementById("exam-continue-btn");

    function refresh() {
      renderCommitGraph(graphEl, engine, { animateLast: true });
      if (task.check(engine)) {
        goalEl.classList.add("is-complete");
        results[index] = true;
        continueBtn.disabled = false;
      }
    }
    const term = new Terminal(document.getElementById("exam-terminal"), engine, { onChange: refresh });
    if (task.setup) term.seed(task.setup);
    refresh();

    document.getElementById("exam-hint-btn").addEventListener("click", () => {
      document.getElementById("exam-hint-area").innerHTML =
        `<div class="hint-box" style="margin-top:10px;"><ul>${(task.hints || []).map((h) => `<li>${h}</li>`).join("")}</ul></div>`;
    });
    document.getElementById("exam-skip-btn").addEventListener("click", () => {
      if (results[index] === null) results[index] = false;
      advance();
    });
    continueBtn.addEventListener("click", advance);
  }

  function advance() {
    if (current < EXAM_TASKS.length - 1) loadTask(current + 1);
    else finishExam();
  }

  function finishExam() {
    const score = results.filter((r) => r === true).length;
    const total = EXAM_TASKS.length;
    const passed = score / total >= EXAM_META.passRatio;
    runner.innerHTML = passed ? certificateHtml(score, total) : failureHtml(score, total);

    if (passed) {
      const nameInput = document.getElementById("cert-name-input");
      const saveBtn = document.getElementById("cert-save-btn");
      saveBtn.addEventListener("click", () => {
        saveExamResult({ score, total, passed: true, name: nameInput.value || "Git Learner", date: new Date().toISOString() });
        document.getElementById("cert-name-block").textContent = nameInput.value || "Git Learner";
        document.getElementById("cert-save-row").style.display = "none";
        markChapterComplete("final-exam");
      });
    } else {
      saveExamResult({ score, total, passed: false, date: new Date().toISOString() });
      document.getElementById("exam-retry-btn").addEventListener("click", startExam);
    }
  }

  loadTask(0);
}

function certificateHtml(score, total) {
  const pct = Math.round((score / total) * 100);
  const dateStr = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  return `
    <div class="card certificate">
      <div class="certificate-badge">🏆</div>
      <div class="certificate-eyebrow">Certificate of Completion</div>
      <h2>Git &amp; GitHub Practical Certification</h2>
      <p class="certificate-name" id="cert-name-block">Git Learner</p>
      <p class="certificate-detail">has demonstrated practical proficiency with ${score}/${total} tasks (${pct}%) — ${EXAM_META.covers}</p>
      <p class="certificate-date">${dateStr}</p>
      <div class="certificate-save-row" id="cert-save-row">
        <input type="text" id="cert-name-input" placeholder="Enter your name for the certificate" class="cert-input" />
        <button class="btn btn-primary" id="cert-save-btn">Save my certificate</button>
      </div>
      <button class="btn btn-ghost" onclick="window.print()" style="margin-top:14px;">🖨 Print / save as PDF</button>
    </div>
  `;
}

function failureHtml(score, total) {
  const pct = Math.round((score / total) * 100);
  return `
    <div class="card exam-result-fail">
      <h2>Score: ${score}/${total} (${pct}%)</h2>
      <p>You need ${Math.round(EXAM_META.passRatio * 100)}% to earn the certificate. Review Modules 1–2, then give it
      another shot — every attempt uses a fresh sandbox.</p>
      <button class="btn btn-primary" id="exam-retry-btn">Retry the exam</button>
    </div>
  `;
}

/* ---------- router ---------- */
function route() {
  const hash = location.hash || "#/";
  if (hash === "#/" || hash === "") {
    renderHome();
  } else if (hash.startsWith("#/module/")) {
    renderModule(hash.replace("#/module/", ""));
  } else if (hash.startsWith("#/chapter/")) {
    renderChapter(hash.replace("#/chapter/", ""));
  } else if (hash.startsWith("#/exam")) {
    renderExam();
  } else {
    renderHome();
  }
  renderSidebar();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
window.addEventListener("DOMContentLoaded", async () => {
  await Store.init();
  initTheme();
  updateGlobalProgress();
  route();
});
