import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa";
import { LuBookOpen, LuArrowUpRight } from "react-icons/lu";
import distanceToNow from "@/lib/dateRelative";
import type { KnowledgeGraph } from "@/lib/knowledge";

interface KnowledgeCardProps {
  graph: KnowledgeGraph;
}

function parseValidDate(isoDate: string): Date | null {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatUtcDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default function KnowledgeCard({ graph }: KnowledgeCardProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatedDate = parseValidDate(graph.updatedAt);
  const updatedLabel = updatedDate
    ? mounted
      ? distanceToNow(updatedDate)
      : formatUtcDate(updatedDate)
    : null;

  return (
    <article className="flex flex-col w-full bg-surface border border-line hover:border-line-strong rounded-lg transition-colors">
      <div className="p-6 flex flex-col h-full">
        <div className="flex justify-between items-start gap-4 mb-2.5">
          <a
            href={graph.href}
            className="inline-flex items-center gap-1.5 text-lg font-semibold text-ink hover:text-accent transition-colors"
          >
            <span>{graph.title}</span>
            <LuArrowUpRight size={16} className="shrink-0" />
          </a>
          {graph.repoUrl && (
            <a
              href={graph.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-subtle hover:text-accent transition-colors shrink-0"
              aria-label={`View ${graph.title} source on GitHub`}
            >
              <FaGithub size={18} />
            </a>
          )}
        </div>

        <p className="text-sm text-ink-muted mb-5 flex-grow leading-relaxed">
          {graph.description || "Interactive Quest knowledge graph."}
        </p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-ink-subtle mt-auto pt-4 border-t border-line">
          <div className="flex items-center gap-1.5">
            <LuBookOpen className="text-accent" size={13} />
            <span className="text-ink-muted">
              {graph.guideCount} {graph.guideCount === 1 ? "guide" : "guides"}
            </span>
          </div>

          {graph.scopes.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="block w-2 h-2 rounded-full bg-accent" />
              <span>
                {graph.scopes.length}{" "}
                {graph.scopes.length === 1 ? "tier" : "tiers"}
              </span>
            </div>
          )}

          {updatedLabel && <div className="ml-auto">Updated {updatedLabel}</div>}
        </div>
      </div>
    </article>
  );
}
