import React from 'react';
import Link from 'next/link';

export const AiAssistantCta: React.FC = () => (
  <section aria-labelledby="ai-title" className="border-b border-zinc-800 bg-[#09090b]">
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="flex flex-col gap-8 rounded-2xl border border-zinc-800 bg-[#0e0e12] p-8 sm:p-12 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-[#3ecf8e]">
            V · With your AI assistant
          </p>
          <h2
            id="ai-title"
            className="font-inscription mt-3.5 text-2xl font-semibold leading-tight text-white sm:text-[1.875rem]"
          >
            Let Claude Code, Cursor or Copilot wire it up.
          </h2>
          <p className="mt-3.5 text-[15px] leading-6 text-zinc-400">
            Cicero ships an agent skill with the full API, so your assistant installs and configures
            it correctly the first time.
          </p>
        </div>
        <Link
          href="/docs#ai-agent"
          className="inline-flex min-h-12 flex-none items-center justify-center rounded-md border border-zinc-700 px-6 text-[15px] font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900"
        >
          Get the skill
        </Link>
      </div>
    </div>
  </section>
);

export const FinalCta: React.FC = () => (
  <section aria-labelledby="cta-title" className="bg-[#09090b]">
    <div className="mx-auto max-w-7xl px-4 py-28 text-center sm:px-6 lg:px-8 lg:py-32">
      <h2
        id="cta-title"
        className="font-inscription mx-auto max-w-3xl text-balance text-4xl font-semibold leading-[1.08] text-white sm:text-[3.25rem]"
      >
        Privacy is a feature. Ship it.
      </h2>
      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <a
          href="#install"
          className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#3ecf8e] px-7 text-[15px] font-semibold text-zinc-950 transition-colors hover:bg-[#24b47e]"
        >
          Install the SDK
        </a>
        <Link
          href="/docs"
          className="inline-flex min-h-[52px] items-center justify-center rounded-md border border-zinc-700 px-7 text-[15px] font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900"
        >
          Read the docs
        </Link>
      </div>
    </div>
  </section>
);
