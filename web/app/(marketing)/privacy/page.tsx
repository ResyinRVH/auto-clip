export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
        Legal
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-neutral-500">
        Last updated: December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-700">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950">
            1. Information We Collect
          </h2>
          <p>
            We collect information you provide directly such as account details,
            support messages, and media URLs or files submitted for clip
            generation along with basic technical usage metrics needed to keep
            the service reliable.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950">
            2. How We Use Your Information
          </h2>
          <p>
            Submitted media and project settings are used to generate, format,
            and deliver your requested video clips, maintain workspace state,
            improve rendering reliability, and respond to support inquiries.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950">
            3. Data Retention &amp; Security
          </h2>
          <p>
            We apply reasonable technical safeguards to protect your account and
            project data. Temporary processing files or generated clips may be
            removed automatically after retention windows expire or when you
            delete a project.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-neutral-950">
            4. Your Choices &amp; Contact
          </h2>
          <p>
            You may request access, correction, or deletion of your account data
            by reaching out through our Contact or Support pages.
          </p>
        </section>
      </div>
    </article>
  );
}