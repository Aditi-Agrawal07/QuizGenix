import { useState } from "react";

export default function QuizView({ quiz, onFinish, onQuit }) {
  const total = quiz.questions.length;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(() => Array(total).fill(null));
  const [confirmQuit, setConfirmQuit] = useState(false);

  const question = quiz.questions[index];
  const selected = answers[index];
  const isLast = index === total - 1;

  function choose(optionIndex) {
    setAnswers((prev) => prev.map((value, i) => (i === index ? optionIndex : value)));
  }

  function next() {
    if (selected === null) return;
    if (isLast) onFinish(answers);
    else setIndex(index + 1);
  }

  return (
    <section className="mx-auto w-full max-w-[720px] rounded-2xl border border-line bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{quiz.topic}</p>
          <h2 className="mb-3 mt-2 text-3xl">Question {index + 1}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <p className="text-sm font-semibold text-muted">
            {index + 1} / {total}
          </p>
          <button
            type="button"
            onClick={() => setConfirmQuit(true)}
            className="rounded-lg border border-bad/30 bg-[#fef2f2] px-3 py-1.5 text-sm font-semibold text-bad transition-colors hover:border-bad hover:bg-[#fee2e2]"
          >
            Quit
          </button>
        </div>
      </div>

      {confirmQuit && (
        <div
          role="alertdialog"
          aria-labelledby="quit-title"
          className="mb-5 rounded-xl border-2 border-bad/40 bg-[#fef2f2] p-4"
        >
          <p id="quit-title" className="text-sm font-bold text-bad">
            Quit this quiz?
          </p>
          <p className="mt-1 text-sm text-[#991b1b]">
            This quiz and your answers will be removed. Are you sure?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onQuit}
              className="rounded-lg bg-bad px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#b91c1c]"
            >
              Yes, quit
            </button>
            <button
              type="button"
              onClick={() => setConfirmQuit(false)}
              className="rounded-lg border border-bad/25 bg-white px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-[#fff5f5]"
            >
              Keep going
            </button>
          </div>
        </div>
      )}

      <div aria-hidden="true" className="mb-4 h-1.5 overflow-hidden rounded-full bg-paper-2">
        <span
          className="block h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>

      {quiz.summary && <p className="mb-4 text-muted">{quiz.summary}</p>}

      <h3 className="text-[1.35rem] leading-snug">{question.question}</h3>

      <div className="my-5 grid gap-2.5">
        {question.options.map((option, optionIndex) => (
          <button
            key={optionIndex}
            type="button"
            onClick={() => choose(optionIndex)}
            className={`rounded-xl border px-3.5 py-3 text-left transition-colors ${
              selected === optionIndex
                ? "border-accent bg-accent-soft"
                : "border-line bg-white hover:border-accent/50"
            }`}
          >
            <span className="mr-2 font-semibold text-muted">
              {String.fromCharCode(65 + optionIndex)}.
            </span>
            {option}
          </button>
        ))}
      </div>

      <div className="flex justify-between gap-3">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
          className="min-w-[120px] rounded-xl border border-line px-4 py-3 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Back
        </button>
        <button
          type="button"
          disabled={selected === null}
          onClick={next}
          className="min-w-[120px] rounded-xl bg-accent px-4 py-3 font-bold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-accent"
        >
          {isLast ? "See score" : "Next"}
        </button>
      </div>
    </section>
  );
}
