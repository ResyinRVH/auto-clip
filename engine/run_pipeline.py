import argparse
import inspect
import json
import os
import sys
import threading
import time
from dotenv import load_dotenv

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from core.youtube import get_video_id, get_raw_transcript_data
from core.segmenter import extract_highlights
from core.renderer import (
    download_full_video,
    download_video_segment,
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
    sub_step: str | None = None,
) -> None:
    now = time.monotonic()
    if stage not in STAGE_STARTED_AT:
        STAGE_STARTED_AT[stage] = now

    payload: dict[str, object] = {
        "stage": stage,
        "progress": max(0, min(100, int(progress))),
        "message": message,
        "elapsedSec": round(max(0.0, now - PIPELINE_START), 2),
        "stageElapsedSec": round(max(0.0, now - STAGE_STARTED_AT[stage]), 2),
    }
    if sub_step:
        payload["subStep"] = sub_step
    if eta_sec is not None and 0 <= eta_sec <= 86400:
        payload["etaSec"] = round(eta_sec, 1)
    if current_part is not None:
        payload["currentPart"] = current_part
    if total_parts is not None:
        payload["totalParts"] = total_parts
    if failed_stage is not None:
        payload["failedStage"] = failed_stage
    print(f"PROGRESS_JSON:{json.dumps(payload)}", flush=True)


def _parse_ts_to_seconds(ts: str) -> float:
    text = (ts or "").strip()
    if not text:
        raise ValueError("Timestamp kosong.")
    parts = text.split(":")
    try:
        nums = [float(p) for p in parts]
    except ValueError as exc:
        raise ValueError(f"Format timestamp tidak valid: {ts}") from exc
    if any(n < 0 for n in nums):
        raise ValueError(f"Timestamp tidak boleh negatif: {ts}")
    if len(nums) == 1:
        return nums[0]
    if len(nums) == 2:
        return nums[0] * 60.0 + nums[1]
    if len(nums) == 3:
        return nums[0] * 3600.0 + nums[1] * 60.0 + nums[2]
    raise ValueError(f"Format timestamp tidak didukung: {ts}")


def _format_seconds_to_hms(sec: float) -> str:
    safe = max(0.0, float(sec))
    hrs = int(safe // 3600)
    mins = int((safe % 3600) // 60)
    rem = safe % 60.0
    if abs(rem - round(rem)) < 1e-3:
        return f"{hrs:02d}:{mins:02d}:{int(round(rem)):02d}"
    return f"{hrs:02d}:{mins:02d}:{rem:06.3f}"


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


def _cleanup_temp_files(paths: set[str]) -> None:
    for path in paths:
        if path and os.path.exists(path):
            try:
                os.remove(path)
            except Exception:
                pass


def _run_with_heartbeat(
    fn,
    stage: str,
    base_pct: int,
    max_pct: int,
    base_msg: str,
    sub_step: str,
    interval_sec: float = 4.0,
):
    done = threading.Event()
    result_box: list[object] = []
    error_box: list[BaseException] = []
    t0 = time.monotonic()

    def _worker() -> None:
        try:
            result_box.append(fn())
        except BaseException as exc:
            error_box.append(exc)
        finally:
            done.set()

    def _beat() -> None:
        ticks = 0
        while not done.wait(interval_sec):
            ticks += 1
            soft_pct = min(max_pct, base_pct + ticks)
            sec = int(time.monotonic() - t0)
            emit_progress(
                stage=stage,
                progress=soft_pct,
                message=f"{base_msg} ({sec}s berjalan...)",
                sub_step=sub_step,
            )

    worker_thread = threading.Thread(target=_worker, daemon=True)
    heartbeat_thread = threading.Thread(target=_beat, daemon=True)
    worker_thread.start()
    heartbeat_thread.start()
    worker_thread.join()
    heartbeat_thread.join(timeout=0.5)

    if error_box:
        raise error_box[0]
    return result_box[0]


def _extract_highlights_with_optional_progress(
    api_key: str | None,
    transcript_text: str,
    num_clips: int,
    min_dur: int,
    max_dur: int,
    on_chunk_progress,
):
    try:
        sig = inspect.signature(extract_highlights)
        accepts_callback = "on_progress" in sig.parameters or any(
            p.kind == inspect.Parameter.VAR_KEYWORD for p in sig.parameters.values()
        )
    except (TypeError, ValueError):
        accepts_callback = False

    if accepts_callback:
        return extract_highlights(
            api_key,
            transcript_text,
            num_clips,
            min_dur,
            max_dur,
            on_progress=on_chunk_progress,
        )
    return extract_highlights(api_key, transcript_text, num_clips, min_dur, max_dur)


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
    parser.add_argument("--start_time", default="", help="Start time (mode interval)")
    parser.add_argument("--end_time", default="", help="End time (mode interval)")
    parser.add_argument("--clips", type=int, default=0, help="Number of clips (mode ai)")
    parser.add_argument("--min_dur", type=int, default=30, help="Min dur per part (mode ai)")
    parser.add_argument("--max_dur", type=int, default=60, help="Max dur per part (mode ai)")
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

    temp_files: set[str] = set()
    master_video_path: str | None = None
    master_download_failed = False
    current_stage = "parsing_metadata"

    try:
        if not args.url or not args.outdir:
            raise ValueError("--url dan --outdir wajib diisi.")

        os.makedirs(args.outdir, exist_ok=True)
        current_stage = "parsing_metadata"
        emit_progress(
            "parsing_metadata",
            3,
            "Menyiapkan URL & metadata video...",
            sub_step="init_url",
        )

        video_id = get_video_id(args.url)
        if not video_id:
            raise ValueError(f"URL YouTube tidak valid: {args.url}")

        emit_progress(
            "parsing_metadata",
            10,
            "Membaca metadata & transkrip video...",
            sub_step="fetch_transcript",
        )
        clean_url = f"https://www.youtube.com/watch?v={video_id}"
        raw_transcript, transcript_text = get_raw_transcript_data(video_id)
        emit_progress(
            "parsing_metadata",
            20,
            "Transkrip & metadata siap diproses.",
            sub_step="transcript_ready",
        )

        current_stage = "preparing_transcript"
        if args.mode == "interval":
            emit_progress(
                "preparing_transcript",
                26,
                "Memvalidasi rentang waktu start & end...",
                sub_step="validate_interval",
            )
            if not args.start_time or not args.end_time:
                raise ValueError(
                    "Mode interval (cut by time) wajib mengisi --start_time dan --end_time."
                )

            start_sec = _parse_ts_to_seconds(args.start_time)
            end_sec = _parse_ts_to_seconds(args.end_time)
            if end_sec <= start_sec:
                raise ValueError("--end_time harus lebih besar dari --start_time.")

            start_ts = _format_seconds_to_hms(start_sec)
            end_ts = _format_seconds_to_hms(end_sec)
            clips_to_process = [
                {
                    "title": "cut_by_time",
                    "start_time": start_ts,
                    "end_time": end_ts,
                }
            ]
            emit_progress(
                "preparing_transcript",
                32,
                f"Rentang waktu siap ({start_ts} - {end_ts}).",
                sub_step="interval_ready",
            )

            current_stage = "ai_analysis"
            initial_total_eta = 30.0 + _get_avg_clip_sec(args.layout)
            emit_progress(
                "ai_analysis",
                43,
                "Melewati analisis AI (mode cut by time).",
                total_parts=1,
                eta_sec=initial_total_eta,
                sub_step="skip_ai",
            )
        else:
            emit_progress(
                "preparing_transcript",
                24,
                "Memeriksa ketersediaan transkrip...",
                sub_step="check_transcript",
            )
            if not transcript_text:
                raise ValueError(
                    "Transkrip video tidak tersedia. Tidak dapat menggunakan AI highlight."
                )

            if args.min_dur <= 0 or args.max_dur <= 0 or args.max_dur < args.min_dur:
                raise ValueError(
                    "Interval durasi AI tidak valid (--min_dur dan --max_dur)."
                )

            ai_clips = args.clips if args.clips > 0 else 1
            approx_chunks = max(1, (len(transcript_text) + 11999) // 12000)
            emit_progress(
                "preparing_transcript",
                31,
                f"Transkrip siap ({len(transcript_text)} chars, ~{approx_chunks} blok). Menyiapkan {ai_clips} klip...",
                sub_step="chunk_plan",
            )

            current_stage = "ai_analysis"
            print(
                f"[SEGMENTER] video_id={video_id} chars={len(transcript_text)} clips={ai_clips} dur={args.min_dur}-{args.max_dur}s",
                flush=True,
            )
            emit_progress(
                "ai_analysis",
                34,
                "Mengirim transkrip ke AI highlight...",
                sub_step="request_ai",
            )

            def on_chunk_progress(done_chunks: int, total_chunks: int, detail: str = "") -> None:
                safe_total = max(1, total_chunks)
                frac = min(1.0, max(0.0, done_chunks / safe_total))
                pct = 34 + int(round(frac * 8))
                suffix = f" — {detail}" if detail else ""
                emit_progress(
                    stage="ai_analysis",
                    progress=min(42, pct),
                    message=f"Menganalisis highlight AI (chunk {done_chunks}/{safe_total}){suffix}",
                    current_part=done_chunks,
                    total_parts=safe_total,
                    sub_step="scoring_chunks",
                )

            clips_to_process = _run_with_heartbeat(
                lambda: _extract_highlights_with_optional_progress(
                    GEMINI_API_KEY,
                    transcript_text,
                    ai_clips,
                    args.min_dur,
                    args.max_dur,
                    on_chunk_progress,
                ),
                stage="ai_analysis",
                base_pct=34,
                max_pct=42,
                base_msg="Menganalisis highlight klip dengan AI",
                sub_step="heartbeat",
                interval_sec=4.0,
            )
            if not clips_to_process:
                raise ValueError("AI tidak menghasilkan klip highlight.")

            initial_total_eta = 30.0 + len(clips_to_process) * _get_avg_clip_sec(
                args.layout
            )
            emit_progress(
                "ai_analysis",
                43,
                f"Highlight AI selesai ({len(clips_to_process)} klip).",
                total_parts=len(clips_to_process),
                eta_sec=initial_total_eta,
                sub_step="ai_done",
            )

        total_parts = len(clips_to_process)
        master_video_path = os.path.join(args.outdir, f"temp_master_{video_id}.mp4")
        temp_files.add(master_video_path)

        results = []
        span_per_clip = 35.0 / max(1, total_parts)

        for idx, clip in enumerate(clips_to_process, 1):
            base_pct = 60.0 + (idx - 1) * span_per_clip
            avg_clip_sec = _get_avg_clip_sec(args.layout)
            remaining_clips_before = total_parts - (idx - 1)
            initial_eta = remaining_clips_before * avg_clip_sec

            current_stage = "downloading_master"
            DOWNLOAD_SAMPLES.clear()
            emit_progress(
                "downloading_master",
                45,
                f"[{idx}/{total_parts}] Mengunduh segmen klip...",
                current_part=idx,
                total_parts=total_parts,
                eta_sec=_estimate_download_eta(45, total_parts, args.layout),
                sub_step="segment_download",
            )

            def on_download_progress(
                pct: int,
                msg: str,
                _idx: int = idx,
            ) -> None:
                eta = _estimate_download_eta(pct, total_parts, args.layout)
                emit_progress(
                    "downloading_master",
                    pct,
                    f"[{_idx}/{total_parts}] {msg}",
                    current_part=_idx,
                    total_parts=total_parts,
                    eta_sec=eta,
                    sub_step="segment_download",
                )

            seg_path = os.path.join(args.outdir, f"temp_seg_{video_id}_{idx}.mp4")
            temp_files.add(seg_path)
            source_path = seg_path
            source_offset_sec = 0.0

            if (
                master_download_failed
                and master_video_path
                and os.path.exists(master_video_path)
            ):
                source_path = master_video_path
                source_offset_sec = 0.0
            else:
                try:
                    source_path, source_offset_sec = download_video_segment(
                        clean_url=clean_url,
                        output_path=seg_path,
                        start_time=clip["start_time"],
                        end_time=clip["end_time"],
                        pad_sec=8.0,
                        on_progress=on_download_progress,
                    )
                except Exception as seg_exc:
                    print(
                        f"Segment download gagal untuk klip {idx}, fallback ke full master: {seg_exc}",
                        flush=True,
                    )
                    master_download_failed = True
                    download_full_video(
                        clean_url=clean_url,
                        output_path=master_video_path,
                        on_progress=on_download_progress,
                    )
                    source_path = master_video_path
                    source_offset_sec = 0.0

            current_stage = "rendering_part"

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
                    sub_step="encoding_clip",
                )

            emit_progress(
                "rendering_part",
                int(round(base_pct)),
                f"Menyiapkan subtitle & render klip {idx}/{total_parts}: {clip['title']}",
                current_part=idx,
                total_parts=total_parts,
                eta_sec=initial_eta,
                sub_step="prepare_clip",
            )

            clip_t0 = time.monotonic()
            filename, raw_filename, clip_subtitles = render_clip_from_local(
                master_video_path=source_path,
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
                source_offset_sec=source_offset_sec,
            )
            CLIP_RENDER_DURATIONS.append(time.monotonic() - clip_t0)

            if source_path == seg_path and os.path.exists(seg_path):
                try:
                    os.remove(seg_path)
                    temp_files.discard(seg_path)
                except Exception:
                    pass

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
                sub_step="clip_done",
            )

        emit_progress(
            "rendering_part",
            98,
            "Membersihkan file sementara...",
            current_part=total_parts,
            total_parts=total_parts,
            eta_sec=1.0,
            sub_step="cleanup",
        )
        _cleanup_temp_files(temp_files)

        emit_progress(
            "ready",
            100,
            "Selesai! Semua klip siap diunduh.",
            total_parts=total_parts,
            eta_sec=0.0,
            sub_step="done",
        )
        print(json.dumps({"success": True, "clips": results}), flush=True)

    except Exception as exc:
        _cleanup_temp_files(temp_files)

        emit_progress(
            "failed",
            0,
            str(exc),
            failed_stage=current_stage,
            sub_step="error",
        )
        print(json.dumps({"success": False, "error": str(exc)}), flush=True)
        sys.exit(1)

if __name__ == "__main__":
    main()