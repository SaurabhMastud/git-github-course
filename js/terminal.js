/* terminal.js
   A minimal in-browser terminal widget bound to a GitEngine instance.
   Renders a scrolling output log + a single-line input with command
   history (Up/Down arrows), executes each line through engine.run(),
   and notifies a callback after every command so the host page can
   re-render the graph and check exercise goals. */

class Terminal {
  constructor(container, engine, { onChange, prompt = "$" } = {}) {
    this.engine = engine;
    this.onChange = onChange || (() => {});
    this.history = [];
    this.historyIdx = -1;
    this.prompt = prompt;

    this.root = document.createElement("div");
    this.root.className = "terminal";
    this.log = document.createElement("div");
    this.log.className = "terminal-log";
    this.inputRow = document.createElement("div");
    this.inputRow.className = "terminal-input-row";

    const promptSpan = document.createElement("span");
    promptSpan.className = "terminal-prompt";
    promptSpan.textContent = prompt;

    this.input = document.createElement("input");
    this.input.type = "text";
    this.input.autocomplete = "off";
    this.input.spellcheck = false;
    this.input.className = "terminal-input";
    this.input.placeholder = "type a git command…";

    this.inputRow.appendChild(promptSpan);
    this.inputRow.appendChild(this.input);
    this.root.appendChild(this.log);
    this.root.appendChild(this.inputRow);
    container.appendChild(this.root);

    this.input.addEventListener("keydown", (e) => this._onKeyDown(e));
    this.root.addEventListener("click", () => this.input.focus());
  }

  _onKeyDown(e) {
    if (e.key === "Enter") {
      const line = this.input.value;
      this.input.value = "";
      this.runLine(line);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (this.historyIdx > 0) { this.historyIdx--; this.input.value = this.history[this.historyIdx] || ""; }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (this.historyIdx < this.history.length) {
        this.historyIdx++;
        this.input.value = this.history[this.historyIdx] || "";
      }
    }
  }

  print(text, cls = "") {
    const line = document.createElement("div");
    line.className = "terminal-line " + cls;
    line.textContent = text;
    this.log.appendChild(line);
    this.log.scrollTop = this.log.scrollHeight;
  }

  runLine(rawLine) {
    const line = rawLine.trim();
    if (!line) return;
    this.print(`${this.prompt} ${line}`, "terminal-echo");
    this.history.push(line);
    this.historyIdx = this.history.length;

    if (line === "clear") { this.log.innerHTML = ""; return; }

    const result = this.engine.run(line);
    if (result.output) this.print(result.output, result.error ? "terminal-error" : "terminal-output");
    this.onChange(line, result);
  }

  seed(lines) {
    for (const l of lines) this.runLine(l);
  }

  reset() {
    this.log.innerHTML = "";
    this.history = [];
    this.historyIdx = -1;
  }
}

window.Terminal = Terminal;
