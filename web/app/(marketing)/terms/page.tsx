export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
        Legal
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-neutral-500">
        Last updated: December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-700">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using Creator Studio, you agree to be bound by these
            Terms of Service and all applicable laws and regulations. If you do
            not agree, please discontinue using the service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950">
            2. Content Rights &amp; Acceptable Use
          </h2>
          <p>
            You retain ownership of your original content and are solely
            responsible for ensuring you have the necessary rights, licenses, or
            permissions to process and publish any video, audio, or other media
            you submit. Do not use the service for unlawful, infringing, or
            abusive activity.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950">
            3. Plans, Limits &amp; Availability
          </h2>
          <p>
            Free and paid plans may include usage limits such as processing
            minutes, export resolution, or feature access. We may update
            features, pricing, or limits from time to time and strive to
            maintain consistent availability without guaranteeing uninterrupted
            uptime.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950">
            4. Disclaimer &amp; Limitation of Liability
          </h2>
          <p>
            Creator Studio is provided on an &ldquo;as is&rdquo; and &ldquo;as
            available&rdquo; basis. Always review generated clips, captions, and
            framing before publishing. To the fullest extent permitted by law, we
            are not liable for indirect or consequential damages arising from use
            of the platform.
          </p>
        </section>
      </div>
    </article>
  );
}