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
