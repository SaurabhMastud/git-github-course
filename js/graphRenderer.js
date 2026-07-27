/* graphRenderer.js
   Renders a GitEngine's state as an animated SVG commit graph, and provides
   a small "working dir -> staging -> repo" workflow diagram used by the
   earliest lessons. Framework-free, pure DOM/SVG. */

const NS = "http://www.w3.org/2000/svg";
const LANE_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#06b6d4", "#a855f7"];

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

function topoOrder(engine) {
  const order = [];
  const seen = new Set();
  function visit(id) {
    if (!id || seen.has(id)) return;
    const c = engine.commit(id);
    if (!c) return;
    c.parents.forEach(visit);
    seen.add(id);
    order.push(id);
  }
  const tips = Object.values(engine.branches).filter(Boolean);
  tips.sort((a, b) => engine.commits[a].timestamp - engine.commits[b].timestamp);
  tips.forEach(visit);
  return order;
}

function assignLanes(engine, order) {
  const branchNames = Object.keys(engine.branches);
  const lanes = {};
  for (const id of order) {
    const owners = branchNames.filter((b) => engine.branches[b] && engine.isAncestor(id, engine.branches[b]));
    const primary = owners.sort((a, b) => branchNames.indexOf(a) - branchNames.indexOf(b))[0];
    lanes[id] = Math.max(0, branchNames.indexOf(primary));
  }
  return lanes;
}

function renderCommitGraph(container, engine, opts = {}) {
  container.innerHTML = "";
  const order = topoOrder(engine);
  if (!order.length) {
    const empty = document.createElement("div");
    empty.className = "graph-empty";
    empty.textContent = "No commits yet — try `git init` then `git commit`.";
    container.appendChild(empty);
    return;
  }
  const lanes = assignLanes(engine, order);
  const xGap = 90, yGap = 64, padX = 50, padY = 40;
  const maxLane = Math.max(...Object.values(lanes));
  const width = padX * 2 + order.length * xGap;
  const height = padY * 2 + (maxLane + 1) * yGap + 30;

  const svg = svgEl("svg", { viewBox: `0 0 ${Math.max(width, 320)} ${height}`, width: "100%", height, class: "commit-graph" });
  const pos = {};
  order.forEach((id, i) => {
    pos[id] = { x: padX + i * xGap, y: padY + lanes[id] * yGap };
  });

  // edges first (under the nodes)
  for (const id of order) {
    const c = engine.commit(id);
    for (const p of c.parents) {
      if (!pos[p]) continue;
      const a = pos[p], b = pos[id];
      const path = svgEl("path", {
        d: `M ${a.x} ${a.y} C ${a.x + xGap / 2} ${a.y}, ${b.x - xGap / 2} ${b.y}, ${b.x} ${b.y}`,
        class: "graph-edge",
      });
      svg.appendChild(path);
    }
  }

  // conflict markers
  const headId = engine.headCommitId();

  // nodes
  for (const id of order) {
    const p = pos[id];
    const c = engine.commit(id);
    const color = LANE_COLORS[lanes[id] % LANE_COLORS.length];
    const g = svgEl("g", { class: "graph-node", "data-id": id });

    const circle = svgEl("circle", { cx: p.x, cy: p.y, r: 14, fill: color, class: "graph-circle" });
    if (id === headId) circle.classList.add("is-head-commit");
    g.appendChild(circle);

    const idLabel = svgEl("text", { x: p.x, y: p.y + 30, class: "graph-id", "text-anchor": "middle" });
    idLabel.textContent = id;
    g.appendChild(idLabel);

    const title = svgEl("title");
    title.textContent = c.message;
    g.appendChild(title);

    svg.appendChild(g);
  }

  // branch tip labels
  const branchNames = Object.keys(engine.branches);
  branchNames.forEach((name) => {
    const tip = engine.branches[name];
    if (!tip || !pos[tip]) return;
    const p = pos[tip];
    const color = LANE_COLORS[lanes[tip] % LANE_COLORS.length];
    const isHead = engine.currentBranch() === name;
    const label = svgEl("g", { class: "branch-tag" + (isHead ? " is-current" : "") });
    const rect = svgEl("rect", { x: p.x - 26, y: p.y - 34, width: 52, height: 18, rx: 9, fill: color, opacity: isHead ? 1 : 0.55 });
    const text = svgEl("text", { x: p.x, y: p.y - 21, "text-anchor": "middle", class: "branch-tag-text" });
    text.textContent = name;
    label.appendChild(rect);
    label.appendChild(text);
    svg.appendChild(label);
    if (isHead) {
      const head = svgEl("text", { x: p.x, y: p.y - 42, "text-anchor": "middle", class: "head-label" });
      head.textContent = "HEAD";
      svg.appendChild(head);
    }
  });

  container.appendChild(svg);

  if (opts.animateLast) {
    const lastId = order[order.length - 1];
    const node = svg.querySelector(`.graph-node[data-id="${lastId}"] circle`);
    if (node) {
      node.classList.add("pop-in");
    }
  }
}

/* Small didactic diagram for the working-dir -> staging -> repo lifecycle. */
function renderWorkflowDiagram(container, state) {
  container.innerHTML = "";
  const stages = [
    { key: "workdir", label: "Working Directory", hint: "edited files" },
    { key: "staged", label: "Staging Area", hint: "git add" },
    { key: "committed", label: "Repository", hint: "git commit" },
  ];
  const wrap = document.createElement("div");
  wrap.className = "workflow-diagram";
  stages.forEach((s, i) => {
    const box = document.createElement("div");
    box.className = "workflow-box" + (state.active === s.key ? " is-active" : "");
    box.innerHTML = `<div class="workflow-title">${s.label}</div><div class="workflow-hint">${s.hint}</div>`;
    wrap.appendChild(box);
    if (i < stages.length - 1) {
      const arrow = document.createElement("div");
      arrow.className = "workflow-arrow" + (state.active === stages[i + 1].key ? " is-active" : "");
      arrow.textContent = "→";
      wrap.appendChild(arrow);
    }
  });
  container.appendChild(wrap);
}

window.renderCommitGraph = renderCommitGraph;
window.renderWorkflowDiagram = renderWorkflowDiagram;
