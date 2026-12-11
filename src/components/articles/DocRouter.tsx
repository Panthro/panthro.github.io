import { useState } from "react";

type Tone = "lime" | "amber" | "zinc";

type Outcome = {
  id: string;
  /** Short name of the document, e.g. "ADR". */
  label: string;
  /** One line on what this document is for. */
  hint: string;
  tone: Tone;
};

type Case = {
  id: string;
  /** The change someone is about to make, in plain words. */
  change: string;
  /** Id of the outcome this change needs. */
  outcome: string;
  /** Why this document, and not another. */
  why: string;
};

type Props = {
  title?: string;
  outcomes: Outcome[];
  cases: Case[];
  caption?: string;
};

const toneClasses: Record<Tone, { border: string; text: string; dot: string }> = {
  lime: {
    border: "border-lime-600 dark:border-lime-400",
    text: "text-lime-700 dark:text-lime-400",
    dot: "bg-lime-600 dark:bg-lime-400",
  },
  amber: {
    border: "border-amber-600 dark:border-amber-400",
    text: "text-amber-700 dark:text-amber-400",
    dot: "bg-amber-600 dark:bg-amber-400",
  },
  zinc: {
    border: "border-zinc-500 dark:border-zinc-400",
    text: "text-zinc-700 dark:text-zinc-300",
    dot: "bg-zinc-500 dark:bg-zinc-400",
  },
};

/**
 * Which document a change needs. The reader picks a change from a list; the
 * matching outcome lights up in a row of document types, with the reason.
 */
export function DocRouter({ title, outcomes, cases, caption }: Props) {
  const [active, setActive] = useState(0);
  const current = cases[active];
  const outcome = outcomes.find((item) => item.id === current.outcome) ?? outcomes[0];
  const tone = toneClasses[outcome.tone];

  const select = (index: number) => {
    window.posthog?.capture("doc_router_case_selected", { case_id: cases[index].id, outcome: cases[index].outcome });
    setActive(index);
  };

  return (
    <figure suppressHydrationWarning className="article-reveal not-prose my-12" aria-label={title ?? "Which document?"}>
      {title && <div className="font-mono text-xs text-meta tracking-wider mb-4">{title}</div>}

      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] border border-zinc-200 dark:border-zinc-800">
        <div className="border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800 p-3 sm:p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-meta mb-2">The change</div>
          <ul className="space-y-1.5">
            {cases.map((item, index) => {
              const selected = index === active;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => select(index)}
                    className={`touch-target focus-ring w-full text-left px-2.5 py-2 text-sm leading-snug border transition-colors ${
                      selected
                        ? "border-zinc-400 dark:border-zinc-500 bg-zinc-50 dark:bg-zinc-900 text-heading"
                        : "border-transparent text-prose hover:text-heading hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                    }`}
                  >
                    {item.change}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-900/40 p-3 sm:p-4 flex flex-col gap-4" aria-live="polite">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" aria-hidden="true">
            {outcomes.map((item) => {
              const on = item.id === outcome.id;
              const itemTone = toneClasses[item.tone];
              return (
                <div
                  key={item.id}
                  className={`border px-2 py-1.5 font-mono text-xs transition-colors ${
                    on
                      ? `${itemTone.border} ${itemTone.text} bg-white dark:bg-zinc-950`
                      : "border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600"
                  }`}
                >
                  {item.label}
                </div>
              );
            })}
          </div>

          <div className={`border-l-2 ${tone.border} bg-white dark:bg-zinc-950 px-3 py-3`}>
            <div className="flex items-center gap-2 mb-1">
              <span className={`inline-block h-2 w-2 ${tone.dot}`} aria-hidden="true" />
              <span className={`font-mono text-xs font-bold ${tone.text}`}>{outcome.label}</span>
              <span className="font-mono text-[10px] text-meta">{outcome.hint}</span>
            </div>
            <p className="text-sm leading-snug text-heading">{current.why}</p>
          </div>
        </div>
      </div>

      {caption && (
        <figcaption className="mt-2 font-mono text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{caption}</figcaption>
      )}
    </figure>
  );
}
