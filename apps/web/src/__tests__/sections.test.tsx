import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { HeroSection } from '../components/HeroSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { AiSkillSection } from '../components/AiSkillSection';
import { Footer } from '../components/Footer';
import { ProofStrip } from '../components/landing/ProofStrip';
import { IntegrateSection } from '../components/landing/IntegrateSection';
import { WalletsSection } from '../components/landing/WalletsSection';
import { AiAssistantCta, FinalCta } from '../components/landing/ClosingSections';
import { landingWallets } from '../components/landing/walletCatalog';
import { ClientProviders } from '../components/ClientProviders';

const renderWithProviders = (ui: React.ReactElement) =>
  render(<ClientProviders>{ui}</ClientProviders>);

describe('Landing Page Sections', () => {
  it('renders HeroSection with headline, install command and wallet preview', () => {
    renderWithProviders(<HeroSection />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Accept shielded Zcash with one component/i })
    ).toBeTruthy();
    expect(screen.getByText(/pnpm add @cicero-zcash\/react/)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Copy install command/i })).toBeTruthy();
    for (const w of landingWallets) {
      expect(screen.getByRole('button', { name: new RegExp(w.name) })).toBeTruthy();
    }
  });

  it('opens the real connect modal from a hero wallet row', () => {
    renderWithProviders(<HeroSection />);
    fireEvent.click(screen.getByRole('button', { name: /Zucchini/ }));
    expect(screen.getAllByRole('dialog').length).toBeGreaterThanOrEqual(1);
  });

  it('renders ProofStrip facts', () => {
    render(<ProofStrip />);
    expect(screen.getByText('ZIP-321')).toBeTruthy();
    expect(screen.getByText('v0.2.10')).toBeTruthy();
  });

  it('renders IntegrateSection with steps and code sample', () => {
    render(<IntegrateSection />);
    expect(screen.getByRole('heading', { name: /From install to connected/i })).toBeTruthy();
    expect(screen.getByText('Request.')).toBeTruthy();
    expect(screen.getByText('app/layout.tsx')).toBeTruthy();
  });

  it('renders WalletsSection with all seven connection paths', () => {
    render(<WalletsSection />);
    for (const w of landingWallets) {
      expect(screen.getByRole('heading', { name: w.name })).toBeTruthy();
    }
    expect(screen.getByRole('link', { name: /Read the proposal/i })).toBeTruthy();
  });

  it('renders FeaturesSection with privacy features', () => {
    render(<FeaturesSection />);
    expect(screen.getByText('Shielded first')).toBeTruthy();
    expect(screen.getByText('Headless core')).toBeTruthy();
  });

  it('renders closing calls to action', () => {
    render(
      <>
        <AiAssistantCta />
        <FinalCta />
      </>
    );
    expect(screen.getByRole('link', { name: /Get the skill/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Privacy is a feature/i })).toBeTruthy();
  });

  it('renders AiSkillSection with agent instructions', () => {
    renderWithProviders(<AiSkillSection />);
    expect(screen.getByText('Full dApp Specialist')).toBeTruthy();
  });

  it('renders Footer with Marcus Tullius Cicero attribution', () => {
    renderWithProviders(<Footer />);
    expect(screen.getByText(/Marcus Tullius Cicero/i)).toBeTruthy();
  });
});
