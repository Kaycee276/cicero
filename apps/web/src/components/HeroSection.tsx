'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Check, Copy } from 'lucide-react';

const INSTALL_COMMAND = 'pnpm add @cicero-zcash/react';

export const HeroSection: React.FC = () => {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2200);
    } catch {
      setCopyState('error');
    }
  };

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-zinc-800 bg-[#09090b]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-28">
        <div className="lg:col-span-6">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-zinc-800 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-zinc-400">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#3ecf8e]" />
            1st place · IWB BlockchainUNN Hackathon 2026
          </p>

          <h1
            id="hero-title"
            className="font-inscription mt-7 max-w-2xl text-balance text-[2.5rem] font-semibold leading-[1.06] text-white sm:text-5xl lg:text-[3.65rem] xl:text-[4rem]"
          >
            Accept shielded Zcash with one component.
          </h1>

          <p className="mt-7 max-w-xl text-base leading-7 text-zinc-400 sm:text-[19px] sm:leading-8">
            Cicero gives your React app a polished connect modal for every Zcash wallet, from
            browser extensions to mobile QR, plus ZIP-321 payment requests. Drop it in, style it,
            ship it.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href="#install"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md bg-[#3ecf8e] px-6 text-[15px] font-semibold text-zinc-950 transition-colors hover:bg-[#24b47e]"
            >
              Install the SDK
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href="#paywall-demo"
              className="inline-flex min-h-[52px] items-center justify-center rounded-md border border-zinc-700 px-6 text-[15px] font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900"
            >
              Try the live demo
            </a>
          </div>

          <div
            id="install"
            className="mt-7 flex min-h-[52px] max-w-[480px] items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-[#111114] py-1.5 pl-[18px] pr-1.5 font-mono text-sm"
          >
            <code className="truncate text-zinc-200">
              <span className="text-[#3ecf8e]">$</span> {INSTALL_COMMAND}
            </code>
            <button
              type="button"
              onClick={copyInstall}
              aria-label={
                copyState === 'copied' ? 'Install command copied' : 'Copy install command'
              }
              className="inline-flex h-10 min-w-11 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              {copyState === 'copied' ? (
                <Check aria-hidden="true" className="h-4 w-4 text-[#3ecf8e]" />
              ) : (
                <Copy aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
            <p className="sr-only" aria-live="polite">
              {copyState === 'copied'
                ? 'Install command copied to clipboard.'
                : copyState === 'error'
                  ? 'Could not copy the command. Select and copy it manually.'
                  : ''}
            </p>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-6">
          <figure className="relative flex w-full max-w-[640px] flex-col items-center">
            <Image
              src="/cicero-hero-bridge-dark.png"
              alt="Classical line-art figure holding a Zcash ZEC token in one hand and a dApp interface in the other, bridged together by glowing emerald energy arcs"
              width={1203}
              height={662}
              priority
              sizes="(max-width: 1024px) 100vw, 640px"
              className="hidden h-auto w-full select-none object-contain dark:block"
            />
            <Image
              src="/cicero-hero-bridge-light.png"
              alt="Classical line-art figure holding a Zcash ZEC token in one hand and a dApp interface in the other, bridged together by emerald energy arcs"
              width={1203}
              height={662}
              priority
              sizes="(max-width: 1024px) 100vw, 640px"
              className="block h-auto w-full select-none object-contain dark:hidden"
            />
            <figcaption className="mt-5 inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-500">
              <span>Shielded ZEC</span>
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#3ecf8e]" />
              <span>Your dApp</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};
