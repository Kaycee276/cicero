'use client';

import React, { useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { truncateAddress, useAccount, useBalance, useCicero } from '@cicero-zcash/react';
import { landingWallets, walletGroups } from './landing/walletCatalog';

const INSTALL_COMMAND = 'pnpm add @cicero-zcash/react';

export const HeroSection: React.FC = () => {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const { isConnected, address, wallet } = useAccount();
  const { zec, isLoading: isBalLoading } = useBalance();
  const { network, openConnectModal, openAccountModal } = useCicero();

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
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 px-4 pb-24 pt-16 sm:px-6 sm:pt-24 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-28">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-zinc-800 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-zinc-400">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#3ecf8e]" />
            1st place · IWB BlockchainUNN Hackathon 2026
          </p>

          <h1
            id="hero-title"
            className="font-inscription mt-7 max-w-3xl text-balance text-[2.5rem] font-semibold leading-[1.05] text-white sm:text-6xl lg:text-[4.25rem]"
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

        <div className="flex justify-center lg:col-span-5">
          <div className="w-full max-w-[400px] overflow-hidden rounded-2xl border border-zinc-800 bg-[#111114] shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between border-b border-zinc-800 px-[22px] py-5">
              <div>
                <p className="text-base font-semibold text-white">
                  {isConnected ? 'Wallet connected' : 'Connect a wallet'}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {isConnected
                    ? 'Live state from the Cicero SDK'
                    : 'Pick one to open the real modal'}
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-md border border-zinc-800 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wide text-zinc-300">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${network === 'mainnet' ? 'bg-[#3ecf8e]' : 'bg-amber-400'}`}
                />
                {network}
              </span>
            </div>

            {isConnected ? (
              <div className="px-[22px] py-7">
                <p className="text-xs text-zinc-500">Shielded balance</p>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-medium text-white" aria-live="polite">
                    {isBalLoading ? 'Loading…' : zec}
                  </span>
                  <span className="text-sm text-zinc-400">ZEC</span>
                </p>
                <dl className="mt-7 space-y-3 border-y border-zinc-800 py-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-zinc-400">Wallet</dt>
                    <dd className="font-medium text-white">{wallet?.name ?? 'Zcash wallet'}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-zinc-400">Address</dt>
                    <dd className="font-mono text-zinc-300">
                      {address ? truncateAddress(address) : '—'}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={openAccountModal}
                  className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-md border border-zinc-700 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900"
                >
                  Manage account
                </button>
              </div>
            ) : (
              <div className="px-3 pb-4 pt-2.5">
                {walletGroups.map((group) => (
                  <div key={group}>
                    <p className="mx-2.5 mb-1.5 mt-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-zinc-500">
                      {group}
                    </p>
                    {landingWallets
                      .filter((w) => w.group === group)
                      .map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={openConnectModal}
                          className="flex min-h-[52px] w-full items-center gap-3 rounded-[10px] border border-transparent px-2.5 py-2 text-left transition-colors hover:border-zinc-700 hover:bg-zinc-900"
                        >
                          <span
                            aria-hidden="true"
                            className="font-inscription flex h-[34px] w-[34px] flex-none items-center justify-center rounded-lg border border-zinc-800 bg-[#141418] text-sm font-bold text-zinc-200"
                          >
                            {w.mono}
                          </span>
                          <span className="flex-1 text-[15px] font-medium text-white">
                            {w.name}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-400">{w.method}</span>
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between bg-[#0d0d10] px-[22px] py-3.5 text-xs text-zinc-500">
              <span>@cicero-zcash/react · v0.2.10</span>
              <span>Shielded first</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
