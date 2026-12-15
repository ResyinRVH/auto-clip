import {
  Features,
  Hero,
  HowItWorks,
  Pricing,
  WhoIsCreator,
} from "@/components/marketing";

export default function LandingPage() {
  return (
    <div className="space-y-24 pb-16">
      <Hero />
      <Features />
      <HowItWorks />
      <WhoIsCreator />
      <Pricing />
    </div>
  );
}
