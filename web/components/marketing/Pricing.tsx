import Link from "next/link";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { pricingPlans } from "@/lib/marketing-data";

export function Pricing() {
  return (
    <section
      id="pricing"
      className="relative mx-auto max-w-6xl overflow-x-clip px-4 py-8 sm:px-6"
    >
      <div
        className="pointer-events-none absolute inset-x-10 top-24 -z-10 h-72 rounded-full bg-gradient-to-r from-sky-200/45 via-blue-200/50 to-indigo-200/45 blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-xl text-center">
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
          Start for free, scale as your clips go viral
        </h2>

        <p className="mt-3 text-xs leading-relaxed text-neutral-600 sm:text-sm">
          Transparent plans tailored for creators and clipping teams, with zero
          hidden fees and instant upgrade anytime.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        {pricingPlans.map((plan) => {
          if (plan.featured) {
            return (
              <div
                key={plan.name}
                className="relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-b from-blue-600 via-sky-500 to-indigo-500 p-[2px] shadow-[0_18px_45px_rgba(37,99,235,0.18)] lg:-my-3"
              >
                <Card className="flex flex-1 flex-col gap-0 rounded-[22px] border-0 bg-white p-0 shadow-none">
                  <div className="bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 px-6 py-2.5 text-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white">
                      Most Popular Choice
                    </span>
                  </div>

                  <CardContent className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-blue-600">
                        Creator Tier
                      </span>
                      <Badge className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-50">
                        1080p HD
                      </Badge>
                    </div>

                    <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-neutral-950">
                      {plan.name}
                    </h3>
                    <p className="mt-1.5 min-h-[38px] text-xs leading-relaxed text-neutral-600 sm:text-sm">
                      {plan.subtitle}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/50 px-4 py-3.5">
                      <Button
                        render={<Link href={plan.href} />}
                        nativeButton={false}
                        className="h-9 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-4 text-xs font-semibold text-white shadow-xs hover:from-blue-700 hover:to-sky-600"
                      >
                        {plan.cta}
                      </Button>

                      <div className="text-right leading-none">
                        <span className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[26px]">
                          {plan.price}
                        </span>
                        <span className="ml-1 text-xs font-medium text-neutral-500">
                          {plan.period}
                        </span>
                      </div>
                    </div>

                    <Separator className="my-6 bg-neutral-100" />

                    <ul className="space-y-3">
                      {plan.perks.map((perk) => (
                        <li
                          key={perk}
                          className="flex items-start gap-2.5 text-xs text-neutral-700 sm:text-sm"
                        >
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          </span>
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            );
          }

          return (
            <Card
              key={plan.name}
              className="flex flex-col gap-0 rounded-3xl border-blue-200/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:border-blue-300 hover:shadow-[0_14px_34px_rgba(37,99,235,0.08)] sm:p-7"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  {plan.name === "Starter" ? "Free Trial" : "Studio & Agency"}
                </span>
              </div>

              <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-neutral-950">
                {plan.name}
              </h3>
              <p className="mt-1.5 min-h-[38px] text-xs leading-relaxed text-neutral-600 sm:text-sm">
                {plan.subtitle}
              </p>

              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5">
                <Button
                  variant="outline"
                  render={<Link href={plan.href} />}
                  nativeButton={false}
                  className="h-9 rounded-full border-blue-600 bg-white px-4 text-xs font-semibold text-blue-700 hover:bg-blue-50 hover:text-blue-800"
                >
                  {plan.cta}
                </Button>

                <div className="text-right leading-none">
                  <span className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[26px]">
                    {plan.price}
                  </span>
                  <span className="ml-1 text-xs font-medium text-neutral-500">
                    {plan.period}
                  </span>
                </div>
              </div>

              <Separator className="my-6 bg-neutral-100" />

              <ul className="space-y-3">
                {plan.perks.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-start gap-2.5 text-xs text-neutral-700 sm:text-sm"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                      <Check className="h-3 w-3 stroke-[2.5]" />
                    </span>
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>

      <p className="mt-8 text-center text-xs text-neutral-500">
        Need custom clip volume for a multi creator network?{" "}
        <Link
          href="/clip"
          className="font-semibold text-blue-600 underline-offset-4 hover:underline"
        >
          Launch Creator Studio to get started
        </Link>
      </p>
    </section>
  );
}