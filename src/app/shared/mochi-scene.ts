import type { IconName } from './icons';
import { iconSvg } from './diagram-tools';
import { MOCHI_SVG } from './mascot.component';

/**
 * Mochi doing a job that fits the page: a small card with Mochi, a prop that
 * moves in a way that suits the job (a magnifier sweeping, a key turning, a
 * cable plugging in), and a line of what Mochi is up to.
 *
 * Two uses, one builder: each section's intro page shows that section's scene,
 * and a doc page gets one or two scenes between its sections. The activity comes
 * from the doc's own words (backup, chat, video, keys, ...), falling back to its
 * section's scene.
 *
 * "Random" across the site but stable for each page: where a scene lands and
 * which line it says come from a hash of the page's route, so a page does not
 * rearrange itself between visits and nothing jumps while you read.
 */

export type Motion = 'type' | 'sweep' | 'turn' | 'pulse' | 'bounce' | 'flip' | 'plug' | 'wiggle';

export interface MochiScene {
  readonly icon: IconName;
  readonly motion: Motion;
  /** What Mochi says; a page picks one by its hash. */
  readonly says: readonly string[];
}

/** One scene per section intro page, by section id (sections.ts). */
export const SECTION_SCENES: Readonly<Record<string, MochiScene>> = {
  overview: { icon: 'globe', motion: 'sweep', says: ['Mochi is tracing the mesh, so you can see how the pieces fit.', 'Mochi is looking over the whole map before the tour starts.'] },
  tutorials: { icon: 'rocket', motion: 'bounce', says: ['Mochi is counting down to your first mesh. Three, two, one…', 'Mochi has the launch checklist. Take the steps in order.'] },
  studio: { icon: 'monitor', motion: 'type', says: ['Mochi is clicking through the Studio so you do not have to guess.', 'Mochi is filling in the wizard, one step at a time.'] },
  operations: { icon: 'sliders-horizontal', motion: 'turn', says: ['Mochi is tending a running mesh: a dial here, a key there.', 'Mochi is keeping the mesh well-fed and well-backed-up.'] },
  troubleshooting: { icon: 'search', motion: 'sweep', says: ['Mochi is hunting for the cause. Look up your error and follow the trail.', 'Mochi has the magnifier out. Every error has a reason.'] },
  devices: { icon: 'usb', motion: 'plug', says: ['Mochi is plugging in a board to see what it can run.', 'Mochi is checking the hardware list, one device at a time.'] },
  security: { icon: 'shield-check', motion: 'pulse', says: ['Mochi is guarding the keys. Private ones stay private.', 'Mochi is checking the locks, twice.'] },
  architecture: { icon: 'blocks', motion: 'bounce', says: ['Mochi is stacking the pieces to show how they connect.', 'Mochi is drawing the plan before building anything.'] },
  reference: { icon: 'book-open', motion: 'flip', says: ['Mochi is looking it up for you. Every service has a page.', 'Mochi is turning pages to find the one you need.'] },
  games: { icon: 'gamepad-2', motion: 'wiggle', says: ['Mochi is going for the high score.', 'Mochi is warming up. Player two, you are up.'] },
  'developer-guide': { icon: 'hammer', motion: 'type', says: ['Mochi is building a new service from a starter template.', 'Mochi is wiring one more piece into the mesh.'] },
};

/** Fallback when a page's section has no scene of its own. */
const DEFAULT_SCENE: MochiScene = { icon: 'sparkles', motion: 'bounce', says: ['Mochi is reading along with you.'] };

/** Scenes picked from a doc's own title, most specific first. */
const TOPIC_SCENES: readonly { readonly re: RegExp; readonly scene: MochiScene }[] = [
  { re: /backup|restore/i, scene: { icon: 'archive', motion: 'bounce', says: ['Mochi is boxing up a backup. Everything goes in, nothing gets lost.'] } },
  { re: /headscale|tailscale|tailnet|vpn|wireguard|tunnel|network|router|onion|tor\b/i, scene: { icon: 'router', motion: 'pulse', says: ['Mochi is checking every cable, then every tunnel.'] } },
  { re: /key|secret|certificate|\bca\b|vault|password|passphrase|signing/i, scene: { icon: 'key-round', motion: 'turn', says: ['Mochi is polishing a key. Keys stay private.'] } },
  { re: /sign-?in|log-?in|sso|oidc|casdoor|account|identity/i, scene: { icon: 'lock', motion: 'pulse', says: ['Mochi is checking who is at the door before opening it.'] } },
  { re: /matrix|\bchat|messag(e|ing)/i, scene: { icon: 'message-circle', motion: 'wiggle', says: ['Mochi is typing a message. Three dots, then a reply.'] } },
  { re: /forum|mastodon|fediverse|akkoma|social/i, scene: { icon: 'messages-square', motion: 'wiggle', says: ['Mochi is starting a thread, and replying to two others.'] } },
  { re: /wiki/i, scene: { icon: 'book-open', motion: 'flip', says: ['Mochi is writing a wiki page. It stays a draft until an admin publishes it.'] } },
  { re: /video|tube|owncast|livestream|live stream|streaming/i, scene: { icon: 'video', motion: 'pulse', says: ['Mochi is on camera. Only people with a grant may broadcast.'] } },
  { re: /\bgames?\b|chess|tetris/i, scene: { icon: 'gamepad-2', motion: 'wiggle', says: ['Mochi is taking a turn. The other players see the move.'] } },
  { re: /avatar|character|theme|colou?r|palette/i, scene: { icon: 'palette', motion: 'wiggle', says: ['Mochi is trying on a new look.'] } },
  { re: /moderat|ban|report|abuse/i, scene: { icon: 'shield-check', motion: 'pulse', says: ['Mochi is working through the report queue.'] } },
  { re: /monitor|metric|usage|resource|limit|replica/i, scene: { icon: 'gauge', motion: 'sweep', says: ['Mochi is watching the needle.'] } },
  { re: /docker|container|compose/i, scene: { icon: 'container', motion: 'bounce', says: ['Mochi is loading a container. It fits, just.'] } },
  { re: /build|compile|iso|generator|release/i, scene: { icon: 'hammer', motion: 'type', says: ['Mochi is building. Tap, tap, tap.'] } },
  { re: /\btests?\b|e2e|verify/i, scene: { icon: 'flask-conical', motion: 'sweep', says: ['Mochi is running the test and watching the result.'] } },
  { re: /raspberry|\bpi\b|board|usb|flash|stick|device/i, scene: { icon: 'usb', motion: 'plug', says: ['Mochi is plugging in a stick.'] } },
  { re: /download|install/i, scene: { icon: 'download', motion: 'bounce', says: ['Mochi is downloading it. Nearly there.'] } },
  { re: /error|fail|trouble|fix|debug/i, scene: { icon: 'bug', motion: 'sweep', says: ['Mochi has found a bug and is not scared of it.'] } },
  { re: /mail|email|smtp/i, scene: { icon: 'mail', motion: 'bounce', says: ['Mochi is posting a letter.'] } },
  { re: /argocd|gitops|cluster|kubernetes|kind\b/i, scene: { icon: 'boxes', motion: 'turn', says: ['Mochi is nudging the cluster back to what git says.'] } },
  { re: /api|bff|gateway|route|federation/i, scene: { icon: 'network', motion: 'pulse', says: ['Mochi is following a request from the browser to the service.'] } },
];

/** FNV-1a, so a route always hashes to the same number. */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** The scene for a doc: its topic if the title names one, else its section's. */
export function sceneFor(title: string, section: string): MochiScene {
  return TOPIC_SCENES.find((t) => t.re.test(title))?.scene ?? SECTION_SCENES[section] ?? DEFAULT_SCENE;
}

/** One line from a scene, picked by `seed` so the same page says the same thing. */
export function lineOf(scene: MochiScene, seed: number): string {
  return scene.says[seed % scene.says.length];
}

/** The card itself. `doc` is passed so this stays testable and never reaches for globals. */
export function buildScene(doc: Document, scene: MochiScene, says: string): HTMLElement {
  const root = doc.createElement('div');
  root.className = `mochi-scene mochi-${scene.motion}`;
  root.setAttribute('role', 'note');
  root.setAttribute('aria-label', 'Mochi says');
  root.dataset['mochi'] = '';

  const stage = doc.createElement('span');
  stage.className = 'mochi-stage';
  const img = doc.createElement('img');
  img.className = 'mochi-img';
  img.src = MOCHI_SVG;
  img.alt = '';
  img.setAttribute('aria-hidden', 'true');
  img.decoding = 'async';
  img.loading = 'lazy';
  const prop = doc.createElement('span');
  prop.className = 'mochi-prop';
  prop.append(iconSvg(scene.icon, 'mochi-prop-ico'));
  stage.append(img, prop);

  const text = doc.createElement('p');
  text.className = 'mochi-says';
  text.textContent = says;

  root.append(stage, text);
  return root;
}

export interface PlaceOptions {
  readonly route: string;
  readonly title: string;
  readonly section: string;
  readonly minutes: number;
}

/**
 * Put one scene (two on a long page) between a doc's sections. Only on a page with
 * at least three sections, never above the first heading, never twice, never
 * straight after another heading, and never the same words twice on one page.
 * Returns how many it placed.
 */
export function placeAsides(prose: Element, opts: PlaceOptions): number {
  if (prose.querySelector('[data-mochi]')) return 0;
  const doc = prose.ownerDocument;
  const heads = Array.from(prose.querySelectorAll<HTMLElement>(':scope > h2'));
  if (heads.length < 3) return 0;

  // Candidates: every h2 but the first, skipping one that follows another heading.
  const ok = heads.slice(1).filter((h) => !/^H[1-6]$/.test(h.previousElementSibling?.tagName ?? ''));
  if (ok.length === 0) return 0;

  const seed = hash(opts.route);
  const wanted = heads.length >= 7 && ok.length >= 4 && opts.minutes >= 3 ? 2 : 1;
  const first = ok[seed % ok.length];
  const picks = [first];
  if (wanted === 2) {
    const at = ok.indexOf(first);
    const far = ok.filter((_, i) => Math.abs(i - at) >= 3);
    if (far.length) picks.push(far[(seed >>> 3) % far.length]);
  }

  let placed = 0;
  const said = new Set<string>();
  picks.forEach((h, i) => {
    // The first scene is about the doc; a second one is about the section it sits above.
    const heading = h.textContent?.replace(/#/g, '').trim() ?? '';
    const scene = i === 0 ? sceneFor(opts.title, opts.section) : sceneFor(heading, opts.section);
    // Take the first line this page has not already used; none left means no scene.
    const start = seed >>> (i * 5);
    const says = scene.says.map((_, k) => lineOf(scene, start + k)).find((l) => !said.has(l));
    if (!says) return;
    said.add(says);
    h.before(buildScene(doc, scene, says));
    placed++;
  });
  return placed;
}
