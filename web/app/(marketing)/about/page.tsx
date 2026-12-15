import Link from "next/link";
import { ArrowRight, Clapperboard, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: "Built for Fast Turnaround",
    description:
      "Turn hours of raw streams, podcasts, and long form videos into vertical short clips without manual timeline scrubbing.",
  },
  {
    icon: Sparkles,
    title: "Creator First Workflows",
    description:
      "Designed around real creator bottlenecks smart facecam framing, clean captions, and consistent output for Shorts, Reels, and TikTok.",
  },
  {
    icon: Clapperboard,
    title: "More Time Creating",
    description:
      "Keep your focus on recording, streaming, and connecting with your audience while repetitive clipping steps are streamlined.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
          About Creator Studio
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
          Focus on streaming. Let AI handle your clips.
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">
          Creator Studio helps streamers, podcasters, and video creators turn
          long recordings into ready to share vertical clips faster so
          consistent short form publishing doesn&apos;t burn out your editing
          hours.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="border-neutral-200/80 shadow-none">
              <CardHeader className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Icon className="h-5 w-5" />
                </div>
                <CardTitle className="text-base font-semibold text-neutral-950">
                  {item.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-neutral-600">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-neutral-50 p-6 sm:p-8">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-neutral-950">
            Ready to test it on your next video?
          </h2>
          <p className="text-sm text-neutral-600">
            Start with the free tier or explore our plans on pricing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            render={<Link href="/clip" />}
            nativeButton={false}
            className="gap-2 rounded-lg bg-sky-500 text-white hover:bg-sky-600"
          >
            <span>Open Clip Studio</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" render={<Link href="/#pricing" />} nativeButton={false}>
            View Pricing
          </Button>
        </div>
      </div>
    </div>
  );
}