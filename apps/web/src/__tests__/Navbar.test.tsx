import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { Navbar } from '../components/Navbar';
import { ClientProviders } from '../components/ClientProviders';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('Navbar', () => {
  it('renders brand name and navigation links', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ count: 120 }),
    } as any);

    render(
      <ClientProviders>
        <Navbar />
      </ClientProviders>
    );

    expect(screen.getByText('CICERO')).toBeTruthy();
    const menuTrigger = screen.getByRole('button', { name: /^navigation menu$/i });
    expect(menuTrigger.getAttribute('aria-expanded')).toBe('false');

    fireEvent.mouseEnter(menuTrigger.parentElement!);
    expect(menuTrigger.getAttribute('aria-expanded')).toBe('true');

    expect(screen.getByText('How it works')).toBeTruthy();
    expect(screen.getByText('Wallets')).toBeTruthy();
    expect(screen.getByText('Live demo')).toBeTruthy();
    expect(screen.getByText('Docs')).toBeTruthy();
    expect(screen.queryByText(/v0\.2\.10/i)).toBeNull();

    // At top of page, Connect Wallet stays in the right bar (not inside the dropdown)
    const dropdown = document.getElementById('desktop-nav-dropdown')!;
    expect(within(dropdown).queryByRole('button')).toBeNull();
    expect(screen.getByText('Star')).toBeTruthy();

    // After scrolling, logo, GitHub stars & theme button animate out and Connect Wallet moves into the dropdown
    Object.defineProperty(window, 'scrollY', { value: 120, writable: true, configurable: true });
    fireEvent.scroll(window);

    expect(screen.getByText('CICERO').closest('[aria-hidden="true"]')).toBeTruthy();
    expect(screen.getByText('Star').closest('[aria-hidden="true"]')).toBeTruthy();
    expect(within(dropdown).getByRole('button')).toBeTruthy();

    fireEvent.mouseLeave(menuTrigger.parentElement!);
    expect(menuTrigger.getAttribute('aria-expanded')).toBe('false');

    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });
    fireEvent.scroll(window);
  });

  it('toggles light/dark theme when theme button is clicked', () => {
    render(
      <ClientProviders>
        <Navbar />
      </ClientProviders>
    );

    const themeToggleBtns = screen.getAllByRole('button', { name: /switch to light mode/i });
    expect(themeToggleBtns.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(themeToggleBtns[0]);
  });
});
