import { AGENT_INSTRUCTIONS } from "@/lib/agent-instructions";
import { CopyActionButton, SpecimenFigure } from "@/components/specimens/ui";

export function CopyAgentInstructions() {
  return (
    <SpecimenFigure stageClassName="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border pb-3">
        <div>
          <div className="font-display text-sm font-semibold text-fd-foreground">
            Canonical Agent Instructions (AGENTS.md)
          </div>
          <div className="text-xs text-fd-muted-foreground">
            Paste directly into Codex, Claude Code, Cursor, or Antigravity system/project instructions.
          </div>
        </div>
        <CopyActionButton value={AGENT_INSTRUCTIONS} label="Copy Agent Instructions" />
      </div>
      <pre className="max-h-72 overflow-auto rounded-md border border-fd-border bg-fd-muted/40 p-3 font-mono text-[11px] leading-relaxed text-fd-foreground">
        <code>{AGENT_INSTRUCTIONS}</code>
      </pre>
    </SpecimenFigure>
  );
}
