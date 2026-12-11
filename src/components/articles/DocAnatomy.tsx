import { useState } from "react";

type Section = {
  id: string;
  heading: string;
  /** Sample text for the section, as it would appear in the document. */
  body: string;
  /** What a reader did with this section before agents. */
  before: string;
  /** What a reader does with it now. */
  now: string;
};

type Doc = {
  id: string;
  /** Tab label, e.g. "ADR". */
  label: string;
  /** File path or document title shown at the top of the mock. */
  file: string;
  /** Status line under the file name. */
  meta?: string;
  sections: Section[];
};

type Props = {
  title?: string;
  docs: Doc[];
  beforeLabel?: string;
  nowLabel?: string;
  caption?: string;
};

/**
 * An annotated document. Tabs switch between document types; each one is shown
 * as a short sample file whose sections can be selected. The selected section
 * shows what a reader did with it before and what a reader does with it now.
 */
export function DocAnatomy({ title, docs, beforeLabel = "Before", nowLabel = "Now", caption }: Props) {
  const [docIndex, setDocIndex] = useState(0);
  const [sectionIndex, setSectionIndex] = useState(0);
  const doc = docs[docIndex];
  const section = doc.sections[Math.min(sectionIndex, doc.sections.length - 1)];

  const selectDoc = (index: number) => {
    window.posthog?.capture("doc_anatomy_doc_selected", { doc_id: docs[index].id });
    setDocIndex(index);
    setSectionIndex(0);
  };

  const selectSection = (index: number) => {
    window.posthog?.capture("doc_anatomy_section_selected", { doc_id: doc.id, section_id: doc.sections[index].id });
    setSectionIndex(index);
  };

  return (
    <figure suppressHydrationWarning className="article-reveal not-prose my-12" aria-label={title ?? "Document anatomy"}>
      {title && <div className="font-mono text-xs text-meta tracking-wider mb-4">{title}</div>}

      <div role="tablist" aria-label="Document type" className="flex border border-b-0 border-zinc-200 dark:border-zinc-800">
        {docs.map((item, index) => {
          const selected = index === docIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`doc-${item.id}`}
              onClick={() => selectDoc(index)}
              className={`touch-target focus-ring flex-1 px-3 py-2.5 font-mono text-xs text-left border-b-2 transition-colors ${
                selected
                  ? "border-lime-600 dark:border-lime-400 text-heading bg-zinc-50 dark:bg-zinc-900/40"
                  : "border-transparent text-meta hover:text-heading"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        id={`doc-${doc.id}`}
        role="tabpanel"
        className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] border border-zinc-200 dark:border-zinc-800"
      >
        <div className="bg-zinc-900 dark:bg-black text-zinc-200 p-3 sm:p-4 font-mono text-xs leading-relaxed">
          <div className="text-zinc-400 truncate">{doc.file}</div>
          {doc.meta && <div className="text-zinc-500 mb-3">{doc.meta}</div>}
          <ul className="space-y-1.5" aria-label="Sections">
            {doc.sections.map((item, index) => {
              const selected = item.id === section.id;
              return (
                <li key={`${doc.id}-${item.id}`}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => selectSection(index)}
                    className={`touch-target focus-ring w-full flex-col !items-stretch text-left px-2.5 py-2 border-l-2 transition-colors ${
                      selected
                        ? "border-lime-400 bg-zinc-800/80 dark:bg-zinc-900"
                        : "border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/40"
                    }`}
                  >
                    <span className={selected ? "text-lime-300" : "text-zinc-300"}>## {item.heading}</span>
                    <span className={`block mt-0.5 ${selected ? "text-zinc-200" : "text-zinc-500 line-clamp-1"}`}>
                      {item.body}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-900/40 p-3 sm:p-4 flex flex-col gap-3" aria-live="polite">
          <div className="font-mono text-[10px] uppercase tracking-wider text-meta">
            {doc.label} · {section.heading}
          </div>
          <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-2.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
              {beforeLabel}
            </div>
            <p className="text-sm leading-snug text-prose">{section.before}</p>
          </div>
          <div className="border border-lime-600/40 dark:border-lime-400/40 bg-white dark:bg-zinc-950 px-3 py-2.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-lime-700 dark:text-lime-400 mb-1">
              {nowLabel}
            </div>
            <p className="text-sm leading-snug text-heading">{section.now}</p>
          </div>
        </div>
      </div>

      {caption && (
        <figcaption className="mt-2 font-mono text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{caption}</figcaption>
      )}
    </figure>
  );
}
