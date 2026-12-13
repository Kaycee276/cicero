import React from 'react';
import { SectionHeading } from './SectionHeading';

const steps = [
  { numeral: 'I', title: 'Connect.', text: 'The user picks any supported wallet from one modal.' },
  {
    numeral: 'II',
    title: 'Request.',
    text: 'Cicero builds a ZIP-321 payment request with amount and memo.',
  },
  { numeral: 'III', title: 'Pay.', text: 'The wallet signs and sends from the shielded pool.' },
];

type Token = [string, 'kw' | 'str' | 'tag' | null];

const tone = { kw: 'text-[#c084fc]', str: 'text-[#86efac]', tag: 'text-[#7dd3fc]' } as const;

const codeLines: Token[][] = [
  [
    ['import', 'kw'],
    [' { CiceroProvider, CiceroConnectButton }', null],
  ],
  [
    ['  ', null],
    ['from', 'kw'],
    [' ', null],
    ["'@cicero-zcash/react'", 'str'],
    [';', null],
  ],
  [],
  [
    ['export default function', 'kw'],
    [' RootLayout({ children }) {', null],
  ],
  [
    ['  ', null],
    ['return', 'kw'],
    [' (', null],
  ],
  [
    ['    <', null],
    ['CiceroProvider', 'tag'],
    [' initialNetwork=', null],
    ['"mainnet"', 'str'],
    [' appName=', null],
    ['"My dApp"', 'str'],
    ['>', null],
  ],
  [
    ['      <', null],
    ['CiceroConnectButton', 'tag'],
    [' variant=', null],
    ['"primary"', 'str'],
    [' />', null],
  ],
  [['      {children}', null]],
  [
    ['    </', null],
    ['CiceroProvider', 'tag'],
    ['>', null],
  ],
  [['  );', null]],
  [['}', null]],
];

export const IntegrateSection: React.FC = () => (
  <section id="how" aria-labelledby="how-title" className="border-b border-zinc-800 bg-[#09090b]">
    <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-14 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-32">
      <div className="lg:col-span-5">
        <SectionHeading
          id="how-title"
          numeral="I"
          eyebrow="Integrate"
          title="From install to connected in minutes."
          lead="Wrap your app in the provider, drop the button where it belongs. Cicero handles wallet detection, QR handoff, network switching and balances."
        />
        <ol className="mt-9 space-y-5">
          {steps.map((s) => (
            <li key={s.numeral} className="flex gap-4">
              <span
                aria-hidden="true"
                className="font-inscription w-7 flex-none font-bold text-[#3ecf8e]"
              >
                {s.numeral}
              </span>
              <span className="text-[15px] leading-6 text-zinc-300">
                <strong className="font-semibold text-white">{s.title}</strong> {s.text}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <figure className="overflow-hidden rounded-xl border border-zinc-800 bg-[#0e0e11] lg:col-span-6 lg:col-start-7">
        <figcaption className="flex gap-1 border-b border-zinc-800 px-3 py-2.5 font-mono text-xs">
          <span className="rounded-md bg-[#1c1c20] px-2.5 py-1.5 text-[#fafafa]">
            app/layout.tsx
          </span>
        </figcaption>
        <pre className="overflow-x-auto p-6 font-mono text-[13.5px] leading-7 text-[#d4d4d8]">
          <code>
            {codeLines.map((line, i) => (
              <React.Fragment key={i}>
                {line.map(([text, kind], j) => (
                  <span key={j} className={kind ? tone[kind] : undefined}>
                    {text}
                  </span>
                ))}
                {'\n'}
              </React.Fragment>
            ))}
          </code>
        </pre>
      </figure>
    </div>
  </section>
);
