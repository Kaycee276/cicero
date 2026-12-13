import React from 'react';
import { landingWallets } from './walletCatalog';

export const WalletsSection: React.FC = () => (
  <section
    id="wallets"
    aria-labelledby="wallets-title"
    className="border-b border-zinc-800 bg-[#09090b]"
  >
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <p className="font-mono text-xs uppercase tracking-[0.15em] text-[#3ecf8e]">II · Wallets</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <h2
          id="wallets-title"
          className="font-inscription max-w-2xl text-balance text-3xl font-semibold leading-[1.1] text-white sm:text-[2.75rem]"
        >
          Every way a Zcash user can connect.
        </h2>
        <p className="max-w-sm text-base leading-7 text-zinc-400">
          Extensions connect in one click. Mobile wallets scan a ZIP-321 QR. Auditors attach a
          viewing key.
        </p>
      </div>

      <ul className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-zinc-800 bg-zinc-800 sm:grid-cols-2 lg:grid-cols-4">
        {landingWallets.map((w) => (
          <li key={w.id} className="flex min-h-[180px] flex-col gap-3.5 bg-[#0c0c0f] p-7">
            <div className="flex items-center justify-between">
              <span
                aria-hidden="true"
                className="font-inscription flex h-11 w-11 items-center justify-center rounded-[10px] border border-zinc-800 bg-[#141418] text-lg font-bold text-white"
              >
                {w.mono}
              </span>
              <span className="rounded-full border border-zinc-800 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-zinc-400">
                {w.method}
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-semibold text-white">{w.name}</h3>
            <p className="text-sm leading-6 text-zinc-400">{w.description}</p>
          </li>
        ))}
        <li className="flex min-h-[180px] flex-col justify-center gap-2.5 bg-[#0c0c0f] p-7">
          <h3 className="text-lg font-semibold text-white">Building a wallet?</h3>
          <p className="text-sm leading-6 text-zinc-400">
            Implement the window.zcash provider and Cicero apps can find you automatically.
          </p>
          <a
            href="https://github.com/zcash/zips/issues/1483"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#3ecf8e] hover:underline"
          >
            Read the proposal →
          </a>
        </li>
      </ul>
    </div>
  </section>
);
