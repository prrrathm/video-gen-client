import * as React from "react";
import { cn } from "~/lib/utils";

export interface SceneBlockProps {
  sceneNumber: number;
  subject: string;
  duration: number;
  isSelected: boolean;
  onClick: () => void;
  dragHandleProps?: Record<string, unknown>;
}

export function SceneBlock({
  sceneNumber,
  subject,
  duration,
  isSelected,
  onClick,
  dragHandleProps,
}: SceneBlockProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex-shrink-0 w-48 h-28 rounded-lg border-2 p-3 transition-all duration-200 cursor-pointer text-left",
        "hover:border-primary/50",
        isSelected
          ? "border-primary bg-primary/10 shadow-lg"
          : "border-border bg-card hover:bg-accent"
      )}
      {...dragHandleProps}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-muted-foreground">
          Scene {sceneNumber}
        </span>
        <span className="text-xs text-muted-foreground">{duration}s</span>
      </div>
      <p className="text-sm line-clamp-2 text-foreground">
        {subject || "Empty scene"}
      </p>
      {isSelected && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary rounded-full" />
      )}
    </button>
  );
}