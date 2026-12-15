import { Crop, Link2, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="mx-auto px-4 py-8 sm:px-20"
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
        <div className="max-w-2xl">
          <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-tight text-neutral-950 sm:text-5xl">
            From Long Video to Viral
            <span className="block">Clips in Three Steps</span>
          </h2>

          <p className="mt-4 max-w-xl text-xs leading-relaxed text-neutral-600 sm:text-sm">
            Go from raw podcast, stream, or educational video to ready-to-post
            vertical shorts—without timeline scrubbing or manual keyframing.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start lg:mt-10">
          <Card className="flex h-16 w-16 flex-col items-center justify-center gap-0 rounded-2xl border-0 bg-neutral-100 p-0 text-neutral-900 shadow-none">
            <span className="text-sm font-bold leading-none">3</span>
            <span className="mt-1 text-[11px] font-medium text-neutral-600">
              Steps
            </span>
          </Card>

          <Card className="flex h-16 w-16 flex-col items-center justify-center gap-0 rounded-2xl border-0 bg-[#27B4F5] p-0 text-white shadow-xs">
            <span className="text-sm font-bold leading-none">~2</span>
            <span className="mt-1 text-[11px] font-medium text-sky-50">
              Mins
            </span>
          </Card>
        </div>
      </div>

      <div className="mt-12 space-y-6">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <Card className="gap-0 rounded-3xl border-0 bg-[#27B4F5] p-5 text-white shadow-xs sm:p-6 lg:col-span-6">
            <div className="flex items-center gap-4">
              <div className="flex h-24 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white">
                <span className="-rotate-90 whitespace-nowrap text-[11px] font-semibold tracking-wide">
                  Step 01
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/95 text-neutral-950">
                    <Link2 className="h-3.5 w-3.5 -rotate-45" />
                  </span>
                  <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                    1. Paste YouTube Link
                  </h3>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-sky-50 sm:text-sm">
                  Enter the URL for your podcast video, live stream, or
                  educational content.
                </p>
              </div>
            </div>
          </Card>

          <div className="hidden h-24 lg:col-span-6 lg:flex lg:items-center lg:pl-6">
            <div className="h-16 w-44 rounded-tr-2xl border-r-2 border-t-2 border-dashed border-neutral-300" />
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="order-2 hidden h-24 lg:order-1 lg:col-span-5 lg:flex lg:items-center lg:justify-end lg:pr-6">
            <div className="h-16 w-44 rounded-tl-2xl border-l-2 border-t-2 border-dashed border-neutral-300" />
          </div>

          <Card className="order-1 gap-0 rounded-3xl border-neutral-200/80 bg-white p-5 text-neutral-950 shadow-[0_6px_24px_rgba(0,0,0,0.03)] sm:p-6 lg:order-2 lg:col-span-6 lg:col-start-7">
            <div className="flex items-center gap-4">
              <div className="flex h-24 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white">
                <span className="-rotate-90 whitespace-nowrap text-[11px] font-semibold tracking-wide">
                  Step 02
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-900">
                    <Crop className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-lg font-bold tracking-tight text-neutral-950 sm:text-xl">
                    2. Adjust Layout &amp; Facecam
                  </h3>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  Choose a vertical format split portrait or full portrait,
                  customize the facecam box, and select a subtitle style.
                </p>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <Card className="gap-0 rounded-3xl border-0 bg-brand-soft p-5 text-black shadow-none sm:p-6 lg:col-span-6 lg:col-start-2">
            <div className="flex items-center gap-4">
              <div className="flex h-24 w-8 shrink-0 items-center justify-center rounded-full bg-[#27B4F5] text-white">
                <span className="-rotate-90 whitespace-nowrap text-[11px] font-semibold tracking-wide">
                  Step 03
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-neutral-900 shadow-2xs">
                    <Zap className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-lg font-bold tracking-tight text-black sm:text-xl">
                    3. Generate &amp; Download
                  </h3>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  Let the engine process your clips, then download the results
                  ready to upload to TikTok, Reels, or YouTube Shorts.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}