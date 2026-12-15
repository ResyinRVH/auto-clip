import Link from "next/link";
import { HelpCircle, LifeBuoy, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FAQS = [
  {
    q: "What video sources can I use with Creator Studio?",
    a: "You can start from long form videos such as recorded streams, podcasts, or YouTube links supported by your workspace flow, then export vertical short clips.",
  },
  {
    q: "Why did my clip processing take longer than usual?",
    a: "Processing duration depends on source video length, resolution, caption/layout options, and current queue load. Try shorter segments while testing.",
  },
  {
    q: "How do I adjust facecam framing or subtitles?",
    a: "Open the clip configuration or subtitle editor step before exporting so you can verify framing and text placement on vertical screens.",
  },
  {
    q: "Can I start for free before upgrading?",
    a: "Yes. You can begin with the free tier allowance to test clip generation and layout options before choosing a higher volume plan.",
  },
];

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
          Support Center
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
          How can we help you?
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">
          Find answers to common questions about clipping workflows, exports,
          and accounts.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Card className="border-neutral-200/80 shadow-none">
          <CardHeader className="flex-row items-center gap-3 space-y-0">
            <LifeBuoy className="h-5 w-5 text-sky-600" />
            <CardTitle className="text-base">Need Direct Assistance?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs leading-relaxed text-neutral-600 sm:text-sm">
              Include your project link, error details, and browser info when
              reaching out so we can diagnose faster.
            </p>
            <Button variant="outline" size="sm" render={<Link href="/contact" />} nativeButton={false}>
              Contact Support
            </Button>
          </CardContent>
        </Card>

        <Card className="border-neutral-200/80 shadow-none">
          <CardHeader className="flex-row items-center gap-3 space-y-0">
            <Wrench className="h-5 w-5 text-sky-600" />
            <CardTitle className="text-base">Jump Straight to Studio</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs leading-relaxed text-neutral-600 sm:text-sm">
              Want to check your current clip workspace or start a new video
              job right away?
            </p>
            <Button size="sm" render={<Link href="/clip" />} nativeButton={false} className="bg-sky-500 text-white hover:bg-sky-600">
              Go to /clip
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-12 space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-neutral-800" />
          <h2 className="text-xl font-semibold text-neutral-950">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200/80 bg-white">
          {FAQS.map((item) => (
            <div key={item.q} className="p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-neutral-950 sm:text-base">
                {item.q}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}