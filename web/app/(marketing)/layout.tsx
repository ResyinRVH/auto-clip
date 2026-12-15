"use client";

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Clapperboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BRAND_INFO,
  FOOTER_COLUMNS,
  FOOTER_PRIMARY_CTA,
  HEADER_CTA_BUTTONS,
  NAVBAR_ITEMS,
  type NavActionItem,
} from "@/lib/marketing-data";

type ActionClickEvent = {
  preventDefault: () => void;
} & Partial<MouseEvent<HTMLElement>>;

export default function MarketingLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleActionClick = (
    event: ActionClickEvent,
    item: NavActionItem
  ) => {
    if (item.kind === "route") {
      return;
    }

    event.preventDefault();
    const targetId = item.targetId ?? "top";

    if (targetId === "top") {
      if (pathname !== "/") {
        router.push("/");
        return;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${targetId}`);
      return;
    }

    router.push(`/#${targetId}`);
  };

  return (
    <div className="flex min-h-screen scroll-smooth flex-col bg-white selection:bg-sky-500 selection:text-white">
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md">
        <div className="flex h-20 w-full items-center justify-between px-[20px] lg:grid lg:grid-cols-12 lg:gap-[20px]">
          <div className="flex items-center lg:col-span-3">
            <Button
              variant="ghost"
              render={<Link href={BRAND_INFO.homeHref} />}
              nativeButton={false}
              onClick={(e) =>
                handleActionClick(e, {
                  id: "brand-home",
                  label: BRAND_INFO.name,
                  href: BRAND_INFO.homeHref,
                  kind: "scroll",
                  targetId: BRAND_INFO.homeTargetId,
                })
              }
              className="h-auto gap-2.5 px-0 py-1 hover:bg-transparent"
            >
              <span className="flex items-center justify-center text-black">
                <Clapperboard className="h-10 w-10 stroke-[1]" />
              </span>
              <span className="text-lg font-bold tracking-tight text-black">
                {BRAND_INFO.name}
              </span>
            </Button>
          </div>

          <nav className="hidden items-center justify-center gap-6 text-sm font-semibold text-black lg:col-span-4 lg:col-start-5 lg:flex">
            {NAVBAR_ITEMS.map((item) => (
              <Button
                key={item.id}
                variant="link"
                render={<Link href={item.href} />}
                nativeButton={false}
                onClick={(e) => handleActionClick(e, item)}
                className="h-auto px-1 py-1 text-sm font-semibold text-black transition-colors hover:text-sky-500 hover:no-underline"
              >
                {item.label}
              </Button>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-3 lg:col-span-2 lg:col-start-11">
            {HEADER_CTA_BUTTONS.map((btn) => {
              const isPrimaryCta = btn.id === "try-free";

              return (
                <Button
                  key={btn.id}
                  variant={isPrimaryCta ? "outline" : "ghost"}
                  render={<Link href={btn.href} />}
                  nativeButton={false}
                  onClick={(e) => handleActionClick(e, btn)}
                  className={
                    isPrimaryCta
                      ? "whitespace-nowrap rounded-lg border-2 border-brand-light bg-white px-4 py-2 text-sm font-semibold text-black shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all hover:bg-neutral-50 hover:text-sky-500"
                      : "whitespace-nowrap px-2.5 text-sm font-semibold text-black transition-colors hover:text-sky-500"
                  }
                >
                  {btn.label}
                </Button>
              );
            })}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {children}
      </main>

      <footer className="mx-auto w-full px-4 pb-8 pt-6 sm:px-6">
        <div className="rounded-3xl bg-brand-light px-8 pb-8 pt-12 sm:px-14">
          <div className="flex flex-col justify-between gap-12 border-b border-neutral-300/80 pb-12 lg:flex-row">
            <div className="max-w-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center text-black">
                  <Clapperboard className="h-10 w-10" />
                </div>
                <span className="text-lg font-bold text-black">
                  {BRAND_INFO.name}
                </span>
              </div>

              <h3 className="text-2xl font-semibold leading-snug tracking-tight text-neutral-900">
                {BRAND_INFO.tagline}
              </h3>

              <div className="pt-1">
                <Button
                  render={<Link href={FOOTER_PRIMARY_CTA.href} />}
                  nativeButton={false}
                  onClick={(e) => handleActionClick(e, FOOTER_PRIMARY_CTA)}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand"
                >
                  <span>{FOOTER_PRIMARY_CTA.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-3 lg:gap-x-14">
              {FOOTER_COLUMNS.map((column) => (
                <div key={column.id} className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-black">
                    {column.title}
                  </h4>
                  <ul className="space-y-2.5 text-xs font-medium text-neutral-700">
                    {column.items.map((link) => (
                      <li key={link.id}>
                        <Button
                          variant="link"
                          render={<Link href={link.href} />}
                          nativeButton={false}
                          onClick={(e) => handleActionClick(e, link)}
                          className="h-auto justify-start gap-2 px-0 py-0.5 text-xs font-medium text-black transition-colors hover:text-neutral-950 hover:no-underline"
                        >
                          <ArrowRight className="h-3.5 w-3.5 text-black" />
                          <span>{link.label}</span>
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 pt-6 text-[11px] text-black">
            <p>
              &copy; {new Date().getFullYear()} {BRAND_INFO.name}. All rights
              reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}