/**
 * Which platform is the visitor on, and what do we hand them?
 *
 * WHY DETECTION AT ALL. The front door's job is to get someone to a working
 * Studio in one click. Making them read three install sections to find their own
 * is the failure this exists to prevent — so the detected platform LEADS and the
 * others stay one click away, never hidden.
 *
 * DETECTION IS A GUESS, AND IS TREATED AS ONE. Every surface that uses this also
 * renders the other platforms, so a wrong guess costs a click rather than
 * stranding someone. `userAgentData.platform` is the only non-deprecated source
 * and it is Chromium-only; `navigator.platform` is deprecated but still the most
 * reliable signal in Firefox and Safari; the user-agent string is the last
 * resort. We never fingerprint beyond this.
 */
export type PlatformId = 'linux' | 'windows' | 'macos' | 'source';

/** What we can actually offer for a platform today. */
export interface PlatformOffer {
  readonly id: PlatformId;
  /** Shown as the platform's name. */
  readonly name: string;
  /** The packaging, e.g. "Flatpak". */
  readonly badge: string;
  /** One-line description for the secondary cards. */
  readonly short: string;
  /** The pastel this platform is keyed to — a token value, all AAA on --hug-bg-0. */
  readonly accent: string;
  /**
   * True when this platform has a downloadable installer *in principle*.
   * Whether one is actually published is a separate question answered by
   * assets/releases.json at runtime — see `DownloadsComponent`.
   */
  readonly packaged: boolean;
  /** Commands that work today, with no release published. */
  readonly install: readonly string[];
  /** How to check what you downloaded, once there is something to check. */
  readonly verify: string;
  readonly note: string;
}

/**
 * The offers, keyed by platform.
 *
 * `packaged: false` is for platforms with no installer (the from-source card): the
 * generator publishes a Flatpak, a tarball, an MSI and, since 0.6.1, a .dmg for each
 * Mac chip, and everything else runs the same Python from source.
 */
export const PLATFORM_OFFERS: Readonly<Record<PlatformId, PlatformOffer>> = {
  linux: {
    id: 'linux',
    name: 'Linux',
    badge: 'Flatpak',
    short: 'Flatpak · any distribution, x86_64 or ARM64',
    accent: '#caffbf',
    packaged: true,
    install: [
      'flatpak install --user ./hugmesh-studio-<version>-<arch>.flatpak   # <arch>: x86_64 or aarch64',
      'flatpak run org.hugmesh.ImageStudio',
    ],
    verify: 'sha256sum hugmesh-studio-<version>-<arch>.flatpak',
    note:
      'Any distribution with Flatpak and the KDE 6.11 runtime, on x86_64 or ARM64 ' +
      '(aarch64; uname -m prints which). Wayland and X11 both ' +
      'work. It installs for your user, so it needs no root. It carries the ' +
      'hugmesh-generator build scripts it runs, so there is nothing to clone.',
  },
  windows: {
    id: 'windows',
    name: 'Windows',
    badge: 'MSI',
    short: 'MSI · Windows 10 or later',
    accent: '#bde0fe',
    packaged: true,
    install: ['msiexec /i hugmesh-studio-<version>-x64.msi'],
    verify: 'Get-FileHash .\\hugmesh-studio-<version>-x64.msi -Algorithm SHA256',
    note:
      'A per-user install on 64-bit Windows 10 or later, with no administrator ' +
      'rights. Until the MSI is Authenticode-signed, SmartScreen warns the first ' +
      'time you run it; the Downloads page says which builds are. From 0.6.1 it ' +
      'carries the hugmesh-generator build scripts it runs, so there is nothing to clone.',
  },
  macos: {
    id: 'macos',
    name: 'macOS',
    badge: 'DMG',
    short: 'DMG · macOS 13 or later, Apple silicon or Intel',
    accent: '#ffd6a5',
    packaged: true,
    install: [
      'open hugmesh-studio-<version>-macos-<arch>.dmg   # <arch>: arm64 (Apple silicon) or x86_64 (Intel)',
      '# drag HugMesh Image Studio to Applications, open it once, then',
      '# System Settings > Privacy & Security > Open Anyway',
    ],
    verify: 'shasum -a 256 hugmesh-studio-<version>-macos-<arch>.dmg',
    note:
      'macOS 13 or newer, a disk image for Apple silicon (M1 or later) and one for Intel. ' +
      'The app is signed ad hoc and not notarized by Apple, so the first start needs ' +
      'Open Anyway. It carries the hugmesh-generator build scripts it runs, so there ' +
      'is nothing to clone. Building images on a Mac is experimental.',
  },
  source: {
    id: 'source',
    name: 'From source',
    badge: 'Python',
    short: 'Python · anywhere Qt runs',
    accent: '#d0b4f5',
    packaged: false,
    install: [
      'git clone https://github.com/hugmesh/hugmesh-generator',
      'cd hugmesh-generator/studio',
      'python3 -m venv .venv && . .venv/bin/activate',
      'pip install -r requirements.txt',
      './hugmesh-studio            # Windows: hugmesh-studio.bat',
    ],
    verify: 'git log -1 --show-signature',
    note:
      'BSD, and anywhere else Python and Qt run. The installers package ' +
      'this same code — they exist for people who would rather not manage a ' +
      'Python environment.',
  },
};

/** Every platform, in the order the secondary list shows them. */
export const PLATFORM_ORDER: readonly PlatformId[] = ['linux', 'windows', 'macos', 'source'];

/**
 * Best guess at the visitor's platform.
 *
 * Returns `source` when nothing matches, and when there is no `navigator` at
 * all — a prerender or a unit test. That default is deliberate: the from-source
 * path is the one that works on every platform, so an unknown visitor is shown
 * something that will actually run rather than an installer that may not be for
 * them.
 */
export function detectPlatform(
  // `null` is accepted, and is the ONLY way to say "pretend there is no
  // navigator". A default parameter fires on explicit `undefined` too, so
  // detectPlatform(undefined) would substitute the real one and the guard below
  // would be untestable — which is exactly how it shipped until a test caught it.
  nav: Navigator | null | undefined = globalThis.navigator,
): PlatformId {
  if (!nav) return 'source';

  // userAgentData.platform is the only non-deprecated source, but it is
  // Chromium-only, so it is a first choice rather than the only one.
  const hinted = (nav as Navigator & { userAgentData?: { platform?: string } })
    .userAgentData?.platform;
  const haystack = `${hinted ?? ''} ${nav.platform ?? ''} ${nav.userAgent ?? ''}`.toLowerCase();

  // Order matters. "android" contains "linux" in the UA string, and iPadOS
  // reports a Macintosh UA — neither should be handed a desktop installer, so
  // both fall through to the source path below.
  if (/android|iphone|ipad|ipod/.test(haystack)) return 'source';
  if (/win/.test(haystack)) return 'windows';
  if (/mac/.test(haystack)) return 'macos';
  if (/linux|x11|cros|bsd/.test(haystack)) return 'linux';
  return 'source';
}
