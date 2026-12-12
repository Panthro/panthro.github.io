import { useState } from "react";

type StepKind = "search" | "read" | "write" | "reuse" | "duplicate";

type Step = {
  kind: StepKind;
  /** File or search query the agent touched. */
  target: string;
  /** What the agent was thinking, in one line. */
  note: string;
};

type Run = {
  steps: Step[];
  /** One-line verdict shown when the run is complete. */
  outcome: string;
  tone: "lime" | "amber";
};

type Task = {
  id: string;
  /** The request given to the agent. */
  label: string;
  /** Run per model id. */
  runs: Record<string, Run>;
};

type Model = { id: string; label: string };

type Props = {
  title?: string;
  models: Model[];
  tasks: Task[];
  caption?: string;
};

const kindStyle: Record<StepKind, { label: string; cls: string }> = {
  search: { label: "search", cls: "text-zinc-300 border-zinc-600" },
  read: { label: "read", cls: "text-zinc-300 border-zinc-600" },
  write: { label: "write", cls: "text-zinc-50 border-zinc-300" },
  reuse: { label: "reuse", cls: "text-lime-400 border-lime-400" },
  duplicate: { label: "duplicate", cls: "text-amber-400 border-amber-400" },
};

/**
 * Replays how a coding agent works through one task in different codebase
 * shapes. The reader picks a task and a shape, then steps through the files
 * the agent searches, reads, writes, reuses or duplicates.
 */
export function AgentTrace({ title, models, tasks, caption }: Props) {
  const [taskIndex, setTaskIndex] = useState(0);
  const [modelIndex, setModelIndex] = useState(0);
  const [shown, setShown] = useState(1);

  const task = tasks[taskIndex];
  const model = models[modelIndex];
  const run = task.runs[model.id];
  const done = shown >= run.steps.length;

  const reset = (nextTask: number, nextModel: number) => {
    window.posthog?.capture("agent_trace_selected", { task_id: tasks[nextTask].id, model_id: models[nextModel].id });
    setTaskIndex(nextTask);
    setModelIndex(nextModel);
    setShown(1);
  };

  const next = () => {
    const value = done ? 1 : shown + 1;
    if (value === run.steps.length) {
      window.posthog?.capture("agent_trace_completed", { task_id: task.id, model_id: model.id });
    }
    setShown(value);
  };

  const visible = run.steps.slice(0, shown);
  const opened = visible.filter((s) => s.kind === "read").length;
  const written = visible.filter((s) => s.kind === "write" || s.kind === "duplicate").length;
  const duplicates = visible.filter((s) => s.kind === "duplicate").length;

  return (
    <figure suppressHydrationWarning className="article-reveal not-prose my-12" aria-label={title ?? "Agent trace"}>
      {title && <div className="font-mono text-xs text-meta tracking-wider mb-4">{title}</div>}

      <div className="border border-zinc-200 dark:border-zinc-800">
        <div className="p-3 sm:p-4 border-b border-zinc-200 dark:border-zinc-800 space-y-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-meta mb-1.5">The task</div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Task">
              {tasks.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={index === taskIndex}
                  onClick={() => reset(index, modelIndex)}
                  className={`touch-target focus-ring px-2.5 py-1.5 text-sm text-left border transition-colors ${
                    index === taskIndex
                      ? "border-zinc-400 dark:border-zinc-500 bg-zinc-50 dark:bg-zinc-900 text-heading"
                      : "border-zinc-200 dark:border-zinc-800 text-prose hover:text-heading"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-meta mb-1.5">The codebase</div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Codebase shape">
              {models.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={index === modelIndex}
                  onClick={() => reset(taskIndex, index)}
                  className={`touch-target focus-ring px-2.5 py-1.5 font-mono text-xs border transition-colors ${
                    index === modelIndex
                      ? "border-zinc-400 dark:border-zinc-500 bg-zinc-50 dark:bg-zinc-900 text-heading"
                      : "border-zinc-200 dark:border-zinc-800 text-meta hover:text-heading"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ol className="bg-zinc-950 text-zinc-200 p-3 sm:p-4 space-y-2 min-h-[14rem]" aria-live="polite">
          {visible.map((step, index) => {
            const style = kindStyle[step.kind];
            return (
              <li key={`${task.id}-${model.id}-${index}`} className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-2 items-start">
                <span className={`font-mono text-[10px] uppercase tracking-wider border px-1.5 py-0.5 text-center ${style.cls}`}>
                  {style.label}
                </span>
                <div className="min-w-0">
                  <code className="block font-mono text-xs text-zinc-100 break-all">{step.target}</code>
                  <span className="block text-xs text-zinc-400 leading-snug">{step.note}</span>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="p-3 sm:p-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="button"
            onClick={next}
            className="touch-target focus-ring self-start px-3 py-1.5 font-mono text-xs border border-zinc-400 dark:border-zinc-500 text-heading hover:bg-zinc-50 dark:hover:bg-zinc-900"
          >
            {done ? "Replay" : `Next step (${shown}/${run.steps.length})`}
          </button>
          <div className="font-mono text-xs text-meta flex flex-wrap gap-x-4 gap-y-1">
            <span>files read: <span className="text-heading">{opened}</span></span>
            <span>files written: <span className="text-heading">{written}</span></span>
            <span>
              duplicated logic:{" "}
              <span className={duplicates > 0 ? "text-amber-700 dark:text-amber-400" : "text-heading"}>{duplicates}</span>
            </span>
          </div>
        </div>

        {done && (
          <div
            className={`px-3 sm:px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 border-l-2 text-sm text-heading ${
              run.tone === "lime" ? "border-l-lime-600 dark:border-l-lime-400" : "border-l-amber-600 dark:border-l-amber-400"
            }`}
          >
            {run.outcome}
          </div>
        )}
      </div>

      {caption && (
        <figcaption className="mt-2 font-mono text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{caption}</figcaption>
      )}
    </figure>
  );
}
