const CLASSES = [
  { value: "Class 1–5", label: "Class 1–5", hint: "Simple & fun" },
  { value: "Class 6–8", label: "Class 6–8", hint: "Middle school" },
  { value: "Class 9–10", label: "Class 9–10", hint: "High school" },
  { value: "Class 11–12", label: "Class 11–12", hint: "Senior" },
  { value: "College", label: "College", hint: "In-depth" },
  { value: "General", label: "General", hint: "Everyday" },
];

const DEPTHS = [
  { value: "overview", label: "Overview", hint: "4–5 main branches" },
  { value: "detailed", label: "Detailed", hint: "5–6 deeper branches" },
];

export default function MindMapForm({
  topic,
  onTopicChange,
  classLevel,
  onClassLevelChange,
  depth,
  onDepthChange,
  error,
  onChangeSource,
  onSubmit,
}) {
  return (
    <section className="mx-auto max-w-[560px]">
      <div className="mb-8 text-center">
        <p className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">
          Visual learning
        </p>
        <h1 className="mb-3 mt-4 text-3xl leading-[1.12] sm:text-4xl">
          Turn any topic into a mind map.
        </h1>
        <p className="mx-auto max-w-md text-base leading-relaxed text-muted">
          Type a subject or chapter name and QuizGenix will break it down into clear,
          connected branches for your class level.
        </p>
      </div>

      <form
        className="rounded-2xl border border-line bg-card p-6"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onChangeSource}
            className="text-sm font-semibold text-muted transition-colors hover:text-accent-dark"
          >
            ← Back
          </button>
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-dark">
            Mind Map
          </span>
        </div>

        <div className="mb-5">
          <label htmlFor="mindmap-topic-input" className="mb-2 flex items-center gap-2">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-dark">
              1
            </span>
            <span className="text-sm font-semibold text-ink">Enter a topic</span>
          </label>
          <input
            id="mindmap-topic-input"
            type="text"
            maxLength={120}
            value={topic}
            onChange={(event) => onTopicChange(event.target.value)}
            placeholder="e.g. Human Brain, Photosynthesis, Solar System"
            className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:ring-3 focus:ring-accent/15"
          />
        </div>

        <div className="mb-5">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-dark">
              2
            </span>
            <span className="text-sm font-semibold text-ink">Which class are you in?</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {CLASSES.map((item) => {
              const active = classLevel === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onClassLevelChange(item.value)}
                  className={`rounded-xl border px-2 py-2.5 text-center transition-colors ${
                    active
                      ? "border-accent bg-accent-soft text-accent-dark"
                      : "border-line bg-white text-ink hover:border-accent/50"
                  }`}
                >
                  <span className="block text-sm font-semibold">{item.label}</span>
                  <span className="block text-xs text-muted">{item.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-dark">
              3
            </span>
            <span className="text-sm font-semibold text-ink">Detail level</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {DEPTHS.map((item) => {
              const active = depth === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onDepthChange(item.value)}
                  className={`rounded-xl border px-3 py-2.5 text-center transition-colors ${
                    active
                      ? "border-accent bg-accent-soft text-accent-dark"
                      : "border-line bg-white text-ink hover:border-accent/50"
                  }`}
                >
                  <span className="block text-sm font-semibold">{item.label}</span>
                  <span className="block text-xs text-muted">{item.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-xl bg-[#fef2f2] px-3.5 py-2.5 text-sm text-bad"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={topic.trim().length < 2}
          className="w-full rounded-xl bg-accent px-5 py-3 font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-accent"
        >
          Create mind map
        </button>
      </form>
    </section>
  );
}
