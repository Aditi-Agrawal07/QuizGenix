import { useState } from "react";

function ScoreRing({ percent }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  const passed = percent > 50;
  const ringColor =
    percent >= 80 ? "#16a34a" : passed ? "#4f7cff" : "#f59e0b";

  return (
    <div className="relative grid size-32 shrink-0 place-items-center">
      {passed ? (
        <>
          {/* Celebratory sparkles for > 50% */}
          <svg
            viewBox="0 0 24 24"
            className="absolute -right-1 -top-1 size-6 animate-pulse text-[#f59e0b] motion-reduce:animate-none"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="absolute -left-1 bottom-1 size-4 animate-pulse text-[#4f7cff] motion-reduce:animate-none"
            style={{ animationDelay: "300ms" }}
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="absolute bottom-0 right-1 size-3.5 animate-pulse text-[#16a34a] motion-reduce:animate-none"
            style={{ animationDelay: "600ms" }}
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" />
          </svg>
        </>
      ) : (
        /* Encouraging lightbulb badge for <= 50% */
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 grid size-8 place-items-center rounded-full border-2 border-[#fcd34d] bg-[#fef9c3] text-[#d97706]"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path
              d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}

      <svg viewBox="0 0 100 100" className="size-28 -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#e8eef7"
          strokeWidth="10"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <span className="block text-2xl font-bold leading-none text-ink">
            {percent}%
          </span>
          <span className="text-[11px] font-semibold text-muted">Score</span>
        </div>
      </div>
    </div>
  );
}

export default function ResultsView({ quiz, answers, onRetake, onNewPdf }) {
  const [filter, setFilter] = useState("all");

  const total = quiz.questions.length;
  const score = quiz.questions.reduce(
    (sum, question, index) => sum + (answers[index] === question.correctIndex ? 1 : 0),
    0
  );
  const wrong = total - score;
  const percent = Math.round((score / total) * 100);

  const verdict =
    percent >= 80
      ? { badge: "Great job!", note: "You have a strong grasp of this topic." }
      : percent > 50
        ? { badge: "Nice work!", note: "You passed — review the missed questions to make it 100%." }
        : {
            badge: "Keep going — you've got this!",
            note: "Every mistake helps you learn. Check the explanations below and try a retake.",
          };

  const items = quiz.questions
    .map((question, index) => ({
      question,
      index,
      chosen: answers[index],
      correct: answers[index] === question.correctIndex,
    }))
    .filter((item) => {
      if (filter === "correct") return item.correct;
      if (filter === "wrong") return !item.correct;
      return true;
    });

  return (
    <section className="mx-auto max-w-[760px]">
      {/* Summary card */}
      <div className="mb-6 rounded-2xl border border-line bg-card p-6">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <ScoreRing percent={percent} />

          <div className="flex-1 text-center sm:text-left">
            <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">
              {verdict.badge}
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl">{quiz.topic}</h1>
            <p className="mt-1 text-sm text-muted">{verdict.note}</p>
          </div>
        </div>

        {/* 3 visual stat tiles */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-3 text-center">
            <p className="text-2xl font-bold text-good">{score}</p>
            <p className="text-xs font-semibold text-[#166534]">Correct</p>
          </div>
          <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-3 text-center">
            <p className="text-2xl font-bold text-bad">{wrong}</p>
            <p className="text-xs font-semibold text-[#991b1b]">Incorrect</p>
          </div>
          <div className="rounded-xl border border-accent/25 bg-accent-soft px-3 py-3 text-center">
            <p className="text-2xl font-bold text-accent-dark">{total}</p>
            <p className="text-xs font-semibold text-accent-dark">Total</p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap justify-between gap-3">
          <button
            type="button"
            onClick={onRetake}
            className="min-w-[130px] flex-1 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent/50 sm:flex-none"
          >
            Retake quiz
          </button>
          <button
            type="button"
            onClick={onNewPdf}
            className="min-w-[130px] flex-1 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark sm:flex-none"
          >
            New quiz
          </button>
        </div>
      </div>

      {/* Review header + filter pills */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">Question review</h2>
        <div className="flex gap-1.5">
          {[
            { id: "all", label: `All (${total})` },
            { id: "correct", label: `Correct (${score})` },
            { id: "wrong", label: `Incorrect (${wrong})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? "bg-accent text-white"
                  : "border border-line bg-card text-muted hover:border-accent/50 hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Question review cards */}
      <div className="grid gap-3.5">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-line bg-card p-6 text-center text-sm text-muted">
            No questions in this filter.
          </p>
        ) : (
          items.map(({ question, index, chosen, correct }) => (
            <article
              key={index}
              className={`rounded-2xl border bg-card p-5 ${
                correct ? "border-[#bbf7d0]" : "border-[#fecaca]"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${
                    correct ? "bg-good" : "bg-bad"
                  }`}
                >
                  {correct ? "✓" : "✕"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-muted">
                    Question {index + 1}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold leading-snug text-ink">
                    {question.question}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        correct
                          ? "bg-[#f0fdf4] text-good"
                          : "bg-[#fef2f2] text-bad"
                      }`}
                    >
                      Your answer: {question.options[chosen] ?? "None"}
                    </span>
                    {!correct && (
                      <span className="rounded-lg bg-[#f0fdf4] px-2.5 py-1 text-xs font-semibold text-good">
                        Correct: {question.options[question.correctIndex]}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 rounded-xl bg-paper px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                    {question.explanation}
                  </p>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
