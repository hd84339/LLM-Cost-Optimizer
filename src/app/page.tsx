import { CapabilitiesSection } from "@/components/features/landing/CapabilitiesSection";
import { FaqSection } from "@/components/features/landing/FaqSection";
import { HeroSection } from "@/components/features/landing/HeroSection";
import { HowItWorksSection } from "@/components/features/landing/HowItWorksSection";
import { ProblemSection } from "@/components/features/landing/ProblemSection";
import { ProvidersSection } from "@/components/features/landing/ProvidersSection";
import { SampleReportPreview } from "@/components/features/landing/SampleReportPreview";
import { SecuritySection } from "@/components/features/landing/SecuritySection";
import { AppShell } from "@/components/shared/AppShell";

export default function HomePage() {
  return (
    <AppShell>
      <HeroSection />
      <ProblemSection />
      <HowItWorksSection />
      <CapabilitiesSection />
      <SampleReportPreview />
      <ProvidersSection />
      <SecuritySection />
      <FaqSection />
    </AppShell>
  );
}
