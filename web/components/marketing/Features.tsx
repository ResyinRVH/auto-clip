import Link from "next/link";
import {
  ArrowRight,
  Captions,
  Check,
  Crop,
  Eraser,
  Image as ImageIcon,
  Link2,
  Play,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function Features() {
  return (
    <section
      id="features"
      className="mx-auto px-4 py-14 sm:px-20 lg:py-20"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="relative gap-0 overflow-hidden rounded-3xl border-0 bg-sky-500 p-6 text-white shadow-none sm:p-7 lg:col-span-4">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-white/50" />
          <div className="pointer-events-none absolute -right-4 -top-4 h-40 w-40 rounded-full border border-white/50" />
          <div className="pointer-events-none absolute right-4 top-4 h-24 w-24 rounded-full border border-white/50" />

          <div className="relative z-10 flex items-center justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white">
              <Play className="h-4 w-4 fill-current" />
            </span>
            <Badge className="rounded-lg bg-red-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-500">
              YT
            </Badge>
          </div>

          <div className="relative z-10 flex justify-end pr-6">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-black">
              <Link2 className="h-4 w-4 -rotate-45" />
            </span>
          </div>

          <CardContent className="relative z-10 mt-1 p-0">
            <h3 className="text-lg font-bold tracking-tight text-white">
              YouTube Link to Clips
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white sm:text-sm">
              Paste any YouTube URL and automatically extract high retention
              moments no need to download heavy raw footage first.
            </p>
          </CardContent>
        </Card>

        <Card className="flex min-h-[260px] flex-col justify-between gap-0 rounded-3xl border-0 bg-black p-6 text-white shadow-none sm:p-7 lg:col-span-3">
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="icon"
              aria-label="Crop frame"
              className="h-9 w-9 rounded-full bg-white/90 text-neutral-950 hover:bg-white"
            >
              <Crop className="h-4 w-4" />
            </Button>
          </div>

          <CardContent className="mt-12 p-0">
            <h3 className="text-lg font-bold tracking-tight text-white">
              Interactive Facecam Cropper
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-300 sm:text-sm">
              Precisely frame your webcam and gameplay in split portrait layouts
              with drag and resize controls before rendering.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-6xl lg:text-right">
            Features
          </h2>

          <div className="relative flex items-center gap-3">
            <Card className="flex-1 gap-0 rounded-3xl border-0 bg-[#27B4F5] p-6 text-white shadow-none sm:p-7">
              <CardContent className="p-0">
                <h3 className="text-lg font-bold tracking-tight text-white">
                  Ready to Post Vertical Exports
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-sky-50 sm:text-sm">
                  Render clips in crisp vertical formats optimized for YouTube
                  Shorts, TikTok, and Instagram Reels in minutes.
                </p>
              </CardContent>
            </Card>

            <Button
              type="button"
              size="icon"
              aria-label="Preview vertical export"
              className="hidden h-11 w-11 shrink-0 rounded-full bg-sky-500 text-white shadow-xs hover:bg-sky-600 sm:flex"
            >
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </Button>
          </div>
        </div>

        <Card className="flex min-h-[250px] flex-col justify-between gap-0 rounded-3xl bg-brand-soft p-6 sm:p-7 lg:col-span-3">
          <div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white">
              <Captions className="h-4 w-4" />
            </span>
          </div>

          <CardContent className="mt-8 p-0">
            <h3 className="text-xl font-extrabold leading-snug tracking-tight text-black">
              Auto Generated
              <br />
              Subtitles
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-black sm:text-sm">
              Generate synchronized, readable captions with customizable font
              scales and styles to boost viewer retention on mute.
            </p>
          </CardContent>
        </Card>

        <Card className="flex min-h-[250px] flex-col justify-between gap-0 rounded-3xl border-0 bg-sky-500 p-6 text-white shadow-none sm:p-7 lg:col-span-3">
          <div className="flex items-center justify-center gap-2.5 pt-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-white">
              <Eraser className="h-4 w-4" />
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-white">
              <ImageIcon className="h-4 w-4" />
            </span>
          </div>

          <CardContent className="mt-8 p-0">
            <h3 className="text-xl font-extrabold leading-snug tracking-tight text-white">
              One Click Background
              <br />
              Removal
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-white sm:text-sm">
              Cleanly isolate subjects from images in seconds to create crisp
              thumbnails, overlays, and social assets without Photoshop.
            </p>
          </CardContent>
        </Card>

        <Card className="relative flex min-h-[250px] flex-row items-end justify-between gap-0 overflow-hidden rounded-3xl border-0 bg-sky-500 p-6 pb-0 text-white shadow-none sm:p-7 sm:pb-0 lg:col-span-6">
          <div className="flex h-full flex-col justify-between pb-6 pr-2 sm:pb-7">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-8">
              <p className="text-[11px] font-medium text-white">
                Built for High Output Channels
              </p>
              <h3 className="mt-1 text-xl font-extrabold leading-tight tracking-tight text-white sm:text-2xl">
                Our AI Clipping
                <br />
                Engine Leads
                <br />
                the Way
              </h3>
            </div>
          </div>

          <div className="w-[155px] shrink-0 rounded-t-[26px] border-x-[5px] border-t-[5px] border-neutral-900 bg-white p-3 pb-4 text-neutral-900 shadow-sm sm:w-[300px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Hi, Creator</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200/90 text-neutral-700">
                <Check className="h-3 w-3" />
              </span>
            </div>

            <div className="mt-3 rounded-xl bg-white/90 p-2.5 shadow-2xs">
              <p className="text-[9px] text-neutral-500">Active Export</p>
              <p className="mt-0.5 text-xs font-bold leading-snug text-neutral-900">
                Streaming Ep. #42
              </p>
            </div>

            <div className="mt-2.5 rounded-xl bg-[#27B4F5] p-2.5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">8 Viral Clips</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
              <p className="mt-0.5 text-[9px] text-sky-100">
                1080x1920 • 60fps
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}