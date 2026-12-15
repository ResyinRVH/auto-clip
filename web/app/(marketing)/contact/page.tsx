"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Mail, MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      topic: String(formData.get("topic") ?? ""),
      message: String(formData.get("message") ?? ""),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setErrorMessage(data.error || "Failed to send your message.");
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMessage("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
          Contact
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
          Get in touch with our team
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">
          Have questions about plans, partnerships, feedback, or custom
          workflows? Send us a message and we&apos;ll get back to you.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <Card className="border-neutral-200/80 shadow-none lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-lg">Send a Message</CardTitle>
            <CardDescription>
              Fill out the form below for general inquiries or collaboration.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-5 text-sm text-neutral-800">
                <p className="font-semibold text-neutral-950">
                  Message sent successfully
                </p>
                <p className="mt-1 text-neutral-600">
                  Thanks for reaching out to Creator Studio. We&apos;ve received
                  your message and will reply to your email soon.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmitted(false)}
                  className="mt-4"
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="text-xs font-medium text-neutral-800"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      disabled={isSubmitting}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-sky-500 disabled:opacity-60"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="text-xs font-medium text-neutral-800"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      disabled={isSubmitting}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-sky-500 disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-topic"
                    className="text-xs font-medium text-neutral-800"
                  >
                    Topic
                  </label>
                  <input
                    id="contact-topic"
                    name="topic"
                    type="text"
                    required
                    disabled={isSubmitting}
                    placeholder="Billing, partnership, feature request..."
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-sky-500 disabled:opacity-60"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="text-xs font-medium text-neutral-800"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    disabled={isSubmitting}
                    placeholder="Tell us how we can help..."
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-950 outline-none focus:border-sky-500 disabled:opacity-60"
                  />
                </div>

                {errorMessage && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
                    {errorMessage}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="gap-2 rounded-lg bg-sky-500 text-white hover:bg-sky-600"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          <Card className="border-neutral-200/80 shadow-none">
            <CardContent className="flex items-start gap-3.5 pt-6">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-800">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-neutral-950">
                  Direct Email
                </h2>
                <p className="mt-1 text-xs text-neutral-600">
                  resyin9b@gmail.com
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-neutral-200/80 shadow-none">
            <CardContent className="flex items-start gap-3.5 pt-6">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-800">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-neutral-950">
                  Response Window
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                  We typically reply within 1–2 business days. For technical
                  issues or account help, visit the Support page.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}