import React from 'react';
import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { ProofStrip } from '@/components/landing/ProofStrip';
import { IntegrateSection } from '@/components/landing/IntegrateSection';
import { WalletsSection } from '@/components/landing/WalletsSection';
import { LivePaywallDemo } from '@/components/LivePaywallDemo';
import { FeaturesSection } from '@/components/FeaturesSection';
import { AiAssistantCta, FinalCta } from '@/components/landing/ClosingSections';
import { Footer } from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] text-[#f4f4f5] selection:bg-[#3ecf8e]/30 selection:text-white">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <ProofStrip />
        <IntegrateSection />
        <WalletsSection />
        <LivePaywallDemo />
        <FeaturesSection />
        <AiAssistantCta />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
