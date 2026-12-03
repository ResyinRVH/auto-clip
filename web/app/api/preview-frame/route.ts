import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";

function extractVideoId(rawUrl: string): string | null {
  const match = rawUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match && match[1] ? match[1] : null;
}

function runCommand(
  cmd: string,
  args: string[],
  cwd?: string,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd,
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(stdout.trim());
      else reject(new Error(stderr.trim() || stdout.trim() || `Exit ${code}`));
    });
  });
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL wajib diisi" }, { status: 400 });
    }
    const videoId = extractVideoId(url);
    if (!videoId) {
      return NextResponse.json(
        { error: "URL YouTube tidak valid" },
        { status: 400 },
      );
    }
    const outputDir = path.join(process.cwd(), "public", "generated_clips");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    const fileName = `preview_${videoId}.jpg`;
    const outputPath = path.join(outputDir, fileName);
    if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
      return NextResponse.json({
        success: true,
        frameUrl: `/generated_clips/${fileName}?t=${Date.now()}`,
      });
    }
    const rootDir = path.resolve(process.cwd(), "..");
    const ytdlpExe = path.join(
      rootDir,
      "engine",
      ".venv",
      "Scripts",
      "yt-dlp.exe",
    );
    const cleanUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const rawStreams = await runCommand(ytdlpExe, [
      "--no-warnings",
      "--extractor-args",
      "youtube:player_client=android,web",
      "-f",
      "bestvideo[height<=720][ext=mp4]/best[height<=720]/best",
      "-g",
      cleanUrl,
    ]);

    const streamUrl = rawStreams.split(/\r?\n/)[0]?.trim();
    if (!streamUrl) {
      throw new Error("Gagal mendapatkan stream video dari YouTube");
    }
    try {
      await runCommand("ffmpeg", [
        "-y",
        "-ss",
        "15",
        "-i",
        streamUrl,
        "-vframes",
        "1",
        "-q:v",
        "2",
        outputPath,
      ]);
    } catch {
      await runCommand("ffmpeg", [
        "-y",
        "-i",
        streamUrl,
        "-vframes",
        "1",
        "-q:v",
        "2",
        outputPath,
      ]);
    }

    if (!fs.existsSync(outputPath) || fs.statSync(outputPath).size === 0) {
      throw new Error("Gagal mengekstrak frame preview video");
    }

    return NextResponse.json({
      success: true,
      frameUrl: `/generated_clips/${fileName}?t=${Date.now()}`,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat preview video";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
