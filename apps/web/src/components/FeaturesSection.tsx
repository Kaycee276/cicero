import React from 'react';
import { SectionHeading } from './landing/SectionHeading';

const features = [
  {
    title: 'Shielded first',
    description:
      'Unified Addresses (ZIP-316) are parsed and validated, and shielded receivers are preferred everywhere.',
  },
  {
    title: 'One modal, every wallet',
    description: 'Extensions, mobile QR, URI handoff and viewing keys share one consistent flow.',
  },
  {
    title: 'Network that stays in sync',
    description: 'Switching between mainnet and testnet follows the wallet, in both directions.',
  },
  {
    title: 'Balances per network',
    description: 'Mainnet and testnet balances are queried separately and never mixed.',
  },
  {
    title: 'Fully themeable',
    description:
      'Variants, sizes, radius and accent colour, or render your own button with the hooks.',
  },
  {
    title: 'Headless core',
    description:
      'Wallet adapters and ZIP-321 builders live in @cicero-zcash/core, ready for any framework.',
  },
];

export const FeaturesSection: React.FC = () => (
  <section
    id="features"
    aria-labelledby="features-title"
    className="border-b border-zinc-800 bg-[#09090b]"
  >
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <SectionHeading
        id="features-title"
        numeral="IV"
        eyebrow="Built for privacy"
        title="The details are handled, so you don’t leak them."
        className="max-w-3xl"
      />
      <ul className="mt-14 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <li key={f.title} className="border-t border-zinc-800 pt-6">
            <h3 className="text-[17px] font-semibold text-white">{f.title}</h3>
            <p className="mt-2.5 text-[15px] leading-6 text-zinc-400">{f.description}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
