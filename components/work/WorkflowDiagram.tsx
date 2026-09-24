import type { Project } from "@/data/projects";

/**
 * Visual system-architecture strip: LEAD SOURCE → CRM → … → FOLLOW-UP.
 * Rendered as an accessible ordered list styled as connected blocks.
 */
export default function WorkflowDiagram({ project }: { project: Project }) {
  return (
    <div className="border border-line bg-surface p-5 sm:p-8">
      <p className="label text-faint">The system</p>
      <ol className="mt-5 flex flex-col gap-0">
        {project.system.map((node, i) => (
          <li key={node} className="flex gap-4">
            <div className="flex flex-col items-center" aria-hidden="true">
              <span
                className={`flex h-8 w-8 items-center justify-center border font-display text-xs font-bold ${
                  i === 0 || i === project.system.length - 1
                    ? "border-accent bg-accent text-void"
                    : "border-line bg-void text-muted"
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              {i < project.system.length - 1 && <span className="w-px flex-1 bg-line" />}
            </div>
            <div className={i < project.system.length - 1 ? "pb-6" : ""}>
              <p className="font-display pt-1 text-base font-bold uppercase tracking-wide text-ink">
                {node}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
