const MODES = [
  {
    id: "quiz",
    badge: "QUIZ",
    title: "Generate Quiz",
    description:
      "Upload a PDF, paste notes, or share a YouTube lecture to create a multiple-choice quiz with scores and explanations.",
  },
  {
    id: "mindmap",
    badge: "MAP",
    title: "Generate Mind Map",
    description:
      "Enter any topic or chapter name to build a visual mind map with connected branches and bite-sized notes.",
  },
];

export default function ModeChooser({ onSelect }) {
  return (
    <section className="mx-auto max-w-[680px]">
      <div className="mb-8 text-center">
        <p className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">
          Welcome to QuizGenix
        </p>
        <h1 className="mb-3 mt-4 text-3xl leading-[1.12] sm:text-4xl">
          What would you like to generate today?
        </h1>
        <p className="mx-auto max-w-md text-base leading-relaxed text-muted">
          Choose whether you want to test yourself with a quiz or explore a topic visually
          with a mind map.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => onSelect(mode.id)}
            className="group flex flex-col items-start rounded-2xl border border-line bg-card p-6 text-left transition-all hover:-translate-y-0.5 hover:border-accent hover:bg-accent-soft/40"
          >
            <span className="mb-4 inline-flex h-10 min-w-10 items-center justify-center rounded-xl bg-accent-soft px-3 text-xs font-bold tracking-wide text-accent-dark transition-colors group-hover:bg-accent group-hover:text-white">
              {mode.badge}
            </span>
            <h2 className="mb-2 text-xl font-bold text-ink">{mode.title}</h2>
            <p className="text-sm leading-relaxed text-muted">{mode.description}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
