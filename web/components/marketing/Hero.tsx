"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HERO_CTA_BUTTONS, heroCards, type HeroCtaItem } from "@/lib/marketing-data";

type ActionClickEvent = {
  preventDefault: () => void;
} & Partial<MouseEvent<HTMLElement>>;

export function Hero() {
  const pathname = usePathname();
  const router = useRouter();

  const handleScrollClick = (event: ActionClickEvent, item: HeroCtaItem) => {
    event.preventDefault();

    const targetElement = document.getElementById(item.targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${item.targetId}`);
      return;
    }

    if (pathname !== "/") {
      router.push(`/#${item.targetId}`);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pb-6 pt-10 text-center sm:px-6">
      <h1 className="mx-auto max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-neutral-950 sm:text-5xl lg:text-[56px]">
        Turn long videos
        <span className="block">into viral short clips</span>
      </h1>

      <div
        className="mx-auto mt-12 grid max-w-5xl grid-cols-2 items-center gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6"
        style={{ perspective: "1200px" }}
      >
        {heroCards.map((card, idx) => (
          <Card
            key={idx}
            className={`relative h-56 w-full overflow-hidden rounded-2xl border-0 bg-neutral-900 p-0 shadow-md transition-transform duration-500 hover:scale-[1.03] sm:h-64 ${card.cardClass}`}
          >
            <img
              src={card.src}
              alt={card.alt}
              className="h-full w-full object-cover"
            />
          </Card>
        ))}
      </div>

      <p className="mx-auto mt-12 max-w-md text-xs leading-relaxed text-neutral-600 sm:text-sm">
        Turn podcasts, streams, and YouTube videos into viral vertical clips
        with smart facecam framing and dynamic subtitles in minutes.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {HERO_CTA_BUTTONS.map((btn) => {
          const isPrimary = btn.variant === "default";

          return (
            <Button
              key={btn.id}
              variant={btn.variant}
              render={<Link href={btn.href} />}
              nativeButton={false}
              onClick={(e) => handleScrollClick(e, btn)}
              className={
                isPrimary
                  ? "h-auto rounded-full bg-neutral-950 px-7 py-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 sm:text-sm"
                  : "h-auto rounded-full px-7 py-3 text-xs font-medium text-black sm:text-sm"
              }
            >
              {btn.label}
            </Button>
          );
        })}
      </div>
    </section>
  );
}