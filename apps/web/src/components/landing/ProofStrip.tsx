import React from 'react';

const facts: Array<[string, string]> = [
  ['7', 'wallet paths'],
  ['ZIP-316', 'unified addresses'],
  ['ZIP-321', 'payment requests'],
  ['v0.2.10', 'on npm'],
  ['MIT', 'licensed'],
];

export const ProofStrip: React.FC = () => (
  <section aria-label="At a glance" className="border-b border-zinc-800 bg-[#09090b]">
    <ul className="mx-auto flex max-w-7xl flex-wrap justify-start sm:justify-between gap-x-8 gap-y-3 px-4 py-7 font-mono text-[13px] text-zinc-500 sm:px-6 lg:px-8">
      {facts.map(([value, label]) => (
        <li key={value}>
          <span className="text-white">{value}</span> {label}
        </li>
      ))}
    </ul>
  </section>
);
