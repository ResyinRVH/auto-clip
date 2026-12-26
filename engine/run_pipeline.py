import argparse
import json
import os
import sys
import time
from dotenv import load_dotenv

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from core.youtube import get_video_id, get_video_duration, get_raw_transcript_data
from core.segmenter import generate_interval_segments, extract_highlights
from core.renderer import (
    download_full_video,
    render_clip_from_local,
    rerender_clip_subtitles,
)

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

PIPELINE_START = time.monotonic()
STAGE_STARTED_AT: dict[str, float] = {}
CLIP_RENDER_DURATIONS: list[float] = []
DOWNLOAD_SAMPLES: list[tuple[float, int]] = []


def emit_progress(
    stage: str,
    progress: int,
    message: str,
    current_part: int | None = None,
    total_parts: int | None = None,
    failed_stage: str | None = None,
    eta_sec: float | None = None,
) -> None:
    now = time.monotonic()
    if stage not in STAGE_STARTED_AT:
        STAGE_STARTED_AT[stage] = now

    payload: dict[str, object] = {
        "stage": stage,
        "progress": max(0, min(100, int(progress))),
        "message": message,
        "elapsedSec": round(max(0.0, now - PIPELINE_START), 2),
    }
    if eta_sec is not None and eta_sec >= 0:
        payload["etaSec"] = round(eta_sec, 1)
    if current_part is not None:
        payload["currentPart"] = current_part
    if total_parts is not None:
        payload["totalParts"] = total_parts
    if failed_stage is not None:
        payload["failedStage"] = failed_stage
    print(f"PROGRESS_JSON:{json.dumps(payload)}", flush=True)


def _get_avg_clip_sec(layout: str) -> float:
    if CLIP_RENDER_DURATIONS:
        return sum(CLIP_RENDER_DURATIONS) / len(CLIP_RENDER_DURATIONS)
    return 45.0 if layout == "splitPotrait" else 25.0


def _estimate_download_eta(
    pct: int,
    total_parts: int,
    layout: str,
) -> float:
    now = time.monotonic()
    clamped_pct = max(45, min(60, pct))
    DOWNLOAD_SAMPLES.append((now, clamped_pct))
    if len(DOWNLOAD_SAMPLES) > 12:
        DOWNLOAD_SAMPLES.pop(0)

    download_eta: float | None = None
    if len(DOWNLOAD_SAMPLES) >= 2:
        first_t, first_pct = DOWNLOAD_SAMPLES[0]
        last_t, last_pct = DOWNLOAD_SAMPLES[-1]
        dt = last_t - first_t
        dp = last_pct - first_pct
        if dt >= 1.5 and dp > 0:
            rate = dp / dt
            download_eta = (60 - clamped_pct) / rate

    if download_eta is None:
        download_eta = max(15.0, (60 - clamped_pct) * 2.0)

    avg_clip_sec = _get_avg_clip_sec(layout)
    render_eta = max(1, total_parts) * avg_clip_sec
    return download_eta + render_eta


def main():
    parser = argparse.ArgumentParser(description="AutoClip Pipeline Orchestrator")
    parser.add_argument(
        "--rerender", action="store_true", help="Mode fast re render subtitle"
    )
    parser.add_argument("--url", default="")
    parser.add_argument("--layout", default="splitPotrait")
    parser.add_argument(
        "--subtitle_style",
        default="bold-yellow",
        choices=["bold-yellow", "clean-white", "boxed-dark", "none"],
    )
    parser.add_argument("--pos_x", type=int, default=None)
    parser.add_argument("--pos_y", type=int, default=None)
    parser.add_argument("--font_scale", type=float, default=1.0)
    parser.add_argument("--cam_x", type=float, default=None)
    parser.add_argument("--cam_y", type=float, default=None)
    parser.add_argument("--cam_w", type=float, default=None)
    parser.add_argument("--cam_h", type=float, default=None)
    parser.add_argument("--mode", default="ai", choices=["ai", "interval"])
    parser.add_argument("--interval", type=int, default=2)
    parser.add_argument("--clips", type=int, default=0)
    parser.add_argument("--min_dur", type=int, default=30)
    parser.add_argument("--max_dur", type=int, default=60)
    parser.add_argument("--outdir", default="")
    parser.add_argument("--raw_file", default="")
    parser.add_argument("--output_file", default="")
    parser.add_argument("--subtitles_json", default="")

    args = parser.parse_args()
    if args.rerender:
        try:
            if not args.raw_file or not args.output_file:
                raise ValueError(
                    "--raw_file dan --output_file wajib diisi pada mode --rerender."
                )

            if args.subtitles_json:
                if os.path.exists(args.subtitles_json):
                    with open(args.subtitles_json, "r", encoding="utf-8") as f:
                        segments = json.load(f)
                else:
                    segments = json.loads(args.subtitles_json)
            else:
                segments = []

            updated_file = rerender_clip_subtitles(
                raw_video_path=args.raw_file,
                output_video_path=args.output_file,
                segments=segments,
                subtitle_style=args.subtitle_style,
                pos_x=args.pos_x,
                pos_y=args.pos_y,
                font_scale=args.font_scale,
            )
            print(json.dumps({"success": True, "file": updated_file}), flush=True)
            return
        except Exception as exc:
            print(json.dumps({"success": False, "error": str(exc)}), flush=True)
            sys.exit(1)

    master_video_path = None
    current_stage = "parsing_metadata"

    try:
        if not args.url or not args.outdir:
            raise ValueError("--url dan --outdir wajib diisi.")

        os.makedirs(args.outdir, exist_ok=True)
        current_stage = "parsing_metadata"
        emit_progress("parsing_metadata", 3, "Menyiapkan URL & metadata video...")

        video_id = get_video_id(args.url)
        if not video_id:
            raise ValueError(f"URL YouTube tidak valid: {args.url}")

        emit_progress("parsing_metadata", 10, "Membaca metadata & transkrip video...")
        clean_url = f"https://www.youtube.com/watch?v={video_id}"
        raw_transcript, transcript_text = get_raw_transcript_data(video_id)
        emit_progress("parsing_metadata", 20, "Transkrip & metadata siap diproses.")

        current_stage = "ai_analysis"
        if args.mode == "interval":
            emit_progress("ai_analysis", 26, "Menghitung durasi video...")
            interval_sec = args.interval * 60
            total_duration = get_video_duration(clean_url)

            emit_progress("ai_analysis", 35, "Menyusun segmen interval...")
            limit_clips = args.clips if args.clips > 0 else None

            clips_to_process = generate_interval_segments(
                total_duration,
                interval_seconds=interval_sec,
                max_clips=limit_clips,
            )
            if not clips_to_process:
                raise ValueError(
                    "Durasi video tidak mencukupi untuk interval yang dipilih."
                )
            initial_total_eta = 30.0 + len(clips_to_process) * _get_avg_clip_sec(
                args.layout
            )
            emit_progress(
                "ai_analysis",
                43,
                f"Segmen interval siap ({len(clips_to_process)} klip).",
                total_parts=len(clips_to_process),
                eta_sec=initial_total_eta,
            )
        else:
            emit_progress("ai_analysis", 28, "Menyiapkan analisis highlight AI...")
            if not transcript_text:
                raise ValueError(
                    "Transkrip video tidak tersedia. Tidak dapat menggunakan AI highlight."
                )

            emit_progress("ai_analysis", 36, "Menganalisis highlight klip dengan AI...")
            ai_clips = args.clips if args.clips > 0 else 1
            clips_to_process = extract_highlights(
                GEMINI_API_KEY, transcript_text, ai_clips, args.min_dur, args.max_dur
            )
            initial_total_eta = 30.0 + len(clips_to_process) * _get_avg_clip_sec(
                args.layout
            )
            emit_progress(
                "ai_analysis",
                43,
                f"Highlight AI selesai ({len(clips_to_process)} klip).",
                total_parts=len(clips_to_process),
                eta_sec=initial_total_eta,
            )

        total_parts = len(clips_to_process)
        current_stage = "downloading_master"
        emit_progress(
            "downloading_master",
            45,
            "Mengunduh video master utuh sekali jalan...",
            total_parts=total_parts,
            eta_sec=_estimate_download_eta(45, total_parts, args.layout),
        )

        def on_download_progress(pct: int, msg: str) -> None:
            eta = _estimate_download_eta(pct, total_parts, args.layout)
            emit_progress(
                "downloading_master",
                pct,
                msg,
                total_parts=total_parts,
                eta_sec=eta,
            )

        master_video_path = os.path.join(args.outdir, f"temp_master_{video_id}.mp4")
        download_full_video(
            clean_url,
            master_video_path,
            on_progress=on_download_progress,
        )

        results = []
        current_stage = "rendering_part"
        span_per_clip = 35.0 / max(1, total_parts)

        for idx, clip in enumerate(clips_to_process, 1):
            base_pct = 60.0 + (idx - 1) * span_per_clip
            avg_clip_sec = _get_avg_clip_sec(args.layout)
            remaining_clips_before = total_parts - (idx - 1)
            initial_eta = remaining_clips_before * avg_clip_sec

            def on_clip_progress(
                local_pct: int,
                msg: str,
                _idx: int = idx,
                _base: float = base_pct,
            ) -> None:
                overall = int(round(_base + (local_pct / 100.0) * span_per_clip))
                current_avg = _get_avg_clip_sec(args.layout)
                rem_after_current = max(0, total_parts - _idx)
                current_rem = ((100.0 - local_pct) / 100.0) * current_avg
                eta = rem_after_current * current_avg + current_rem
                emit_progress(
                    "rendering_part",
                    min(95, overall),
                    f"[{_idx}/{total_parts}] {msg}",
                    current_part=_idx,
                    total_parts=total_parts,
                    eta_sec=eta,
                )

            emit_progress(
                "rendering_part",
                int(round(base_pct)),
                f"Menyiapkan subtitle & render klip {idx}/{total_parts}: {clip['title']}",
                current_part=idx,
                total_parts=total_parts,
                eta_sec=initial_eta,
            )

            clip_t0 = time.monotonic()
            filename, raw_filename, clip_subtitles = render_clip_from_local(
                master_video_path=master_video_path,
                start_time=clip["start_time"],
                end_time=clip["end_time"],
                title=clip["title"],
                index=idx,
                layout=args.layout,
                output_dir=args.outdir,
                raw_transcript=raw_transcript,
                subtitle_style=args.subtitle_style,
                pos_x=args.pos_x,
                pos_y=args.pos_y,
                font_scale=args.font_scale,
                cam_x=args.cam_x,
                cam_y=args.cam_y,
                cam_w=args.cam_w,
                cam_h=args.cam_h,
                on_progress=on_clip_progress,
            )
            CLIP_RENDER_DURATIONS.append(time.monotonic() - clip_t0)

            results.append(
                {
                    "title": clip["title"],
                    "start": clip["start_time"],
                    "end": clip["end_time"],
                    "file": filename,
                    "rawFile": raw_filename,
                    "subtitles": clip_subtitles,
                }
            )

            updated_avg = _get_avg_clip_sec(args.layout)
            rem_clips = total_parts - idx
            after_clip_pct = min(96, int(round(60.0 + idx * span_per_clip)))
            emit_progress(
                "rendering_part",
                after_clip_pct,
                f"Klip {idx}/{total_parts} selesai dirender.",
                current_part=idx,
                total_parts=total_parts,
                eta_sec=rem_clips * updated_avg,
            )

        emit_progress(
            "rendering_part",
            98,
            "Membersihkan file master sementara...",
            current_part=total_parts,
            total_parts=total_parts,
            eta_sec=1.0,
        )
        if master_video_path and os.path.exists(master_video_path):
            os.remove(master_video_path)

        emit_progress(
            "ready",
            100,
            "Selesai! Semua klip siap diunduh.",
            total_parts=total_parts,
            eta_sec=0.0,
        )
        print(json.dumps({"success": True, "clips": results}), flush=True)

    except Exception as exc:
        if master_video_path and os.path.exists(master_video_path):
            try:
                os.remove(master_video_path)
            except Exception:
                pass

        emit_progress(
            "failed",
            0,
            str(exc),
            failed_stage=current_stage,
        )
        print(json.dumps({"success": False, "error": str(exc)}), flush=True)
        sys.exit(1)


if __name__ == "__main__":
    main()
