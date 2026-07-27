/* narrator.js
   Drives a "video-like" step-through explanation: each step narrates a line
   (via the browser's built-in speech synthesis, Web Speech API) while a
   caption appears and an optional action runs (e.g. mutating a GitEngine and
   re-rendering the graph). Falls back to timed captions if speech synthesis
   isn't available or the user prefers it muted. Nothing is uploaded or
   recorded — it's all synthesized locally in the browser. */

/* Voice names (by substring, case-insensitive) that tend to sound calmer/
   rounder than a platform's default TTS voice, roughly in preference order.
   This is a best-effort heuristic — actual availability depends on the OS. */
const SOFT_VOICE_HINTS = [
  "natural", "aria", "jenny", "zira", "samantha", "susan", "female",
  "google us english", "microsoft ana", "microsoft emma",
];

class Narrator {
  constructor({ captionEl, onStep, onDone, playBtn, progressEl }) {
    this.captionEl = captionEl;
    this.progressEl = progressEl;
    this.onStep = onStep || (() => {});
    this.onDone = onDone || (() => {});
    this.playBtn = playBtn;
    this.steps = [];
    this.index = -1;
    this.playing = false;
    this.muted = Store.get("gh-course-muted", false);
    this.rate = Store.get("gh-course-rate", 0.95);
    this.volume = Store.get("gh-course-volume", 0.8);
    this.pitch = Store.get("gh-course-pitch", 0.92);
    this.voiceName = Store.get("gh-course-voice", "");
    this.synth = window.speechSynthesis || null;
    this._voicesReady = false;
    if (this.synth) {
      const load = () => { this._voicesReady = true; };
      this.synth.addEventListener?.("voiceschanged", load);
      load();
    }
  }

  getVoices() {
    if (!this.synth) return [];
    return this.synth.getVoices() || [];
  }

  pickDefaultVoice() {
    const voices = this.getVoices();
    if (!voices.length) return null;
    if (this.voiceName) {
      const chosen = voices.find((v) => v.name === this.voiceName);
      if (chosen) return chosen;
    }
    for (const hint of SOFT_VOICE_HINTS) {
      const match = voices.find((v) => v.name.toLowerCase().includes(hint));
      if (match) return match;
    }
    return voices.find((v) => v.lang?.startsWith("en")) || voices[0];
  }

  load(steps) {
    this.stop();
    this.steps = steps;
    this.index = -1;
    this.updateProgress();
  }

  updateProgress() {
    if (this.progressEl) {
      const pct = this.steps.length ? Math.round(((this.index + 1) / this.steps.length) * 100) : 0;
      this.progressEl.style.width = pct + "%";
    }
  }

  setMuted(m) {
    this.muted = m;
    Store.set("gh-course-muted", m);
    if (m && this.synth) this.synth.cancel();
  }

  setRate(r) {
    this.rate = r;
    Store.set("gh-course-rate", r);
  }

  setVolume(v) {
    this.volume = v;
    Store.set("gh-course-volume", v);
  }

  setPitch(p) {
    this.pitch = p;
    Store.set("gh-course-pitch", p);
  }

  setVoiceName(name) {
    this.voiceName = name;
    Store.set("gh-course-voice", name);
  }

  play() {
    if (!this.steps.length) return;
    this.playing = true;
    if (this.playBtn) this.playBtn.textContent = "⏸ Pause";
    if (this.index < 0) this.index = 0;
    this._runStep();
  }

  pause() {
    this.playing = false;
    if (this.playBtn) this.playBtn.textContent = "▶ Play";
    if (this.synth) this.synth.cancel();
  }

  toggle() {
    this.playing ? this.pause() : this.play();
  }

  restart() {
    this.pause();
    this.index = -1;
    this.play();
  }

  stop() {
    this.pause();
    this.index = -1;
  }

  next() {
    if (this.index < this.steps.length - 1) {
      this.index++;
      this._runStep(true);
    }
  }

  prev() {
    if (this.index > 0) {
      this.index--;
      this._runStep(true);
    }
  }

  _runStep(manual) {
    const step = this.steps[this.index];
    if (!step) {
      this.pause();
      this.onDone();
      return;
    }
    if (this.captionEl) this.captionEl.textContent = step.caption;
    this.updateProgress();
    this.onStep(step, this.index);

    if (manual && !this.playing) return; // scrubbing manually while paused

    const text = step.speak || step.caption;
    if (!this.muted && this.synth && text) {
      this.synth.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = this.rate;
      utter.pitch = this.pitch;
      utter.volume = this.volume;
      const voice = this.pickDefaultVoice();
      if (voice) utter.voice = voice;
      utter.onend = () => this._advanceIfPlaying();
      utter.onerror = () => this._advanceIfPlaying();
      this.synth.speak(utter);
    } else {
      const ms = step.duration || Math.max(1400, text.length * 40);
      this._timer = setTimeout(() => this._advanceIfPlaying(), ms);
    }
  }

  _advanceIfPlaying() {
    if (!this.playing) return;
    if (this.index >= this.steps.length - 1) {
      this.pause();
      this.onDone();
      return;
    }
    this.index++;
    this._runStep();
  }
}

window.Narrator = Narrator;
