'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Github, Menu, X, Sun, Moon } from 'lucide-react';
import { CiceroConnectButton } from '@cicero-zcash/react';
import { useStudioSettings } from '@/context/StudioSettingsContext';

const sectionLinks = [
  { id: 'how', label: 'How it works', description: 'Install & connect in minutes' },
  { id: 'wallets', label: 'Wallets', description: 'Browser extensions & mobile QR' },
  { id: 'paywall-demo', label: 'Live demo', description: 'Try shielded ZIP-321 checkout' },
];

export const Navbar: React.FC = () => {
  const [navDropdownOpen, setNavDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [starCount, setStarCount] = useState<number | null>(null);
  const pathname = usePathname();
  const isDocs = pathname === '/docs';

  const {
    variant,
    size,
    radius,
    label,
    showBalance,
    showNetwork,
    accentColor,
    theme,
    toggleTheme,
  } = useStudioSettings();

  const sectionHref = (id: string) => (isDocs ? `/#${id}` : `#${id}`);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/github-stars', { signal: controller.signal })
      .then((response) =>
        response.ok ? (response.json() as Promise<{ count: number | null }>) : null
      )
      .then((data) => {
        if (data && typeof data.count === 'number') setStarCount(data.count);
      })
      .catch(() => {
        // The GitHub link remains useful if the count endpoint is unavailable.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!navDropdownOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavDropdownOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navDropdownOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isScrolled
          ? 'max-md:bg-zinc-950/85 max-md:backdrop-blur-xl md:pointer-events-none md:bg-transparent'
          : 'bg-zinc-950/85 backdrop-blur-xl'
      }`}
    >
      <div className="relative max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo on the Left (animates out on desktop when scrolled) */}
        <div
          aria-hidden={isScrolled || undefined}
          className={`flex items-center gap-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled
              ? 'md:pointer-events-none md:-translate-y-2.5 md:scale-95 md:opacity-0 md:blur-[2px] md:invisible'
              : 'pointer-events-auto translate-y-0 scale-100 opacity-100 blur-0 visible'
          }`}
        >
          <Link
            href="/"
            aria-label="Cicero home"
            tabIndex={isScrolled ? -1 : undefined}
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ecf8e] focus-visible:ring-offset-4 focus-visible:ring-offset-zinc-950"
          >
            <div className="flex items-center gap-2">
              <span className="font-inscription uppercase text-lg font-semibold tracking-[0.16em] text-white group-hover:text-emerald-400 transition-colors">
                CICERO
              </span>
            </div>
          </Link>
        </div>

        {/* Centered Three-Line Hover Dropdown Nav */}
        <div
          className={`pointer-events-auto absolute left-1/2 top-1/2 hidden -translate-x-1/2 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:block ${
            isScrolled ? '-translate-y-[42%]' : '-translate-y-1/2'
          }`}
          onMouseEnter={() => setNavDropdownOpen(true)}
          onMouseLeave={() => setNavDropdownOpen(false)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setNavDropdownOpen(false);
            }
          }}
        >
          <button
            type="button"
            onClick={() => setNavDropdownOpen((open) => !open)}
            aria-expanded={navDropdownOpen}
            aria-haspopup="menu"
            aria-controls="desktop-nav-dropdown"
            aria-label="Navigation menu"
            className={`group flex h-10 w-12 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ecf8e] ${
              navDropdownOpen
                ? 'border-[#3ecf8e]/60 bg-[#eeeae0] dark:border-[#3ecf8e]/50 dark:bg-zinc-900'
                : isScrolled
                  ? 'border-[#d4cec0] bg-[#fffdf8]/95 shadow-lg hover:border-[#b9b19f] dark:border-zinc-700/80 dark:bg-zinc-950/90 dark:shadow-[0_8px_30px_rgba(0,0,0,0.6)] dark:hover:border-zinc-600'
                  : 'border-[#d4cec0] bg-[#fffdf8]/80 hover:border-[#b9b19f] dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700 dark:hover:bg-zinc-900'
            }`}
          >
            <span aria-hidden="true" className="flex w-[18px] flex-col items-center gap-[4px]">
              <span
                className={`block h-[1.5px] w-full rounded-full transition-colors duration-200 ${
                  navDropdownOpen
                    ? 'bg-[#27251f] dark:bg-white'
                    : 'bg-[#27251f]/80 group-hover:bg-[#27251f] dark:bg-zinc-300 dark:group-hover:bg-white'
                }`}
              />
              <span
                className={`block h-[1.5px] rounded-full transition-all duration-200 ${
                  navDropdownOpen
                    ? 'w-full bg-[#087451] dark:bg-[#3ecf8e]'
                    : 'w-3.5 bg-[#087451]/90 group-hover:w-full dark:bg-[#3ecf8e]/90'
                }`}
              />
              <span
                className={`block h-[1.5px] w-full rounded-full transition-colors duration-200 ${
                  navDropdownOpen
                    ? 'bg-[#27251f] dark:bg-white'
                    : 'bg-[#27251f]/80 group-hover:bg-[#27251f] dark:bg-zinc-300 dark:group-hover:bg-white'
                }`}
              />
            </span>
          </button>

          {/* Hover Bridge + Floating Dropdown Panel */}
          <div
            id="desktop-nav-dropdown"
            className={`absolute left-1/2 top-full w-64 -translate-x-1/2 pt-3 transition-all duration-200 ${
              navDropdownOpen
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none -translate-y-1.5 opacity-0'
            }`}
          >
            <nav
              aria-label="Primary navigation"
              className="overflow-hidden rounded-2xl border border-[#d4cec0] bg-[#fffdf8] p-2 shadow-[0_24px_64px_rgba(0,0,0,0.16)] dark:border-zinc-800 dark:bg-[#111114] dark:shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
            >
              <div className="flex flex-col gap-0.5">
                {sectionLinks.map((l) => (
                  <a
                    key={l.id}
                    href={sectionHref(l.id)}
                    onClick={() => setNavDropdownOpen(false)}
                    className="group/item flex items-center justify-between rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#eeeae0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ecf8e] dark:hover:bg-zinc-900"
                  >
                    <div>
                      <span className="block text-sm font-medium text-[#27251f] dark:text-zinc-100">
                        {l.label}
                      </span>
                      <span className="block text-[11px] text-[#635f55] dark:text-zinc-500">
                        {l.description}
                      </span>
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-[#635f55] opacity-0 transition-all group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 group-hover/item:opacity-100 dark:text-zinc-400"
                    />
                  </a>
                ))}

                <div
                  aria-hidden="true"
                  className="my-1 border-t border-[#e5dfd2] dark:border-zinc-800/80"
                />

                <Link
                  href="/docs"
                  onClick={() => setNavDropdownOpen(false)}
                  className={`group/item flex items-center justify-between rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#eeeae0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ecf8e] dark:hover:bg-zinc-900 ${
                    isDocs ? 'bg-[#eeeae0]/70 dark:bg-zinc-900/70' : ''
                  }`}
                >
                  <div>
                    <span
                      className={`block text-sm font-medium ${
                        isDocs
                          ? 'text-[#087451] dark:text-[#3ecf8e]'
                          : 'text-[#27251f] dark:text-zinc-100'
                      }`}
                    >
                      Docs
                    </span>
                    <span className="block text-[11px] text-[#635f55] dark:text-zinc-500">
                      SDK reference &amp; integration guides
                    </span>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[#087451] opacity-70 transition-all group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 group-hover/item:opacity-100 dark:text-[#3ecf8e]"
                  />
                </Link>

                {isScrolled && (
                  <>
                    <div
                      aria-hidden="true"
                      className="my-1.5 border-t border-[#e5dfd2] dark:border-zinc-800/80"
                    />

                    <div className="px-1 pb-1 pt-0.5">
                      <CiceroConnectButton
                        variant={variant}
                        size={size}
                        radius={radius}
                        label={label}
                        showBalance={showBalance}
                        showNetwork={showNetwork}
                        showIcon={false}
                        accentColor={accentColor}
                        className="w-full justify-center"
                      />
                    </div>
                  </>
                )}
              </div>
            </nav>
          </div>
        </div>

        {/* Right CTA Actions (animates out cleanly on desktop when scrolled) */}
        <div
          aria-hidden={isScrolled || undefined}
          className={`hidden md:flex items-center gap-3 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled
              ? 'pointer-events-none -translate-y-2.5 scale-95 opacity-0 blur-[2px] invisible'
              : 'pointer-events-auto translate-y-0 scale-100 opacity-100 blur-0 visible'
          }`}
        >
          <a
            href="https://github.com/Kaycee276/cicero"
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isScrolled ? -1 : undefined}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-all text-xs font-medium shadow-sm"
          >
            <Github className="w-3.5 h-3.5" />
            <span>Star</span>
            <span className="text-zinc-500">|</span>
            <span
              className="font-mono text-emerald-400"
              aria-label={
                starCount === null
                  ? 'Loading GitHub stars'
                  : `${starCount} GitHub ${starCount === 1 ? 'star' : 'stars'}`
              }
            >
              {starCount === null ? '…' : starCount.toLocaleString()}
            </span>
          </a>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            tabIndex={isScrolled ? -1 : undefined}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="p-2 rounded-lg border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 text-zinc-400 hover:text-white transition-all shadow-sm"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-zinc-300" />
            )}
          </button>

          <CiceroConnectButton
            variant={variant}
            size={size}
            radius={radius}
            label={label}
            showBalance={showBalance}
            showNetwork={showNetwork}
            showIcon={false}
            accentColor={accentColor}
          />
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ecf8e]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="md:hidden border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-xl px-4 py-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150"
        >
          <nav className="flex flex-col space-y-3 text-sm font-medium">
            {sectionLinks.map((l) => (
              <a
                key={l.id}
                href={sectionHref(l.id)}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-zinc-900 text-zinc-300"
              >
                {l.label}
              </a>
            ))}
            <Link
              href="/docs"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-zinc-900 text-zinc-300"
            >
              Documentation
            </Link>
            <Link
              href="/docs#ai-agent"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
            >
              AI Skill Installer
            </Link>
          </nav>

          <div className="pt-3 border-t border-zinc-800 flex flex-col gap-3">
            <a
              href="https://github.com/Kaycee276/cicero"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-10 items-center justify-between rounded-lg border border-zinc-800 px-3 text-xs text-zinc-300 hover:bg-zinc-900"
            >
              <span className="inline-flex items-center gap-2">
                <Github className="h-4 w-4" aria-hidden="true" /> GitHub
              </span>
              <span className="font-mono text-emerald-400">
                {starCount === null ? '…' : starCount.toLocaleString()}
              </span>
            </a>
            <CiceroConnectButton
              variant={variant}
              size="md"
              radius={radius}
              label={label}
              showBalance={showBalance}
              showNetwork={showNetwork}
              showIcon={false}
              accentColor={accentColor}
              className="w-full justify-center"
            />
          </div>
        </div>
      )}
    </header>
  );
};
