const SOURCES = [
  {
    id: "pdf",
    title: "PDF File",
    description: "Upload lecture notes, a textbook chapter, or a worksheet.",
    badge: "PDF",
  },
  {
    id: "text",
    title: "Paste Text",
    description: "Copy and paste your own study notes, summary, or article.",
    badge: "TXT",
  },
  {
    id: "youtube",
    title: "YouTube Lecture",
    description: "Paste a YouTube lecture link and quiz yourself on the video.",
    badge: "YT",
  },
];

export default function SourceChooser({ onSelect, onBack }) {
  return (
    <section className="mx-auto max-w-[680px]">
      <div className="mb-4">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-semibold text-muted transition-colors hover:text-accent-dark"
        >
          ← Back
        </button>
      </div>

      <div className="mb-8 text-center">
        <p className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">
          Generate Quiz
        </p>
        <h1 className="mb-3 mt-4 text-3xl leading-[1.12] sm:text-4xl">
          What would you like to turn into a quiz?
        </h1>
        <p className="mx-auto max-w-md text-base leading-relaxed text-muted">
          Choose how you want to share your study material — a PDF file, pasted text, or a
          YouTube lecture link.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {SOURCES.map((source) => (
          <button
            key={source.id}
            type="button"
            onClick={() => onSelect(source.id)}
            className="group flex flex-col items-start rounded-2xl border border-line bg-card p-5 text-left transition-all hover:-translate-y-0.5 hover:border-accent hover:bg-accent-soft/40"
          >
            <span className="mb-4 inline-flex h-10 min-w-10 items-center justify-center rounded-xl bg-accent-soft px-2.5 text-xs font-bold tracking-wide text-accent-dark transition-colors group-hover:bg-accent group-hover:text-white">
              {source.badge}
            </span>
            <h2 className="mb-1.5 text-lg font-bold text-ink">{source.title}</h2>
            <p className="text-sm leading-relaxed text-muted">{source.description}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
