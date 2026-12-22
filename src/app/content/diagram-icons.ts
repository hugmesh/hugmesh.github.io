import type { IconName } from '../shared/icons';

/**
 * The icon vocabulary of the mermaid diagrams.
 *
 * A diagram's source (markdown, here or vendored from a code repo) starts a node
 * label with one of these emoji. On GitHub the emoji itself shows, so the source
 * stays readable there. On this site the emoji is swapped for the Lucide icon
 * after mermaid draws the diagram, and the legend under the diagram lists each
 * icon it uses with the meaning below.
 *
 * Keys are written without the U+FE0F variation selector; a source may carry it
 * (GitHub needs it to show some of these as emoji) and matching ignores it.
 * To add one: pick an emoji nobody would read differently, an icon in
 * shared/icons.ts, and a meaning a newcomer understands without the page.
 */
export interface DiagramIcon {
  readonly icon: IconName;
  readonly means: string;
}

export const DIAGRAM_ICONS: Readonly<Record<string, DiagramIcon>> = {
  '💻': { icon: 'laptop', means: 'your own computer' },
  '🖥': { icon: 'server', means: 'a machine in your mesh' },
  '🧰': { icon: 'wrench', means: 'a tool or app you run' },
  '📦': { icon: 'package', means: 'a download, package or built image' },
  '💾': { icon: 'hard-drive', means: 'a disk, SD card or saved file' },
  '🔑': { icon: 'key-round', means: 'keys, passwords and secrets' },
  '🔒': { icon: 'lock', means: 'kept private or encrypted' },
  '🔌': { icon: 'usb', means: 'a USB stick' },
  '⚡': { icon: 'power', means: 'switching on, the first start' },
  '🌐': { icon: 'globe', means: 'the internet or a web address' },
  '🏠': { icon: 'house', means: 'your home network' },
  '☁': { icon: 'cloud', means: 'a cloud or outside service' },
  '🧅': { icon: 'eye-off', means: 'Tor: a private .onion address' },
  '🚪': { icon: 'door-open', means: 'the front door everyone comes in by' },
  '👤': { icon: 'user', means: 'one person or account' },
  '👥': { icon: 'users', means: 'members, a community' },
  '🛡': { icon: 'shield', means: 'security or admin powers' },
  '🗄': { icon: 'database', means: 'stored data' },
  '⚙': { icon: 'settings', means: 'settings you choose' },
  '🐳': { icon: 'container', means: 'Docker containers' },
  '☸': { icon: 'ship-wheel', means: 'the Kubernetes cluster' },
  '🤖': { icon: 'bot', means: 'happens by itself, automatically' },
  // The generator's docs use the wand for this: its org export refuses the robot
  // emoji, which it treats as an AI attribution footer.
  '🪄': { icon: 'wand-sparkles', means: 'happens by itself, automatically' },
  '📡': { icon: 'radio-tower', means: 'DNS: turning names into addresses' },
  '🔗': { icon: 'link', means: 'a connection or tunnel' },
  '✅': { icon: 'circle-check', means: 'a check, or done' },
  '❓': { icon: 'circle-help', means: 'a choice to make' },
  '📜': { icon: 'scroll-text', means: 'a log, file or document' },
  '🧪': { icon: 'flask-conical', means: 'a test' },
  '🏷': { icon: 'tag', means: 'a name, brand or domain' },
  '⌨': { icon: 'terminal', means: 'a command you type' },
  '🔁': { icon: 'refresh-cw', means: 'repeats, or keeps things in step' },
  '↩': { icon: 'undo-2', means: 'undo, roll back' },
  '💬': { icon: 'message-circle', means: 'chat and social' },
  '🧩': { icon: 'blocks', means: 'a service or app on the mesh' },
  '👀': { icon: 'eye', means: 'a preview, a look first' },
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches any vocabulary emoji, with or without U+FE0F after it. */
export const DIAGRAM_ICON_PATTERN = new RegExp(
  `(${Object.keys(DIAGRAM_ICONS)
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join('|')})\\uFE0F?`,
  'gu',
);

/**
 * What kind of thing a box in a diagram is, read from the icon its label starts
 * with. Each kind has its own container styling (diagram-tools.ts, decorateKinds)
 * and a small tab naming it, so a casual reader can tell a machine from an app
 * from a secret at a glance.
 */
export type DiagramKind = 'device' | 'app' | 'secret' | 'people' | 'network' | 'data' | 'step' | 'choice';

export const DIAGRAM_KIND_OF: Readonly<Record<string, DiagramKind>> = {
  '💻': 'device', '🖥': 'device', '🔌': 'device', '💾': 'device',
  '🧰': 'app', '🧩': 'app', '💬': 'app', '🐳': 'app', '☸': 'app',
  '🔑': 'secret', '🔒': 'secret', '🛡': 'secret',
  '👤': 'people', '👥': 'people',
  '🌐': 'network', '🏠': 'network', '☁': 'network', '🧅': 'network', '📡': 'network', '🔗': 'network', '🚪': 'network',
  '📦': 'data', '📜': 'data', '🗄': 'data', '🏷': 'data',
  '⚡': 'step', '⌨': 'step', '🤖': 'step', '🪄': 'step', '🔁': 'step', '↩': 'step', '🧪': 'step',
  '✅': 'step', '👀': 'step', '⚙': 'step',
  '❓': 'choice',
};

export interface DiagramKindStyle {
  /** The word on the box's tab. */
  readonly tag: string;
  /** What the legend says boxes of this kind are. */
  readonly means: string;
  readonly fill: string;
  readonly stroke: string;
  /** SVG stroke-dasharray, or '' for a solid edge. */
  readonly dash: string;
  readonly width: number;
  /** Corner radius: 'pill' rounds the ends fully. */
  readonly radius: number | 'pill';
}

// Every fill keeps the white label text above 10:1; every tab colour carries
// its dark tab text above 7:1.
export const DIAGRAM_KINDS: Readonly<Record<DiagramKind, DiagramKindStyle>> = {
  device: { tag: 'DEVICE', means: 'a real machine you can touch: a computer, a server, a stick or a card', fill: '#13233f', stroke: '#8cc0ff', dash: '', width: 2.6, radius: 3 },
  app: { tag: 'APP', means: 'software: an app or a service running on a machine', fill: '#2a1650', stroke: '#c79bff', dash: '', width: 1.8, radius: 10 },
  secret: { tag: 'SECRET', means: 'something private: keys, passwords, locks, admin powers', fill: '#33270a', stroke: '#fcf434', dash: '5 3', width: 2, radius: 4 },
  people: { tag: 'PEOPLE', means: 'people: you, your members, an account', fill: '#3a1530', stroke: '#ffb3d1', dash: '', width: 2, radius: 'pill' },
  network: { tag: 'NETWORK', means: 'a way across: the internet, a tunnel, an address, a door in', fill: '#0d2a2c', stroke: '#6fe3d6', dash: '8 4', width: 2, radius: 14 },
  data: { tag: 'DATA', means: 'a thing that is stored or handed over: a file, an image, a name', fill: '#221d33', stroke: '#d0b4f5', dash: '2 3', width: 2, radius: 2 },
  step: { tag: 'STEP', means: 'something that happens: a step, a command, an automatic action', fill: '#1d1830', stroke: '#a59cc4', dash: '', width: 1.4, radius: 6 },
  choice: { tag: 'CHOICE', means: 'a question to answer: follow the arrow for your answer', fill: '#2b2410', stroke: '#ffd166', dash: '', width: 2, radius: 0 },
};

/**
 * For diagrams written without icons (the ones vendored from the code repos):
 * a box's kind guessed from its words, first rule that matches wins. Plain
 * labels that match nothing stay plain.
 */
export const DIAGRAM_KIND_WORDS: readonly (readonly [DiagramKind, RegExp])[] = [
  ['data', /\b(db|databases?|postgres(ql)?|redis|cassandra|mongo(db)?|mariadb|mysql|minio|s3|buckets?|storage|cache|kafka|clickhouse|uptrace|queues?|tables?|files?|json|ya?ml|manifests?|bundles?|registry|volumes?|r2dbc|sql|datastores?)\b/i],
  // A service noun wins over the words around it: "Users API" is an app, not
  // people; "Auth service" is an app, not a secret.
  ['app', /\b(apis?|bffs?|services?|endpoints?|controllers?|backend|frontend|ui|shell|remotes?|workers?|modules?|plugins?|add-?ons?|sdk|library|core|tuwunel|matrix|akkoma|mastodon|phpbb|owncast|tube|gitlab|runner|binhost|ollama|coturn|edge-ai|forum|wiki|studio)\b/i],
  ['secret', /\b(idp|casdoor|keycloak|jwts?|tokens?|oauth2?|oidc|secrets?|vault|certs?|certificates?|passwords?|keys?|cookies?|custody)\b/i],
  ['network', /\b(gateways?|ingress|dns|tunnels?|proxy|nginx|traefik|internet|websockets?|cdn|router|tor|onion|headscale|tailscale|vpn|network|https?|cloudflared?)\b/i],
  // The client is the person's side of the conversation: the one who asks.
  ['people', /\b(clients?|users?|players?|members?|admins?|moderators?|person|people|viewers?|authors?)\b/i],
  ['device', /\b(browsers?|pods?|nodes?|servers?|machines?|raspberry|pis?|laptops?|phones?|devices?|vms?)\b/i],
  ['app', /\b(apps?|games?|engine|spring|angular|argo(cd)?|kubernetes|k8s|helm|cluster)\b/i],
];

/** The browser or client is the person's side of the conversation, whatever icon it wears. */
export const DIAGRAM_PERSON_NAMES = /^\s*(your |the |a )?(browser|client)\b/i;

/** The icon on each kind's tab, so a box with no icon of its own still shows one. */
export const DIAGRAM_KIND_ICON: Readonly<Record<DiagramKind, string>> = {
  device: 'server',
  app: 'blocks',
  secret: 'key-round',
  people: 'users',
  network: 'globe',
  data: 'database',
  step: 'refresh-cw',
  choice: 'circle-help',
};
