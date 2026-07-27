/* quiz.js
   Small self-contained multiple-choice quiz renderer with scoring and
   IndexedDB-backed (via Store) persistence of best score per chapter. */

function renderQuiz(container, chapterId, questions) {
  container.innerHTML = "";
  const form = document.createElement("div");
  form.className = "quiz";
  const answers = new Array(questions.length).fill(null);

  questions.forEach((q, qi) => {
    const qEl = document.createElement("div");
    qEl.className = "quiz-question";
    const title = document.createElement("p");
    title.className = "quiz-question-title";
    title.textContent = `${qi + 1}. ${q.q}`;
    qEl.appendChild(title);

    const opts = document.createElement("div");
    opts.className = "quiz-options";
    q.options.forEach((opt, oi) => {
      const id = `q${qi}-o${oi}-${chapterId}`;
      const label = document.createElement("label");
      label.className = "quiz-option";
      label.setAttribute("for", id);
      const input = document.createElement("input");
      input.type = "radio";
      input.name = `q${qi}-${chapterId}`;
      input.id = id;
      input.value = oi;
      input.addEventListener("change", () => { answers[qi] = oi; });
      label.appendChild(input);
      const span = document.createElement("span");
      span.textContent = opt;
      label.appendChild(span);
      opts.appendChild(label);
    });
    qEl.appendChild(opts);
    form.appendChild(qEl);
  });

  const submitBtn = document.createElement("button");
  submitBtn.className = "btn btn-primary";
  submitBtn.textContent = "Check my answers";
  const result = document.createElement("div");
  result.className = "quiz-result";

  submitBtn.addEventListener("click", () => {
    let score = 0;
    questions.forEach((q, qi) => {
      const optionEls = form.querySelectorAll(`.quiz-question:nth-child(${qi + 1}) .quiz-option`);
      optionEls.forEach((el, oi) => {
        el.classList.remove("is-correct", "is-wrong");
        if (oi === q.answer) el.classList.add("is-correct");
        else if (oi === answers[qi]) el.classList.add("is-wrong");
      });
      if (answers[qi] === q.answer) score++;
    });
    const pct = Math.round((score / questions.length) * 100);
    result.textContent = `You scored ${score}/${questions.length} (${pct}%)`;
    result.className = "quiz-result " + (pct >= 70 ? "is-good" : "is-needs-work");
    const scores = Store.get("gh-course-quiz-scores", {});
    Store.set("gh-course-quiz-scores", { ...scores, [chapterId]: Math.max(scores[chapterId] || 0, pct) });
    if (pct >= 70 && window.markChapterComplete) window.markChapterComplete(chapterId);
  });

  form.appendChild(submitBtn);
  form.appendChild(result);
  container.appendChild(form);
}

window.renderQuiz = renderQuiz;
