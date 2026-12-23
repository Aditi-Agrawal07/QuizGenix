import { useEffect, useState } from "react";

const QUIZ_STEPS = [
  { label: "Reading your material", detail: "Pulling out the text and main sections" },
  { label: "Finding the key ideas", detail: "Spotting facts worth testing" },
  { label: "Writing questions", detail: "Drafting options and explanations" },
  { label: "Checking answers", detail: "Removing unclear or duplicate options" },
];

const MINDMAP_STEPS = [
  { label: "Understanding your topic", detail: "Identifying the core subject" },
  { label: "Mapping main branches", detail: "Organizing the key areas" },
  { label: "Adding subtopics", detail: "Writing clear, bite-sized details" },
  { label: "Polishing layout", detail: "Connecting everything neatly" },
];

// Steps advance on a timer; the API gives no real progress, so the last step
// stays active until the result arrives.
const STEP_MS = 3000;

const SOURCE_BADGES = { pdf: "PDF", text: "TXT", youtube: "YT", mindmap: "MAP" };

const DIFFICULTY_LABELS = { easy: "Easy", medium: "Medium", hard: "Hard" };
const DEPTH_LABELS = { overview: "Overview", detailed: "Detailed" };

function StepIcon({ state }) {
  if (state === "done") {
    return (
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-white">
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  if (state === "active") {
    return (
      <span className="size-6 shrink-0 animate-spin rounded-full border-[3px] border-accent-soft border-t-accent" />
    );
  }
  return <span className="size-6 shrink-0 rounded-full border-2 border-line bg-white" />;
}

// Never reaches 100% on its own: the bar only finishes when the quiz arrives.
const STEP_PROGRESS = [20, 44, 68, 88];
const STEP_CHEERS = ["Liftoff!", "Cruising along…", "Almost there…", "Final checks…"];

function Rocket() {
  return (
    <svg viewBox="0 0 48 48" className="size-14 drop-shadow-sm" fill="none">
      <g className="animate-flame motion-reduce:animate-none" style={{ transformOrigin: "14px 24px" }}>
        <path d="M1 24c4-7 9-8 13-5v10c-4 3-9 2-13-5Z" fill="#fb923c" />
        <path d="M6 24c2.5-3 5.5-3.5 8-2.5v5c-2.5 1-5.5.5-8-2.5Z" fill="#fde047" />
      </g>
      <path d="M17 16 10 6l14 8Z" fill="#fb7185" stroke="#e11d48" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M17 32 10 42l14-8Z" fill="#fb7185" stroke="#e11d48" strokeWidth="1.6" strokeLinejoin="round" />
      <path
        d="M13 24C13 13 30 12 45 24 30 36 13 35 13 24Z"
        fill="#ffffff"
        stroke="var(--color-accent)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M40 20.2C42 21.5 43.5 22.7 45 24c-1.5 1.3-3 2.5-5 3.8Z" fill="#fb7185" />
      <circle cx="28" cy="24" r="5" fill="#bfdbfe" stroke="var(--color-accent)" strokeWidth="2.2" />
      <circle cx="26.5" cy="22.5" r="1.5" fill="#ffffff" />
    </svg>
  );
}

function RocketProgress({ step, totalSteps }) {
  const progress = STEP_PROGRESS[step];

  return (
    <div aria-hidden="true" className="mb-6 rounded-xl bg-paper px-4 pb-4 pt-3">
      <div className="mb-2 flex items-center justify-between text-xs font-semibold">
        <span className="text-muted">
          Step {step + 1} of {totalSteps}
        </span>
        <span className="text-accent-dark">{STEP_CHEERS[step]}</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative h-14 flex-1">
          <div className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 rounded-full border border-line bg-white" />
          <div
            className="absolute left-0 top-1/2 h-4 -translate-y-1/2 animate-stripes rounded-full transition-[width] duration-700 ease-out motion-reduce:animate-none"
            style={{
              width: `${progress}%`,
              backgroundColor: "var(--color-accent)",
              backgroundImage:
                "linear-gradient(45deg, rgba(255,255,255,0.28) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.28) 75%, transparent 75%, transparent)",
              backgroundSize: "20px 20px",
            }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-[left] duration-700 ease-out"
            style={{ left: `calc(${progress}% - 46px)` }}
          >
            <div className="animate-bob motion-reduce:animate-none">
              <Rocket />
            </div>
          </div>
        </div>

        <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-[#fcd34d] bg-[#fef9c3]">
          <svg viewBox="0 0 24 24" className="size-6 text-[#f59e0b]" fill="currentColor">
            <path d="M12 2.5l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17l-5.7 3 1.1-6.3L2.8 9.2l6.4-.9L12 2.5Z" />
          </svg>
        </span>
      </div>
    </div>
  );
}

export default function LoadingView({
  mode = "quiz",
  sourceType,
  sourceName,
  settings,
  mindMapClass = "Class 9–10",
  mindMapDepth = "overview",
}) {
  const isMindMap = mode === "mindmap";
  const steps = isMindMap ? MINDMAP_STEPS : QUIZ_STEPS;
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setStep((current) => Math.min(current + 1, steps.length - 1)),
      STEP_MS
    );
    return () => clearInterval(id);
  }, [steps.length]);

  const chips = isMindMap
    ? [mindMapClass, DEPTH_LABELS[mindMapDepth] || mindMapDepth, "Mind Map"]
    : [
        `${settings.questionCount} questions`,
        DIFFICULTY_LABELS[settings.difficulty] || settings.difficulty,
        settings.topic.trim() ? `Topic: ${settings.topic.trim()}` : "Auto topic",
      ];

  return (
    <section className="mx-auto max-w-[560px]">
      <div className="mb-8 text-center">
        <p className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">
          Generating
        </p>
        <h1 className="mb-3 mt-4 text-3xl leading-[1.12] sm:text-4xl">
          {isMindMap ? "Creating your mind map…" : "Creating your quiz…"}
        </h1>
        <p className="mx-auto max-w-md text-base leading-relaxed text-muted">
          {isMindMap
            ? "This usually takes a few seconds. Keep this tab open and your mind map will appear automatically."
            : "This usually takes 10–20 seconds. Keep this tab open and your quiz will appear automatically."}
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-card p-6">
        <div className="mb-5 flex items-center gap-3 rounded-xl bg-paper px-4 py-3">
          <span className="inline-flex h-10 min-w-10 items-center justify-center rounded-xl bg-accent-soft px-2.5 text-xs font-bold tracking-wide text-accent-dark">
            {SOURCE_BADGES[isMindMap ? "mindmap" : sourceType] || "DOC"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {sourceName || (isMindMap ? "Your topic" : "Your study material")}
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-line bg-white px-2 py-0.5 text-xs text-muted"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>

        <RocketProgress step={step} totalSteps={steps.length} />

        <ol className="grid gap-4" aria-live="polite">
          {steps.map((item, index) => {
            const state = index < step ? "done" : index === step ? "active" : "pending";
            return (
              <li key={item.label} className="flex items-start gap-3">
                <StepIcon state={state} />
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      state === "pending" ? "text-muted" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="text-xs text-muted">{item.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
