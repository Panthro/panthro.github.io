import { useState, type ReactNode } from "react";

type Layer = {
  id: string;
  /** Name of the layer, e.g. "Use cases". */
  label: string;
  /** Example file names that live in this layer. */
  files: string[];
  /** What belongs here. */
  holds: string;
  /** The rule that keeps the layer honest. */
  rule: string;
  /** What a coding agent experiences when it works in this layer. */
  agent: string;
};

type Model = {
  id: string;
  label: string;
  /** One line under the toggle. */
  summary: string;
  /** Innermost layer first. */
  layers: Layer[];
  tone: "amber" | "lime";
};

type Props = {
  title?: string;
  models: Model[];
  caption?: string;
};

const tones = {
  amber: {
    ring: "border-amber-600/70 dark:border-amber-400/70",
    on: "bg-amber-50 dark:bg-amber-950/40 border-amber-600 dark:border-amber-400",
    text: "text-amber-700 dark:text-amber-400",
  },
  lime: {
    ring: "border-lime-600/70 dark:border-lime-400/70",
    on: "bg-lime-50 dark:bg-lime-950/40 border-lime-600 dark:border-lime-400",
    text: "text-lime-700 dark:text-lime-400",
  },
};

/**
 * Two architecture shapes drawn as nested rings. The reader switches between
 * models and selects a ring to see what lives there, the rule that guards it,
 * and how a coding agent experiences it.
 */
export function LayerRings({ title, models, caption }: Props) {
  const [modelIndex, setModelIndex] = useState(0);
  const [layerIndex, setLayerIndex] = useState(0);
  const model = models[modelIndex];
  const layer = model.layers[Math.min(layerIndex, model.layers.length - 1)];
  const tone = tones[model.tone];

  const pickModel = (index: number) => {
    window.posthog?.capture("layer_rings_model_selected", { model_id: models[index].id });
    setModelIndex(index);
    setLayerIndex(0);
  };

  const pickLayer = (index: number) => {
    window.posthog?.capture("layer_rings_layer_selected", { model_id: model.id, layer_id: model.layers[index].id });
    setLayerIndex(index);
  };

  // Render outermost first so each inner ring nests inside the previous one.
  const renderRing = (index: number): ReactNode => {
    const item = model.layers[index];
    const selected = item.id === layer.id;
    const inner = index > 0 ? renderRing(index - 1) : null;
    return (
      <div
        className={`border ${selected ? tone.on : `${tone.ring} bg-white/60 dark:bg-zinc-950/60`} p-2 sm:p-3 transition-colors`}
      >
        <button
          type="button"
          aria-pressed={selected}
          onClick={() => pickLayer(index)}
          className={`touch-target focus-ring w-full text-left font-mono text-[11px] sm:text-xs uppercase tracking-wider px-1 ${
            selected ? `${tone.text} font-bold` : "text-meta hover:text-heading"
          }`}
        >
          {item.label}
        </button>
        {inner && <div className="mt-1.5">{inner}</div>}
      </div>
    );
  };

  return (
    <figure suppressHydrationWarning className="article-reveal not-prose my-12" aria-label={title ?? "Architecture layers"}>
      {title && <div className="font-mono text-xs text-meta tracking-wider mb-4">{title}</div>}

      <div className="flex flex-wrap gap-1.5 mb-3" role="group" aria-label="Architecture model">
        {models.map((item, index) => {
          const on = index === modelIndex;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={on}
              onClick={() => pickModel(index)}
              className={`touch-target focus-ring px-3 py-1.5 font-mono text-xs border transition-colors ${
                on
                  ? `${tones[item.tone].on} ${tones[item.tone].text}`
                  : "border-zinc-200 dark:border-zinc-800 text-meta hover:text-heading"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <p className="text-sm text-prose mb-4">{model.summary}</p>

      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] border border-zinc-200 dark:border-zinc-800">
        <div className="p-3 sm:p-4 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800">
          {renderRing(model.layers.length - 1)}
          <div className="mt-2 font-mono text-[10px] text-meta">Outer rings depend on inner rings. Never the reverse.</div>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-900/40 p-3 sm:p-4 flex flex-col gap-3" aria-live="polite">
          <div className={`font-mono text-sm font-bold ${tone.text}`}>{layer.label}</div>
          <div className="flex flex-wrap gap-1">
            {layer.files.map((file) => (
              <code
                key={file}
                className="font-mono text-[11px] px-1.5 py-0.5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-heading"
              >
                {file}
              </code>
            ))}
          </div>
          <dl className="space-y-2.5 text-sm leading-snug">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-meta">What lives here</dt>
              <dd className="text-heading">{layer.holds}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-meta">The rule</dt>
              <dd className="text-heading">{layer.rule}</dd>
            </div>
            <div className={`border-l-2 ${tone.ring} pl-3`}>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-meta">What the agent sees</dt>
              <dd className="text-heading">{layer.agent}</dd>
            </div>
          </dl>
        </div>
      </div>

      {caption && (
        <figcaption className="mt-2 font-mono text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{caption}</figcaption>
      )}
    </figure>
  );
}
