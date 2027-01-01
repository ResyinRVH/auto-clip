"use client";

import { RotateCcw } from "lucide-react";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";

export type PipelineStage =
  | "parsing_metadata"
  | "preparing_transcript"
  | "ai_analysis"
  | "downloading_master"
  | "rendering_part"
  | "ready"
  | "failed";

export interface ProgressTrackerState {
  stage: PipelineStage;
  progress?: number;
  currentPart?: number;
  totalParts?: number;
  message?: string;
  error?: string;
  failedStage?: Exclude<PipelineStage, "ready" | "failed">;
}

interface ProgressTrackerProps {
  state: ProgressTrackerState;
  elapsedSeconds?: number;
  estimatedRemainingSeconds?: number | null;
  onRetry?: () => void;
  isRetrying?: boolean;
}

const STAGE_LABELS: Record<PipelineStage, string> = {
  parsing_metadata: "Parsing Metadata",
  preparing_transcript: "Preparing Transcript",
  ai_analysis: "AI Analysis",
  downloading_master: "Downloading Master",
  rendering_part: "Rendering Part",
  ready: "Ready",
  failed: "Failed",
};

function formatDuration(totalSec: number): string {
  const sec = Math.max(0, Math.round(totalSec));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;

  if (hrs > 0) {
    return `${hrs}j ${String(mins).padStart(2, "0")}m ${String(rem).padStart(2, "0")}d`;
  }
  if (mins === 0) return `${rem}d`;
  return `${mins}m ${String(rem).padStart(2, "0")}d`;
}

export function ProgressTracker({
  state,
  elapsedSeconds = 0,
  estimatedRemainingSeconds = null,
  onRetry,
  isRetrying = false,
}: ProgressTrackerProps) {
  const isFailed = state.stage === "failed";
  const isReady = state.stage === "ready";
  const activeStage = isFailed
    ? (state.failedStage ?? "parsing_metadata")
    : state.stage;

  const progressValue = isReady
    ? 100
    : Math.max(0, Math.min(100, Number(state.progress ?? 0)));

  const showPartSuffix =
    (state.stage === "rendering_part" ||
      (isFailed && state.failedStage === "rendering_part")) &&
    typeof state.totalParts === "number" &&
    state.totalParts > 0;

  const partSuffix = showPartSuffix
    ? ` (${state.currentPart ?? 0}/${state.totalParts})`
    : "";

  const labelText = isFailed
    ? "Failed"
    : `${STAGE_LABELS[activeStage]}${partSuffix}`;

  const showTiming = elapsedSeconds > 0 || isReady || isFailed;

  const hasValidEta =
    typeof estimatedRemainingSeconds === "number" &&
    Number.isFinite(estimatedRemainingSeconds) &&
    estimatedRemainingSeconds > 0 &&
    estimatedRemainingSeconds <= 86400;

  const timingText = isReady
    ? `Total ${formatDuration(elapsedSeconds)}`
    : isFailed
      ? `Elapsed ${formatDuration(elapsedSeconds)}`
      : hasValidEta
        ? `Estimated ${formatDuration(estimatedRemainingSeconds)}`
        : "Estimating...";

  return (
    <div className="w-full py-2 space-y-2">
      <Progress value={progressValue} className="w-full gap-2">
        <div className="flex items-center justify-between gap-4">
          <ProgressLabel className="text-sm font-normal text-neutral-900">
            {labelText}
          </ProgressLabel>
          <ProgressValue className="text-sm font-normal tabular-nums text-neutral-500" />
        </div>
      </Progress>

      {!isFailed && state.message && (
        <p className="text-xs text-neutral-500 truncate" title={state.message}>
          {state.message}
        </p>
      )}

      {showTiming && (
        <div className="flex items-center justify-between gap-3 text-xs tabular-nums text-neutral-500">
          <span>{timingText}</span>
          {!isReady && !isFailed && elapsedSeconds > 0 && (
            <span>Elapsed {formatDuration(elapsedSeconds)}</span>
          )}
        </div>
      )}

      {isFailed && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-red-600">
          <span className="break-words">
            {state.error || "Terjadi kesalahan saat memproses video."}
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={isRetrying}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-neutral-900 hover:bg-neutral-50 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Coba Lagi
            </button>
          )}
        </div>
      )}
    </div>
  );
}