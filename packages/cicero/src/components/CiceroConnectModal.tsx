import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ExternalLink, AlertCircle, ArrowRight, Check, Clipboard } from 'lucide-react';
import { useCicero } from '../context/CiceroContext';
import { CiceroQRCode } from './CiceroQRCode';
import { ZucchiniWalletAdapter } from '../wallet/zucchini';
import { getContrastTextColor, normalizeHexColor } from '../utils/color';
import { useDocumentTheme } from '../hooks/useDocumentTheme';
import type { WalletCategory } from '../wallets/types';

export interface CiceroConnectModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const WALLET_GROUPS: Array<{
  key: string;
  label: string;
  categories: WalletCategory[];
}> = [
  { key: 'extension', label: 'Browser', categories: ['extension', 'desktop'] },
  { key: 'mobile', label: 'Mobile · QR', categories: ['mobile'] },
  { key: 'other', label: 'Tools & Dev', categories: ['read-only', 'developer'] },
];

export const CiceroConnectModal: React.FC<CiceroConnectModalProps> = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
}) => {
  const {
    isConnectModalOpen,
    closeConnectModal,
    wallets,
    connect,
    network,
    appName,
    modalAppearance,
  } = useCicero();

  const isOpen = propIsOpen !== undefined ? propIsOpen : isConnectModalOpen;
  const handleClose = propOnClose || closeConnectModal;
  const theme = useDocumentTheme();
  const isLight = theme === 'light';
  const accentColor = normalizeHexColor(
    modalAppearance.accentColor,
    modalAppearance.variant === 'gold' ? '#f59e0b' : '#3ecf8e'
  );
  const effectiveAccent = isLight && accentColor === '#3ecf8e' ? '#087451' : accentColor;
  const modalWidth = {
    sm: 'max-w-2xl',
    md: 'max-w-[780px]',
    lg: 'max-w-[860px]',
  }[modalAppearance.size];
  const modalRadius = {
    none: 'rounded-none',
    sm: 'rounded-lg',
    md: 'rounded-2xl',
    lg: 'rounded-2xl',
    full: 'rounded-3xl',
  }[modalAppearance.radius];

  const [selectedWalletId, setSelectedWalletId] = useState<string>('zucchini');
  const [customKeyInput, setCustomKeyInput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const [, setAvailabilityTick] = useState<number>(0);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Live detection of extension readiness (e.g. user unlocks wallet while modal is open)
  useEffect(() => {
    if (!isOpen) return;

    const cleanupReady = ZucchiniWalletAdapter.onReady(() => {
      setAvailabilityTick((t) => t + 1);
    });

    const interval = setInterval(() => {
      setAvailabilityTick((t) => t + 1);
    }, 600);

    return () => {
      cleanupReady();
      clearInterval(interval);
    };
  }, [isOpen]);

  // Keep keyboard focus inside the dialog and restore it to its trigger on close.
  useEffect(() => {
    if (!isOpen || !mounted) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const getFocusable = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      );
    getFocusable()[0]?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusable = getFocusable();
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, mounted, handleClose]);

  if (!isOpen || !mounted) return null;

  const selectedWallet = wallets.find((w) => w.id === selectedWalletId) || wallets[0];
  const isAvailable = selectedWallet?.isAvailable();

  const handleWalletSelect = (walletId: string) => {
    setSelectedWalletId(walletId);
    setError(null);
  };

  const handleConnectAction = async () => {
    if (!selectedWallet) return;
    setError(null);
    setIsSubmitting(true);

    try {
      if (selectedWallet.id === 'viewing-key') {
        if (!customKeyInput.trim()) {
          throw new Error('Please enter a valid Unified Address or Viewing Key.');
        }
        await connect(selectedWallet.id, customKeyInput.trim());
      } else if (selectedWallet.id === 'zelcore' || selectedWallet.id === 'noir') {
        await connect(selectedWallet.id, customKeyInput.trim() || undefined);
      } else {
        await connect(selectedWallet.id);
      }
      handleClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryLabel = (category: WalletCategory) => {
    switch (category) {
      case 'extension':
        return 'Browser Extension';
      case 'desktop':
        return 'Desktop';
      case 'mobile':
        return 'Mobile QR';
      case 'read-only':
        return 'Read-Only';
      default:
        return 'Dev Session';
    }
  };

  return createPortal(
    <div
      className={`cicero-theme-${theme} ${theme} fixed inset-0 z-[99999] flex items-center justify-center overflow-y-auto overscroll-contain p-4 font-sans sm:p-6`}
      style={{ '--cicero-accent': effectiveAccent } as React.CSSProperties}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close wallet connection dialog"
        className="fixed inset-0 z-[99999] bg-[#1a1814]/45 backdrop-blur-md transition-opacity dark:bg-black/75"
        onClick={handleClose}
      />

      {/* Modal Surface */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cicero-connect-title"
        aria-describedby="cicero-connect-description"
        ref={dialogRef}
        tabIndex={-1}
        className={`relative z-[100000] w-full max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] ${modalWidth} ${modalRadius} overflow-hidden border border-[#d4cec0] bg-[#fffdf8] text-[#27251f] shadow-[0_32px_90px_rgba(24,20,12,0.18)] animate-in fade-in zoom-in-95 duration-200 dark:border-zinc-800 dark:bg-[#111114] dark:text-[#f4f4f5] dark:shadow-[0_36px_110px_rgba(0,0,0,0.8)]`}
      >
        {/* Clean Architectural Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#e5dfd2] bg-[#f8f5ee] px-6 py-5 sm:px-8 dark:border-zinc-800/80 dark:bg-[#0d0d10]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="cicero-connect-title"
                style={{ fontFamily: 'var(--font-inscription, Georgia, serif)' }}
                className="text-lg font-semibold tracking-tight text-[#27251f] sm:text-xl dark:text-white"
              >
                Connect Zcash Wallet
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4cec0] bg-[#fffdf8] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#635f55] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: network === 'mainnet' ? effectiveAccent : '#f59e0b',
                  }}
                />
                {network}
              </span>
            </div>
            <p
              id="cicero-connect-description"
              className="mt-1 text-xs text-[#635f55] sm:text-[13px] dark:text-zinc-400"
            >
              Connect to{' '}
              <span className="font-medium text-[#27251f] dark:text-zinc-200">{appName}</span> with
              your shielded or transparent wallet.
            </p>
          </div>

          <button
            onClick={handleClose}
            type="button"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d4cec0] bg-[#fffdf8] text-[#635f55] transition-colors hover:border-[#b9b19f] hover:text-[#27251f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cicero-accent)] dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Spacious 2-Column Split */}
        <div className="grid max-h-[calc(100dvh-9rem)] grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* Left Rail: Grouped Wallet Selector */}
          <div className="border-b border-[#e5dfd2] bg-[#f5f2e9]/75 p-5 sm:p-6 md:col-span-5 md:border-b-0 md:border-r dark:border-zinc-800/80 dark:bg-[#0b0b0e]">
            <div className="space-y-5">
              {WALLET_GROUPS.map((group) => {
                const groupWallets = wallets.filter((w) => group.categories.includes(w.category));
                if (groupWallets.length === 0) return null;

                return (
                  <div key={group.key}>
                    <p className="mb-2 px-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#7a756a] dark:text-zinc-500">
                      {group.label}
                    </p>
                    <div className="space-y-1">
                      {groupWallets.map((w) => {
                        const active = w.id === selectedWalletId;
                        const available = w.isAvailable();

                        return (
                          <button
                            key={w.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => handleWalletSelect(w.id)}
                            style={
                              active
                                ? {
                                    borderColor: effectiveAccent,
                                  }
                                : undefined
                            }
                            className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cicero-accent)] ${
                              active
                                ? 'bg-[#fffdf8] text-[#27251f] shadow-[0_4px_16px_rgba(24,20,12,0.06)] dark:bg-[#18181b] dark:text-white dark:shadow-[0_6px_20px_rgba(0,0,0,0.45)]'
                                : 'border-transparent text-[#4b473f] hover:bg-[#eeeae0]/80 hover:text-[#27251f] dark:text-zinc-400 dark:hover:bg-zinc-900/70 dark:hover:text-zinc-100'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-colors ${
                                active
                                  ? 'border-[#087451]/25 bg-[#087451]/10 text-[#087451] dark:border-[#3ecf8e]/30 dark:bg-[#3ecf8e]/12 dark:text-[#3ecf8e]'
                                  : 'border-[#ded8ca] bg-[#fffdf8] text-[#635f55] dark:border-zinc-800 dark:bg-[#141418] dark:text-zinc-300'
                              }`}
                            >
                              {w.icon}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-[13.5px] font-medium">{w.name}</span>
                                {w.category === 'extension' && available && (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e2f1e8] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-[#087451] dark:bg-emerald-950/80 dark:text-[#3ecf8e]">
                                    <span className="h-1 w-1 rounded-full bg-current" />
                                    Detected
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Stage: Focused Wallet Connection Pane */}
          <div className="flex min-h-[400px] flex-col justify-between bg-[#fffdf8] p-6 sm:p-8 md:col-span-7 dark:bg-[#111114]">
            <div className="space-y-6">
              {/* Wallet Title & Short Description */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3
                      style={{ fontFamily: 'var(--font-inscription, Georgia, serif)' }}
                      className="text-xl font-semibold text-[#27251f] dark:text-white"
                    >
                      {selectedWallet.name}
                    </h3>
                    <span className="rounded-md border border-[#e5dfd2] bg-[#f5f2e9] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#635f55] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                      {categoryLabel(selectedWallet.category)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#635f55] dark:text-zinc-400">
                    {selectedWallet.description}
                  </p>
                </div>
              </div>

              {/* Error Banner */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#e3bebb] bg-[#f7e5e3] p-3.5 text-xs text-[#8e302b] dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8e302b] dark:text-rose-400" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              {/* 1. Zucchini Wallet */}
              {selectedWallet.id === 'zucchini' && (
                <div className="space-y-4">
                  {isAvailable ? (
                    <div className="rounded-xl border border-[#a9cbb6] bg-[#e9f4ed] p-5 dark:border-emerald-800/60 dark:bg-emerald-950/30">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#087451] dark:text-emerald-300">
                        <span className="h-2 w-2 rounded-full bg-current" />
                        <span>Extension Detected &amp; Ready</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#2d5a42] dark:text-emerald-200/80">
                        Click connect below to authorize access directly from your Zucchini Wallet
                        side panel.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-[#e5dfd2] bg-[#f5f2e9]/70 p-5 dark:border-zinc-800 dark:bg-[#16161a]">
                      <p className="text-xs leading-relaxed text-[#635f55] dark:text-zinc-400">
                        Zucchini Wallet extension was not detected in this browser. Install it to
                        enable one-click shielded approvals.
                      </p>
                      {selectedWallet.downloadUrl && (
                        <a
                          href={selectedWallet.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#d4cec0] bg-[#fffdf8] px-3.5 py-2 text-xs font-medium text-[#27251f] transition-colors hover:bg-[#eeeae0] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <span>Install from Chrome Web Store</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 2. Noir Wallet */}
              {selectedWallet.id === 'noir' && (
                <div className="space-y-5">
                  {isAvailable ? (
                    <div className="rounded-xl border border-[#a9cbb6] bg-[#e9f4ed] p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#087451] dark:text-emerald-300">
                        <span className="h-2 w-2 rounded-full bg-current" />
                        <span>Noir Wallet Extension Detected</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#2d5a42] dark:text-emerald-200/80">
                        Click connect below to authorize via the Noir extension popup.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5dfd2] bg-[#f5f2e9]/70 px-4 py-3.5 dark:border-zinc-800 dark:bg-[#16161a]">
                      <span className="text-xs text-[#635f55] dark:text-zinc-400">
                        Extension not detected in this browser.
                      </span>
                      {selectedWallet.downloadUrl && (
                        <a
                          href={selectedWallet.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#087451] hover:underline dark:text-[#3ecf8e]"
                        >
                          <span>Install Noir</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label
                      htmlFor="cicero-noir-address"
                      className="block text-xs font-medium text-[#27251f] dark:text-zinc-200"
                    >
                      Orchard / Unified Address{' '}
                      <span className="font-normal text-[#7a756a] dark:text-zinc-500">
                        (Optional)
                      </span>
                    </label>
                    <input
                      id="cicero-noir-address"
                      type="text"
                      value={customKeyInput}
                      onChange={(e) => setCustomKeyInput(e.target.value)}
                      placeholder="Paste u1... address or connect via popup"
                      className="w-full rounded-xl border border-[#d4cec0] bg-[#fffdf8] px-3.5 py-2.5 font-mono text-xs text-[#27251f] placeholder:text-[#969084] focus:border-[#087451] focus:outline-none dark:border-zinc-800 dark:bg-[#0d0d10] dark:text-white dark:placeholder:text-zinc-600 dark:focus:border-[#3ecf8e]"
                    />
                  </div>
                </div>
              )}

              {/* 3. Zelcore Wallet */}
              {selectedWallet.id === 'zelcore' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5dfd2] bg-[#f5f2e9]/70 px-4 py-3.5 dark:border-zinc-800 dark:bg-[#16161a]">
                    <p className="text-xs leading-relaxed text-[#635f55] dark:text-zinc-400">
                      {isAvailable
                        ? 'Zelcore detected — connect with your Mainnet ZEC address below.'
                        : 'Connect via your Zelcore Mainnet transparent (t1...) or unified address.'}
                    </p>
                    {!isAvailable && selectedWallet.downloadUrl && (
                      <a
                        href={selectedWallet.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#087451] hover:underline dark:text-[#3ecf8e]"
                      >
                        <span>Get Zelcore</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="cicero-zelcore-address"
                        className="text-xs font-medium text-[#27251f] dark:text-zinc-200"
                      >
                        Zelcore ZEC Address{' '}
                        <span className="font-normal text-[#7a756a] dark:text-zinc-500">
                          (Optional)
                        </span>
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const text = await navigator.clipboard.readText();
                              if (text) setCustomKeyInput(text.trim());
                            } catch {
                              // clipboard access denied or unsupported
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-[#d4cec0] bg-[#fffdf8] px-2 py-1 text-[11px] font-medium text-[#087451] transition-colors hover:bg-[#eeeae0] dark:border-zinc-800 dark:bg-zinc-900 dark:text-[#3ecf8e] dark:hover:bg-zinc-800"
                        >
                          <Clipboard className="h-3 w-3" />
                          <span>Paste</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCustomKeyInput('t1VpwtxdvWvd8CV4ndr4wPGeF47pTWB5yRz')}
                          className="rounded-md border border-[#d4cec0] bg-[#fffdf8] px-2 py-1 font-mono text-[11px] text-[#635f55] transition-colors hover:bg-[#eeeae0] hover:text-[#27251f] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                        >
                          Demo t1
                        </button>
                      </div>
                    </div>

                    <input
                      id="cicero-zelcore-address"
                      type="text"
                      value={customKeyInput}
                      onChange={(e) => {
                        setCustomKeyInput(e.target.value);
                        setError(null);
                      }}
                      placeholder="Paste t1... address (or leave blank for default)"
                      className="w-full rounded-xl border border-[#d4cec0] bg-[#fffdf8] px-3.5 py-2.5 font-mono text-xs text-[#27251f] placeholder:text-[#969084] focus:border-[#087451] focus:outline-none dark:border-zinc-800 dark:bg-[#0d0d10] dark:text-white dark:placeholder:text-zinc-600 dark:focus:border-[#3ecf8e]"
                    />

                    {customKeyInput.trim() && (
                      <div className="text-[11px]">
                        {customKeyInput.trim().startsWith('t1') ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#087451] dark:text-[#3ecf8e]">
                            <Check className="h-3 w-3" />
                            Transparent Zcash address detected
                          </span>
                        ) : customKeyInput.trim().startsWith('u1') ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#087451] dark:text-[#3ecf8e]">
                            <Check className="h-3 w-3" />
                            Unified Zcash address detected
                          </span>
                        ) : (
                          <span className="text-[#8a6518] dark:text-amber-400">
                            Custom address will be bound to this session
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 4. Mobile Wallets (Zashi or Ywallet via ZIP-321 QR) */}
              {(selectedWallet.id === 'zashi' || selectedWallet.id === 'ywallet') && (
                <div className="flex flex-col items-center py-2 text-center">
                  <div className="rounded-2xl border border-[#d4cec0] bg-white p-4 shadow-sm dark:border-zinc-700/80">
                    <CiceroQRCode
                      value={`zcash:u1demo?message=Connect%20to%20${encodeURIComponent(appName || 'Cicero App')}`}
                      size={160}
                    />
                  </div>
                  <p className="mt-4 text-sm font-medium text-[#27251f] dark:text-zinc-100">
                    Scan with {selectedWallet.name}
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#635f55] dark:text-zinc-400">
                    Open {selectedWallet.name} on your phone to connect via zero-knowledge ZIP-321
                    QR handoff.
                  </p>
                </div>
              )}

              {/* 5. Viewing Key / Auditor Mode */}
              {selectedWallet.id === 'viewing-key' && (
                <div className="space-y-3">
                  <label
                    htmlFor="cicero-viewing-key"
                    className="block text-xs font-medium text-[#27251f] dark:text-zinc-200"
                  >
                    Unified Address or Viewing Key
                  </label>
                  <textarea
                    id="cicero-viewing-key"
                    rows={3}
                    value={customKeyInput}
                    onChange={(e) => setCustomKeyInput(e.target.value)}
                    placeholder="Paste u1... address, zxviews... or uview... key"
                    className="w-full resize-none rounded-xl border border-[#d4cec0] bg-[#fffdf8] p-3.5 font-mono text-xs text-[#27251f] placeholder:text-[#969084] focus:border-[#087451] focus:outline-none dark:border-zinc-800 dark:bg-[#0d0d10] dark:text-white dark:placeholder:text-zinc-600 dark:focus:border-[#3ecf8e]"
                  />
                  <p className="text-xs leading-relaxed text-[#635f55] dark:text-zinc-400">
                    Read-only session for auditing, tax reporting, or proof-of-reserves. Keys never
                    leave your browser.
                  </p>
                </div>
              )}

              {/* 6. Burner / Dev Wallet */}
              {selectedWallet.id === 'burner' && (
                <div className="rounded-xl border border-[#e5dfd2] bg-[#f5f2e9]/70 p-5 dark:border-zinc-800 dark:bg-[#16161a]">
                  <p className="text-sm font-semibold text-[#27251f] dark:text-white">
                    Ephemeral Shielded Test Wallet
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#635f55] dark:text-zinc-400">
                    Creates an instant in-memory wallet pre-funded with simulated testnet ZEC so you
                    can test checkout flows with zero external setup.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-wider text-[#635f55] dark:text-zinc-400">
                    <span className="rounded-md border border-[#d4cec0] bg-[#fffdf8] px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
                      In-memory
                    </span>
                    <span className="rounded-md border border-[#d4cec0] bg-[#fffdf8] px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
                      Simulated Testnet
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Spacious Footer Action Bar */}
            <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#e5dfd2] pt-5 sm:flex-row sm:items-center dark:border-zinc-800/80">
              <span className="text-center font-mono text-[11px] text-[#7a756a] sm:text-left dark:text-zinc-500">
                Non-custodial · Shielded first
              </span>

              <button
                type="button"
                onClick={handleConnectAction}
                disabled={isSubmitting}
                style={{
                  backgroundColor: effectiveAccent,
                  color: getContrastTextColor(effectiveAccent),
                }}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold shadow-sm transition-all hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cicero-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffdf8] disabled:cursor-wait disabled:opacity-50 dark:focus-visible:ring-offset-[#111114]"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent opacity-80" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {selectedWallet.id === 'viewing-key'
                        ? 'Connect Read-Only'
                        : selectedWallet.id === 'burner'
                          ? 'Launch Dev Session'
                          : `Connect ${selectedWallet.name}`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
