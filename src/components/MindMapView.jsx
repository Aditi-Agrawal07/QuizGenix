import { useState } from "react";

const BRANCH_STYLES = [
  { border: "border-[#bfdbfe]", header: "bg-[#eff6ff] text-[#1d4ed8]", dot: "bg-[#3b82f6]" },
  { border: "border-[#bbf7d0]", header: "bg-[#f0fdf4] text-[#15803d]", dot: "bg-[#22c55e]" },
  { border: "border-[#fde68a]", header: "bg-[#fffbeb] text-[#b45309]", dot: "bg-[#f59e0b]" },
  { border: "border-[#ddd6fe]", header: "bg-[#f5f3ff] text-[#6d28d9]", dot: "bg-[#8b5cf6]" },
  { border: "border-[#fecdd3]", header: "bg-[#fff1f2] text-[#be123c]", dot: "bg-[#f43f5e]" },
  { border: "border-[#99f6e4]", header: "bg-[#f0fdfa] text-[#0f766e]", dot: "bg-[#14b8a6]" },
];

export default function MindMapView({ mindMap, onNewMindMap, onHome }) {
  const [collapsed, setCollapsed] = useState({});

  function toggleBranch(index) {
    setCollapsed((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  return (
    <section className="mx-auto max-w-[920px]">
      {/* Central topic node */}
      <div className="mx-auto max-w-[560px] rounded-2xl border-2 border-accent bg-card p-6 text-center">
        <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">
          Mind Map
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl">{mindMap.topic}</h1>
        {mindMap.summary && (
          <p className="mt-2 text-sm leading-relaxed text-muted">{mindMap.summary}</p>
        )}
      </div>

      {/* Visual connector stem */}
      <div aria-hidden="true" className="mx-auto h-7 w-0.5 bg-accent/40" />
      <div
        aria-hidden="true"
        className="mx-auto mb-5 hidden h-0.5 w-3/4 bg-accent/25 sm:block"
      />

      {/* Branches grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mindMap.branches.map((branch, branchIndex) => {
          const style = BRANCH_STYLES[branchIndex % BRANCH_STYLES.length];
          const isCollapsed = Boolean(collapsed[branchIndex]);

          return (
            <article
              key={branchIndex}
              className={`overflow-hidden rounded-2xl border bg-card ${style.border}`}
            >
              <button
                type="button"
                onClick={() => toggleBranch(branchIndex)}
                className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left font-bold ${style.header}`}
              >
                <span className="flex items-center gap-2 text-sm">
                  <span className={`size-2.5 shrink-0 rounded-full ${style.dot}`} />
                  {branch.title}
                </span>
                <span className="text-xs opacity-75">{isCollapsed ? "+" : "−"}</span>
              </button>

              {!isCollapsed && (
                <ul className="divide-y divide-line/60 px-4 py-2">
                  {branch.nodes.map((node, nodeIndex) => (
                    <li key={nodeIndex} className="py-2.5">
                      <p className="text-sm font-semibold text-ink">{node.title}</p>
                      {node.detail && (
                        <p className="mt-0.5 text-xs leading-relaxed text-muted">
                          {node.detail}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onNewMindMap}
          className="min-w-[150px] rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark"
        >
          New mind map
        </button>
        <button
          type="button"
          onClick={onHome}
          className="min-w-[150px] rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent/50"
        >
          Back to home
        </button>
      </div>
    </section>
  );
}
