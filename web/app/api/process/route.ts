import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";

const ALLOWED_SUBTITLE_STYLES = [
  "bold-yellow",
  "clean-white",
  "boxed-dark",
  "none",
] as const;

type PipelineStage =
  | "parsing_metadata"
  | "ai_analysis"
  | "downloading_master"
  | "rendering_part";

function extractFinalJson(raw: string): Record<string, unknown> | null {
  const jsonMatches = raw.match(/\{[\s\S]*\}/g);
  if (jsonMatches && jsonMatches.length > 0) {
    for (let i = jsonMatches.length - 1; i >= 0; i--) {
      try {
        return JSON.parse(jsonMatches[i]);
      } catch {}
    }
  }

  const lines = raw.trim().split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (line.startsWith("{") && line.endsWith("}")) {
      try {
        return JSON.parse(line);
      } catch {}
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      url,
      layout,
      subtitleStyle = "bold-yellow",
      posX,
      posY,
      fontScale = 100,
      camX,
      camY,
      camW,
      camH,
      mode = "ai",
      startTime = "",
      endTime = "",
      maxClips,
      minDuration,
      maxDuration,
    } = body;

    if (!url) {
      return NextResponse.json({ error: "URL wajib diisi" }, { status: 400 });
    }

    const safeMode = mode === "interval" ? "interval" : "ai";
    const trimmedStart = typeof startTime === "string" ? startTime.trim() : "";
    const trimmedEnd = typeof endTime === "string" ? endTime.trim() : "";

    if (safeMode === "interval" && (!trimmedStart || !trimmedEnd)) {
      return NextResponse.json(
        { error: "Start Time dan End Time wajib diisi untuk mode Cut by Time" },
        { status: 400 },
      );
    }

    const safeSubtitleStyle = ALLOWED_SUBTITLE_STYLES.includes(subtitleStyle)
      ? subtitleStyle
      : "bold-yellow";
    const rootDir = path.resolve(process.cwd(), "..");
    const pythonExecutable = path.join(
      rootDir,
      "engine",
      ".venv",
      "Scripts",
      "python.exe",
    );
    const scriptPath = path.join(rootDir, "engine", "run_pipeline.py");
    const outputDir = path.join(process.cwd(), "public", "generated_clips");

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const clampedFontPercent = Math.max(
      50,
      Math.min(200, Number(fontScale) || 100),
    );
    const fontScaleRatio = Number((clampedFontPercent / 100).toFixed(2));

    const args = [
      scriptPath,
      "--url",
      url,
      "--layout",
      layout,
      "--subtitle_style",
      safeSubtitleStyle,
      "--font_scale",
      String(fontScaleRatio),
      "--mode",
      safeMode,
      "--outdir",
      outputDir,
    ];

    if (safeMode === "interval") {
      args.push("--start_time", trimmedStart, "--end_time", trimmedEnd);
    } else {
      const clipsLimit = String(maxClips || 3);
      args.push(
        "--clips",
        clipsLimit,
        "--min_dur",
        String(minDuration || 30),
        "--max_dur",
        String(maxDuration || 60),
      );
    }

    if (typeof posX === "number" && typeof posY === "number") {
      const pixelX = Math.round(
        (Math.max(0, Math.min(100, posX)) / 100) * 1080,
      );
      const pixelY = Math.round(
        (Math.max(0, Math.min(100, posY)) / 100) * 1920,
      );
      args.push("--pos_x", String(pixelX), "--pos_y", String(pixelY));
    }

    if (
      layout === "splitPotrait" &&
      typeof camX === "number" &&
      typeof camY === "number" &&
      typeof camW === "number" &&
      typeof camH === "number"
    ) {
      const safeW = Math.max(0.08, Math.min(1, camW));
      const safeH = Math.max(0.08, Math.min(1, camH));
      const safeX = Math.max(0, Math.min(1 - safeW, camX));
      const safeY = Math.max(0, Math.min(1 - safeH, camY));

      args.push(
        "--cam_x",
        String(Number(safeX.toFixed(4))),
        "--cam_y",
        String(Number(safeY.toFixed(4))),
        "--cam_w",
        String(Number(safeW.toFixed(4))),
        "--cam_h",
        String(Number(safeH.toFixed(4))),
      );
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        let closed = false;
        let lastStage: PipelineStage = "parsing_metadata";

        const sendEvent = (payload: Record<string, unknown>) => {
          if (closed) return;
          controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
        };

        const closeStream = () => {
          if (closed) return;
          closed = true;
          controller.close();
        };

        const child = spawn(pythonExecutable, args, {
          cwd: path.join(rootDir, "engine"),
          env: {
            ...process.env,
            PYTHONIOENCODING: "utf-8",
            PYTHONUNBUFFERED: "1",
          },
        });

        let stdoutBuffer = "";
        let nonProgressStdout = "";
        let stderrData = "";

        child.stdout.on("data", (data) => {
          const text = data.toString();
          console.log("[PYTHON STDOUT]:", text);

          stdoutBuffer += text;
          const lines = stdoutBuffer.split(/\r?\n/);
          stdoutBuffer = lines.pop() ?? "";

          for (const line of lines) {
            const markerIdx = line.indexOf("PROGRESS_JSON:");
            if (markerIdx !== -1) {
              const jsonPart = line
                .slice(markerIdx + "PROGRESS_JSON:".length)
                .trim();
              try {
                const progressPayload = JSON.parse(jsonPart);
                if (
                  typeof progressPayload.stage === "string" &&
                  progressPayload.stage !== "ready" &&
                  progressPayload.stage !== "failed"
                ) {
                  lastStage = progressPayload.stage as PipelineStage;
                }
                sendEvent({
                  type: "progress",
                  ...progressPayload,
                });
              } catch {
                nonProgressStdout += `${line}\n`;
              }
            } else {
              nonProgressStdout += `${line}\n`;
            }
          }
        });

        child.stderr.on("data", (data) => {
          const text = data.toString();
          console.error("[PYTHON STDERR]:", text);
          stderrData += text;
        });

        child.on("error", (err) => {
          console.error("[SPAWN ERROR]:", err);
          sendEvent({
            type: "error",
            stage: "failed",
            failedStage: lastStage,
            error: "Gagal memulai subproses Python",
            details: err.message,
          });
          closeStream();
        });

        child.on("close", (code) => {
          if (stdoutBuffer.trim()) {
            nonProgressStdout += `${stdoutBuffer}\n`;
          }

          console.log(`[PROCESS CLOSED]: Exit code ${code}`);

          if (code !== 0) {
            const parsedErr = extractFinalJson(nonProgressStdout);
            const errDetails =
              (typeof parsedErr?.error === "string" && parsedErr.error) ||
              (stderrData || nonProgressStdout || "").trim();

            sendEvent({
              type: "error",
              stage: "failed",
              failedStage: lastStage,
              error: errDetails || "Gagal memproses pipeline Python",
            });
            closeStream();
            return;
          }

          const parsed = extractFinalJson(nonProgressStdout);
          if (!parsed) {
            sendEvent({
              type: "error",
              stage: "failed",
              failedStage: lastStage,
              error: "Gagal mem-parsing output JSON dari Python",
            });
            closeStream();
            return;
          }

          if (parsed.success === false) {
            sendEvent({
              type: "error",
              stage: "failed",
              failedStage: lastStage,
              error:
                (typeof parsed.error === "string" && parsed.error) ||
                "Gagal memproses video",
            });
            closeStream();
            return;
          }

          sendEvent({
            type: "done",
            stage: "ready",
            progress: 100,
            clips: Array.isArray(parsed.clips) ? parsed.clips : [],
          });
          closeStream();
        });
      },
    });

    return new NextResponse(stream, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error: unknown) {
    const errMessage =
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan server internal";
    return NextResponse.json({ error: errMessage }, { status: 500 });
  }
}
