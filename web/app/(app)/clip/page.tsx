"use client";

import { useEffect, useRef, useState } from "react";
import { VideoInputBar } from "@/components/clip/VideoInputBar";
import {
  DEFAULT_FACECAM_CROP,
  LayoutClipSelector,
} from "@/components/clip/LayoutClipSelector";
import { SubtitleStyleSelector } from "@/components/clip/SubtitleStyleSelector";
import { ConfigurationClip } from "@/components/clip/ConfigurationClip";
import { ResultGallery } from "@/components/clip/ResultGallery";
import {
  ProgressTracker,
  type PipelineStage,
  type ProgressTrackerState,
} from "@/components/clip/ProgressTracker";
import {
  LayoutOption,
  ClipMode,
  ClipResult,
  FacecamCrop,
  SubtitlePosition,
  SubtitleStyleOption,
} from "@/types/clip";

type ActiveStage = Exclude<PipelineStage, "failed">;

const STAGE_CAPS: Record<ActiveStage, number> = {
  parsing_metadata: 22,
  ai_analysis: 44,
  downloading_master: 59,
  rendering_part: 96,
  ready: 100,
};

export default function ClipPage() {
  const [url, setUrl] = useState("");
  const [mode, setMode] = useState<ClipMode>("ai");
  const [layout, setLayout] = useState<LayoutOption>("splitPotrait");
  const [facecamCrop, setFacecamCrop] =
    useState<FacecamCrop>(DEFAULT_FACECAM_CROP);
  const [subtitleStyle, setSubtitleStyle] =
    useState<SubtitleStyleOption>("bold-yellow");
  const [subtitlePosition, setSubtitlePosition] = useState<SubtitlePosition>({
    x: 50,
    y: 50,
  });
  const [fontScale, setFontScale] = useState<number>(100);
  const [maxClips, setMaxClips] = useState(3);
  const [durationSec, setDurationSec] = useState(60);
  const [intervalMinutes, setIntervalMinutes] = useState(2);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [results, setResults] = useState<ClipResult[]>([]);
  const [progressState, setProgressState] =
    useState<ProgressTrackerState | null>(null);

  const targetProgressRef = useRef<number>(1);
  const lastStepTimeRef = useRef<number>(0);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [etaSeconds, setEtaSeconds] = useState<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(0);
  const progressRef = useRef<number>(0);
  const stageRef = useRef<PipelineStage>("parsing_metadata");
  const lastSampleRef = useRef<{ pct: number; elapsed: number } | null>(null);
  const totalBudgetRef = useRef<number | null>(null);
  const hasAnchoredRef = useRef<boolean>(false);

  const [startTime, setStartTime] = useState("00:10:00");
  const [endTime, setEndTime] = useState("00:11:00");
  useEffect(() => {
    if (!progressState) return;
    progressRef.current = progressState.progress ?? 0;
    stageRef.current = progressState.stage;
  }, [progressState]);

  useEffect(() => {
    if (!isLoading || startTimeRef.current === null) return;

    const intervalId = window.setInterval(() => {
      if (startTimeRef.current === null) return;
      const elapsedSec = (performance.now() - startTimeRef.current) / 1000;
      elapsedRef.current = elapsedSec;
      setElapsedSeconds(elapsedSec);

      const stage = stageRef.current;
      if (stage === "ready" || stage === "failed") return;

      if (stage === "parsing_metadata" || totalBudgetRef.current === null) {
        setEtaSeconds(null);
        return;
      }

      if (elapsedSec >= totalBudgetRef.current - 2) {
        totalBudgetRef.current = elapsedSec + 15;
      }

      const remaining = Math.max(1, totalBudgetRef.current - elapsedSec);
      setEtaSeconds(remaining);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isLoading]);

  useEffect(() => {
    if (!isLoading) return;

    let rafId = 0;
    lastStepTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (now - lastStepTimeRef.current >= 100) {
        lastStepTimeRef.current = now;

        setProgressState((prev) => {
          if (!prev || prev.stage === "failed" || prev.stage === "ready") {
            return prev;
          }

          const current =
            typeof prev.progress === "number" ? Math.floor(prev.progress) : 1;
          const cap = STAGE_CAPS[prev.stage];
          const target = Math.min(cap, Math.floor(targetProgressRef.current));

          if (current >= target) return prev;

          return { ...prev, progress: current + 1 };
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isLoading]);

  const freezeElapsed = () => {
    const finalElapsed =
      startTimeRef.current !== null
        ? (performance.now() - startTimeRef.current) / 1000
        : elapsedRef.current;
    elapsedRef.current = finalElapsed;
    totalBudgetRef.current = finalElapsed;
    setElapsedSeconds(finalElapsed);
    setEtaSeconds(0);
  };

  const applyBackendEtaToTotalBudget = (
    stage: PipelineStage,
    backendEtaSec: number,
    elapsedForCalc: number,
  ) => {
    const safeEta = Math.max(1, backendEtaSec);
    const observedTotal = elapsedForCalc + safeEta;

    if (!hasAnchoredRef.current) {
      totalBudgetRef.current = observedTotal;
      hasAnchoredRef.current = true;
    } else if (totalBudgetRef.current !== null) {
      if (observedTotal <= totalBudgetRef.current) {
        totalBudgetRef.current =
          totalBudgetRef.current * 0.45 + observedTotal * 0.55;
      } else if (elapsedForCalc >= totalBudgetRef.current - 3) {
        totalBudgetRef.current = Math.max(
          observedTotal,
          elapsedForCalc + safeEta,
        );
      } else if (stage === "downloading_master") {
        const capped = Math.min(observedTotal, totalBudgetRef.current * 1.35);
        totalBudgetRef.current = totalBudgetRef.current * 0.65 + capped * 0.35;
      } else {
        const capped = Math.min(observedTotal, totalBudgetRef.current * 1.18);
        totalBudgetRef.current = totalBudgetRef.current * 0.75 + capped * 0.25;
      }
    }

    const remaining = Math.max(
      1,
      (totalBudgetRef.current ?? observedTotal) - elapsedForCalc,
    );
    setEtaSeconds(remaining);
  };

  const handleGenerate = async () => {
    if (!url) return;

    setIsLoading(true);
    setErrorMsg("");
    setResults([]);

    const nowPerf = performance.now();
    startTimeRef.current = nowPerf;
    elapsedRef.current = 0;
    progressRef.current = 1;
    stageRef.current = "parsing_metadata";
    lastSampleRef.current = null;
    totalBudgetRef.current = null;
    hasAnchoredRef.current = false;
    setElapsedSeconds(0);
    setEtaSeconds(null);

    targetProgressRef.current = 1;
    setProgressState({
      stage: "parsing_metadata",
      progress: 1,
      totalParts: Math.max(1, maxClips || 1),
      message: "Menyiapkan pipeline pemrosesan...",
    });

    let lastStage: Exclude<PipelineStage, "ready" | "failed"> =
      "parsing_metadata";

    try {
      const res = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          layout,
          mode,
          startTime,
          endTime,
          subtitleStyle,
          posX: subtitlePosition.x,
          posY: subtitlePosition.y,
          fontScale,
          ...(layout === "splitPotrait" && {
            camX: facecamCrop.x,
            camY: facecamCrop.y,
            camW: facecamCrop.w,
            camH: facecamCrop.h,
          }),
          intervalMinutes: mode === "interval" ? intervalMinutes : undefined,
          maxClips: mode === "ai" ? maxClips : maxClips || 0,
          maxDuration: durationSec,
          minDuration: Math.max(15, durationSec - 30),
          autoSubtitle: subtitleStyle !== "none",
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/x-ndjson") || !res.body) {
        const data = await res.json();
        if (!res.ok || data.success === false) {
          throw new Error(
            data.details || data.error || "Gagal memproses video",
          );
        }
        const clips: ClipResult[] = Array.isArray(data.clips) ? data.clips : [];
        setResults(
          clips.map((clip) => ({
            ...clip,
            subtitleStyle,
            posX: subtitlePosition.x,
            posY: subtitlePosition.y,
            fontScale,
          })),
        );
        freezeElapsed();
        targetProgressRef.current = 100;
        setProgressState({
          stage: "ready",
          progress: 100,
          message: `Selesai! ${clips.length} klip siap diunduh.`,
        });
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let receivedTerminal = false;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          const event = JSON.parse(trimmed);

          if (event.type === "progress") {
            const stage = event.stage as PipelineStage;
            if (stage !== "ready" && stage !== "failed") {
              lastStage = stage;
            }

            const incoming =
              typeof event.progress === "number" ? event.progress : 0;
            targetProgressRef.current = Math.max(
              targetProgressRef.current,
              incoming,
            );

            const serverElapsed =
              typeof event.elapsedSec === "number" &&
              Number.isFinite(event.elapsedSec)
                ? event.elapsedSec
                : null;
            if (serverElapsed !== null) {
              elapsedRef.current = serverElapsed;
              setElapsedSeconds(serverElapsed);
              startTimeRef.current = performance.now() - serverElapsed * 1000;
            }

            const elapsedForCalc =
              serverElapsed ??
              (startTimeRef.current !== null
                ? (performance.now() - startTimeRef.current) / 1000
                : elapsedRef.current);

            if (stage === "ready") {
              totalBudgetRef.current = elapsedForCalc;
              setEtaSeconds(0);
            } else if (stage === "parsing_metadata") {
              setEtaSeconds(null);
            } else if (
              typeof event.etaSec === "number" &&
              Number.isFinite(event.etaSec)
            ) {
              applyBackendEtaToTotalBudget(stage, event.etaSec, elapsedForCalc);
            } else if (stage !== "failed" && incoming > 0) {
              const prevSample = lastSampleRef.current;
              if (prevSample && incoming > prevSample.pct) {
                const dp = incoming - prevSample.pct;
                const dt = Math.max(0.5, elapsedForCalc - prevSample.elapsed);
                const rate = dp / dt;
                const remainingPct = Math.max(0, 100 - incoming);
                const rawEta = remainingPct / rate;

                if (Number.isFinite(rawEta) && rawEta >= 1 && rawEta <= 7200) {
                  applyBackendEtaToTotalBudget(stage, rawEta, elapsedForCalc);
                }
              }
              lastSampleRef.current = {
                pct: incoming,
                elapsed: elapsedForCalc,
              };
            }

            setProgressState((prev) => {
              const current = prev?.progress ?? 1;
              const cap =
                stage === "ready" || stage === "failed"
                  ? 100
                  : STAGE_CAPS[stage];

              return {
                stage,
                progress: stage === "ready" ? 100 : Math.min(cap, current),
                currentPart: event.currentPart,
                totalParts: event.totalParts,
                message: event.message,
              };
            });
          } else if (event.type === "done") {
            receivedTerminal = true;
            const clips: ClipResult[] = Array.isArray(event.clips)
              ? event.clips
              : [];
            setResults(
              clips.map((clip) => ({
                ...clip,
                subtitleStyle,
                posX: subtitlePosition.x,
                posY: subtitlePosition.y,
                fontScale,
              })),
            );
            freezeElapsed();
            targetProgressRef.current = 100;
            setProgressState({
              stage: "ready",
              progress: 100,
              totalParts: clips.length,
              message: `Selesai! ${clips.length} klip siap diunduh.`,
            });
          } else if (event.type === "error") {
            receivedTerminal = true;
            const failedStage =
              (event.failedStage as
                | Exclude<PipelineStage, "ready" | "failed">
                | undefined) ?? lastStage;
            const message = event.error || "Gagal memproses video";
            freezeElapsed();
            setErrorMsg(message);
            setProgressState((prev) => ({
              stage: "failed",
              failedStage,
              progress: prev?.progress ?? 0,
              error: message,
            }));
          }
        }
      }

      if (!receivedTerminal && !res.ok) {
        throw new Error("Koneksi stream terputus sebelum proses selesai");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan tidak terduga";
      freezeElapsed();
      setErrorMsg(message);
      setProgressState((prev) => ({
        stage: "failed",
        failedStage: lastStage,
        progress: prev?.progress ?? 0,
        error: message,
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full mx-auto py-4 space-y-8">
      <VideoInputBar
        url={url}
        setUrl={setUrl}
        mode={mode}
        setMode={setMode}
        isLoading={isLoading}
        onGenerate={handleGenerate}
      />
      {progressState && (
        <ProgressTracker
          state={progressState}
          elapsedSeconds={elapsedSeconds}
          estimatedRemainingSeconds={etaSeconds}
          onRetry={handleGenerate}
          isRetrying={isLoading}
        />
      )}
      <ConfigurationClip
        mode={mode}
        maxClips={maxClips}
        setMaxClips={setMaxClips}
        durationSec={durationSec}
        setDurationSec={setDurationSec}
        startTime={startTime}
        setStartTime={setStartTime}
        endTime={endTime}
        setEndTime={setEndTime}
      />
      <LayoutClipSelector
        layout={layout}
        setLayout={setLayout}
        url={url}
        facecamCrop={facecamCrop}
        setFacecamCrop={setFacecamCrop}
      />
      <SubtitleStyleSelector
        subtitleStyle={subtitleStyle}
        setSubtitleStyle={setSubtitleStyle}
        layout={layout}
        position={subtitlePosition}
        setPosition={setSubtitlePosition}
        fontScale={fontScale}
        setFontScale={setFontScale}
      />

      {errorMsg && !progressState && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">
          {errorMsg}
        </div>
      )}

      <ResultGallery
        results={results}
        onUpdateClip={(index, updatedClip) =>
          setResults((prev) =>
            prev.map((item, idx) => (idx === index ? updatedClip : item)),
          )
        }
      />
    </div>
  );
}
