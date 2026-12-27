"use client";

import { ChevronDown } from "lucide-react";
import { ClipMode } from "@/types/clip";

interface ConfigurationClipProps {
  mode: ClipMode;
  maxClips: number;
  setMaxClips: (n: number) => void;
  durationSec: number;
  setDurationSec: (d: number) => void;
  startTime: string;
  setStartTime: (t: string) => void;
  endTime: string;
  setEndTime: (t: string) => void;
}

export function ConfigurationClip({
  mode,
  maxClips,
  setMaxClips,
  durationSec,
  setDurationSec,
  startTime,
  setStartTime,
  endTime,
  setEndTime,
}: ConfigurationClipProps) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-neutral-900 tracking-tight">
        Configuration Clip
      </h2>

      <div className="bg-white border border-neutral-300 rounded-3xl p-6 shadow-sm">
        {mode === "ai" ? (
          <div className="flex flex-wrap items-center gap-10 md:gap-14">
            <div className="space-y-2">
              <span className="text-xs text-neutral-600 font-medium">
                Number of Clip
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setMaxClips(num)}
                    className={`w-9 h-9 rounded-lg border text-xs font-semibold transition-all ${
                      maxClips === num
                        ? "border-neutral-900 bg-neutral-900 text-white"
                        : "border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                    }`}
                  >
                    {num}
                  </button>
                ))}

                <div className="relative">
                  <select
                    value={maxClips > 3 || maxClips === 0 ? maxClips : "custom"}
                    onChange={(e) => setMaxClips(Number(e.target.value))}
                    className="w-9 h-9 border border-neutral-300 rounded-lg text-xs font-semibold appearance-none bg-white text-center cursor-pointer focus:outline-none pl-1"
                  >
                    <option value="custom" disabled hidden>
                      v
                    </option>
                    <option value={4}>4</option>
                    <option value={5}>5</option>
                    <option value={0}>All</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-500 absolute top-2.5 right-2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-neutral-600 font-medium">
                Interval per Part
              </span>
              <div className="flex items-center gap-1">
                {[60, 90, 120].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDurationSec(sec)}
                    className={`px-2.5 h-9 rounded-lg border text-xs font-semibold transition-all ${
                      durationSec === sec
                        ? "border-neutral-900 bg-neutral-900 text-white"
                        : "border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                    }`}
                  >
                    {sec}s
                  </button>
                ))}

                <div className="relative">
                  <select
                    value={durationSec}
                    onChange={(e) => setDurationSec(Number(e.target.value))}
                    className="h-9 px-2 border border-neutral-300 rounded-lg text-xs font-semibold appearance-none bg-white cursor-pointer focus:outline-none pr-6"
                  >
                    <option value={30}>30s</option>
                    <option value={45}>45s</option>
                    <option value={60}>60s</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-500 absolute top-2.5 right-1.5 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-6 md:gap-8">
            <label className="space-y-2 min-w-[160px] flex-1 max-w-[240px]">
              <span className="block text-xs text-neutral-600 font-medium">
                Start Time
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="00:10:00"
                className="w-full h-9 px-3 rounded-lg border border-neutral-300 bg-white text-xs font-semibold text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
            </label>

            <label className="space-y-2 min-w-[160px] flex-1 max-w-[240px]">
              <span className="block text-xs text-neutral-600 font-medium">
                End Time
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="00:11:00"
                className="w-full h-9 px-3 rounded-lg border border-neutral-300 bg-white text-xs font-semibold text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
            </label>
          </div>
        )}
      </div>
    </section>
  );
}
