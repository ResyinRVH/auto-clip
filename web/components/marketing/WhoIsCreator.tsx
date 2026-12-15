import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { creatorAudiences } from "@/lib/marketing-data";

export function WhoIsCreator() {
  return (
    <section id="who-is-for" className="relative overflow-x-clip py-14">
      <div className="relative z-20 mx-auto max-w-6xl px-4 text-center sm:px-6">
        <h2 className="relative mt-2 inline-block text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-5xl">
          Who Is{" "}
          <span className="relative inline-block">
            Creator Studio
            <svg
              viewBox="0 0 220 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full"
              aria-hidden="true"
            >
              <path
                d="M3 10.5C68 3.5 152 3.5 217 10.5"
                stroke="oklch(68.5% 0.169 237.323)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </span>{" "}
          For?
        </h2>
      </div>

      <div className="relative mt-10 py-10 sm:py-14">
        <div className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-screen -translate-x-1/2">
          <svg
            viewBox="0 0 1440 280"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <circle
              cx="720"
              cy="140"
              r="120"
              stroke="oklch(68.5% 0.169 237.323)"
              strokeOpacity="0.16"
              strokeWidth="1.5"
            />
            <circle
              cx="720"
              cy="140"
              r="82"
              stroke="oklch(68.5% 0.169 237.323)"
              strokeOpacity="0.16"
              strokeWidth="1.5"
            />
            <path
              d="M0 165 C 180 65, 340 235, 540 155 C 740 75, 920 220, 1140 135 C 1270 84, 1365 135, 1440 105"
              stroke="oklch(68.5% 0.169 237.323)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M0 183 C 185 85, 345 252, 545 173 C 745 94, 925 237, 1145 153 C 1275 102, 1370 152, 1440 123"
              stroke="oklch(68.5% 0.169 237.323)"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <span className="pointer-events-none left-[18%] -top-2 z-0 hidden h-3 w-3 rounded-full bg-sky-400 sm:absolute sm:block" />
          <span className="pointer-events-none right-[28%] -top-3 z-0 hidden h-3.5 w-3.5 rounded-full bg-sky-400/90 sm:absolute sm:block" />
          <span className="pointer-events-none -bottom-2 left-[42%] z-0 hidden h-4 w-4 rounded-full bg-emerald-400/90 sm:absolute sm:block" />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {creatorAudiences.map((item) => (
              <Card
                key={item.title}
                className={`group gap-0 rounded-2xl bg-white/95 p-6 text-center shadow-[0_14px_34px_rgba(15,23,42,0.07)] backdrop-blur-2xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(15,23,42,0.11)] ${item.cardTilt}`}
              >
                <div
                  className={`mx-auto h-16 w-16 overflow-hidden rounded-full ${item.avatarBg} p-0.5 ring-2 ring-white`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>

                <CardHeader className="mt-4 gap-1 p-0">
                  <CardTitle className="text-base font-bold tracking-tight text-neutral-950">
                    {item.title}
                  </CardTitle>
                  <CardDescription className="text-xs font-medium text-neutral-500">
                    {item.role}
                  </CardDescription>
                </CardHeader>

                <CardContent className="mt-4 flex justify-center p-0">
                  <Badge
                    variant="secondary"
                    className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-semibold text-sky-600 hover:bg-sky-50"
                  >
                    {item.badge}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-20 mx-auto mt-4 max-w-6xl px-4 text-center sm:px-6">
        <Button
          variant="link"
          render={<Link href="/clip" />}
          nativeButton={false}
          className="group gap-1.5 text-sm font-semibold text-neutral-900 hover:text-sky-600"
        >
          <span>Start Clipping Now</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </div>
    </section>
  );
}