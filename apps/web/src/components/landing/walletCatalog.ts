export interface LandingWallet {
  id: string;
  name: string;
  mono: string;
  method: string;
  group: 'Browser' | 'Mobile · scan QR' | 'More';
  description: string;
}

/** Display copy for the seven connection paths Cicero supports. */
export const landingWallets: LandingWallet[] = [
  {
    id: 'zucchini',
    name: 'Zucchini',
    mono: 'Z',
    method: 'Extension',
    group: 'Browser',
    description: 'In-browser wallet with one-click approval from the side panel.',
  },
  {
    id: 'noir',
    name: 'Noir',
    mono: 'N',
    method: 'Extension',
    group: 'Browser',
    description: 'Self-custodial privacy extension for Orchard, via zcash_requestAccounts.',
  },
  {
    id: 'zelcore',
    name: 'Zelcore',
    mono: 'Ze',
    method: 'zel: URI',
    group: 'Browser',
    description: 'Multi-asset desktop and extension wallet, connected over the zel: protocol.',
  },
  {
    id: 'zashi',
    name: 'Zashi',
    mono: 'Zs',
    method: 'ZIP-321 QR',
    group: 'Mobile · scan QR',
    description: 'Mobile shielded wallet. Scan a ZIP-321 request and approve on the phone.',
  },
  {
    id: 'ywallet',
    name: 'Ywallet',
    mono: 'Y',
    method: 'ZIP-321 QR',
    group: 'Mobile · scan QR',
    description: 'Shielded wallet for mobile and desktop, through the same ZIP-321 handoff.',
  },
  {
    id: 'viewing-key',
    name: 'Viewing key',
    mono: 'VK',
    method: 'Read-only',
    group: 'More',
    description:
      'Attach a uview or zxviews key for audits and treasury dashboards. It cannot spend.',
  },
  {
    id: 'dev-session',
    name: 'Dev session',
    mono: 'D',
    method: 'Testnet',
    group: 'More',
    description: 'An in-memory burner wallet for testing flows without installing anything.',
  },
];

export const walletGroups = ['Browser', 'Mobile · scan QR', 'More'] as const;
