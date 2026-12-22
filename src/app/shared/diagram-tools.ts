import { DIAGRAM_ICONS, DIAGRAM_ICON_PATTERN, DIAGRAM_KINDS, DIAGRAM_KIND_OF, DiagramKind, DIAGRAM_KIND_WORDS, DIAGRAM_PERSON_NAMES, DIAGRAM_KIND_ICON } from '../content/diagram-icons';
import { ICONS, type IconName } from './icons';

/**
 * Everything a drawn diagram gets on this site, whoever drew it:
 *
 *  - icons: a vocabulary emoji at the start of a mermaid label becomes the Lucide
 *    icon (content/diagram-icons.ts), drawn as inline SVG so it survives export;
 *  - a legend: every icon the diagram uses, and every kind of line and shape;
 *  - an export bar: copy as PNG, save as PNG or SVG, open as an image.
 *
 * The export renders the diagram *with* its legend and title on a solid
 * background, at its natural size and twice the pixel density, with the fonts
 * embedded, so the image reads on its own: pasted into a chat, opened in another
 * browser or printed.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
/** The site's darkest glass, so an exported image is never transparent-on-white. */
const EXPORT_BG = '#17122a';

/** An inline Lucide icon element (svg), coloured by currentColor. */
export function iconSvg(name: IconName, className = 'dg-ico'): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', className);
  // The markup is the static Lucide set in icons.ts, never user input.
  svg.innerHTML = ICONS[name].replace(/>\s+</g, '><');
  return svg;
}

/**
 * Replace vocabulary emoji inside a rendered mermaid diagram's HTML labels with
 * icons. Returns the emoji keys found, in order of first appearance. A label
 * drawn as SVG text (sequence-diagram actors) keeps its emoji: an <svg> cannot
 * sit inside <text>; the legend still lists it.
 */
export function swapDiagramIcons(root: Element): string[] {
  const found: string[] = [];
  const note = (key: string) => {
    if (!found.includes(key)) found.push(key);
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.push(n as Text);
  for (const text of texts) {
    const value = text.data;
    DIAGRAM_ICON_PATTERN.lastIndex = 0;
    if (!DIAGRAM_ICON_PATTERN.test(value)) continue;
    const inSvgText = text.parentElement?.closest('text') != null;
    DIAGRAM_ICON_PATTERN.lastIndex = 0;
    if (inSvgText) {
      for (const m of value.matchAll(DIAGRAM_ICON_PATTERN)) note(m[1]);
      continue;
    }
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of value.matchAll(DIAGRAM_ICON_PATTERN)) {
      const key = m[1];
      note(key);
      if (m.index! > last) frag.append(value.slice(last, m.index));
      const ico = iconSvg(DIAGRAM_ICONS[key].icon, 'dg-ico');
      ico.setAttribute('data-emoji', key);
      frag.append(ico);
      last = m.index! + m[0].length;
    }
    // Mermaid sized the label for the emoji and the space after it. The icon
    // plus its margin takes that room, so the space goes (or the last letter
    // of a one-line label is clipped).
    frag.append(value.slice(last).replace(/^\s+/, ''));
    text.replaceWith(frag);
  }
  return found;
}

const KIND_ORDER: readonly DiagramKind[] = ['device', 'app', 'secret', 'people', 'network', 'data', 'step', 'choice'];

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function leadingEmoji(text: string | null): string | null {
  DIAGRAM_ICON_PATTERN.lastIndex = 0;
  const m = DIAGRAM_ICON_PATTERN.exec((text ?? '').trimStart());
  return m && m.index === 0 ? m[1] : null;
}

/** A box's name: the first line of its label (the lines under it describe it,
 *  and words there, like "admin only", say nothing about what the box is). */
function firstLine(holder: Element): string {
  const label = holder.querySelector('foreignObject div, foreignObject span, text');
  if (!label) return holder.textContent ?? '';
  if (label.tagName.toLowerCase() === 'text') {
    const first = label.querySelector('tspan');
    return (first ?? label).textContent ?? '';
  }
  const tmp = document.createElement('div');
  tmp.innerHTML = label.innerHTML.split(/<br\s*\/?>/i)[0];
  return tmp.textContent ?? '';
}

/** A box's name: the label up to its first ":", "(", ",", "+" or dash, since what
 *  follows describes the box and says nothing about what it is ("Group-call SFU:
 *  client half dark" is not a client). */
function nameOf(line: string): string {
  return line.split(/[:(,+]| [-—–] /)[0].trim();
}

/**
 * A box's kind from its icon, unless its name says better: the "happens by itself"
 * wand on ArgoCD is still an app, and a disk icon on "node-storage" is still data.
 */
function kindFromIcon(emoji: string, name: string): DiagramKind | undefined {
  const byIcon = DIAGRAM_KIND_OF[emoji];
  // Only a short name names a thing ("ArgoCD"); "Forward to the service" is a step.
  const byName = name.trim().split(/\s+/).length <= 3 ? guessKind(name, null) : undefined;
  if (byIcon === 'step' && byName) return byName;
  if (emoji === '💾' && byName === 'data') return 'data';
  return byIcon;
}

/** "1. Swap the cookie": a numbered line is a step in a process, whatever its icon. */
const NUMBERED_STEP = /^\d+[.)]\s/;

/** A label with its leading icon emoji taken off. */
function plainName(line: string): string {
  DIAGRAM_ICON_PATTERN.lastIndex = 0;
  return line.trimStart().replace(DIAGRAM_ICON_PATTERN, '').trimStart();
}

/** A box with no icon: its kind from its shape (a cylinder is stored data) or words. */
function guessKind(text: string | null, shape: Element | null): DiagramKind | undefined {
  if (shape instanceof SVGPathElement && /[aA]/.test(shape.getAttribute('d') ?? '') && shape.classList.contains('label-container')) return 'data';
  const t = nameOf(text ?? '').replace(/[-_]/g, ' ');
  for (const [kind, re] of DIAGRAM_KIND_WORDS) if (re.test(t)) return kind;
  return undefined;
}

/** The small tab on a box's top edge that names its kind. */
function kindTab(kind: DiagramKind, x: number, y: number, centred: boolean): SVGGElement {
  const k = DIAGRAM_KINDS[kind];
  const w = Math.round(k.tag.length * 6.3 + 23);
  const g = svgEl('g', { class: 'dg-tag', transform: `translate(${(centred ? x - w / 2 : x).toFixed(1)} ${(y - 7).toFixed(1)})` });
  const ico = iconSvg(DIAGRAM_KIND_ICON[kind] as IconName, 'dg-tag-ico');
  for (const [a, v] of Object.entries({ x: 3, y: 2, width: 10, height: 10 })) ico.setAttribute(a, String(v));
  g.append(
    svgEl('rect', { class: 'dg-tag-bg', width: w, height: 14, rx: 3, fill: k.stroke }),
    ico,
    Object.assign(svgEl('text', { x: 15 + (w - 15) / 2, y: 10.2, 'text-anchor': 'middle', fill: '#120c20' }), { textContent: k.tag }),
  );
  return g;
}

/** Extra drawing inside a box that says what it is: a bezel for a device, window
 *  buttons for an app, a folded corner for data. Drawn under the label. */
function kindDetail(kind: DiagramKind, x: number, y: number, w: number, h: number): SVGElement | null {
  const c = DIAGRAM_KINDS[kind].stroke;
  if (kind === 'device') {
    return svgEl('rect', { class: 'dg-detail', x: x + 4, y: y + 4, width: Math.max(0, w - 8), height: Math.max(0, h - 8), rx: 2, fill: 'none', stroke: c, 'stroke-opacity': 0.35, 'stroke-width': 1 });
  }
  if (kind === 'app') {
    const g = svgEl('g', { class: 'dg-detail', fill: c, 'fill-opacity': 0.75 });
    for (let i = 0; i < 3; i++) g.append(svgEl('circle', { cx: x + w - 9 - i * 6.5, cy: y + 8, r: 1.9 }));
    return g;
  }
  if (kind === 'data') {
    const f = Math.min(12, h / 3);
    return svgEl('path', { class: 'dg-detail', d: `M${x + w - f} ${y} L${x + w} ${y + f} L${x + w - f} ${y + f} Z`, fill: c, 'fill-opacity': 0.55 });
  }
  return null;
}

/**
 * Gives every box a kind, read from the icon its label starts with (or a diamond's
 * shape: a choice), and styles its container to match: colour, edge, corners, a
 * tab naming the kind and a small detail. The styles live in a <style> inside the
 * SVG, so an exported copy keeps them. Returns the kinds used, for the legend.
 */
export function decorateKinds(svg: SVGSVGElement): DiagramKind[] {
  const used = new Set<DiagramKind>();
  const id = svg.id;
  if (!id) return [];

  // Flowcharts.
  for (const node of Array.from(svg.querySelectorAll<SVGGElement>('g.node'))) {
    const emoji = node.querySelector('.dg-ico[data-emoji]')?.getAttribute('data-emoji') ?? leadingEmoji(node.textContent);
    const diamond = node.querySelector(':scope > polygon, :scope > g > polygon') != null;
    const shape = node.querySelector<SVGGraphicsElement>(':scope > rect, :scope > polygon, :scope > path, :scope > g > rect, :scope > g > polygon, :scope > g > path');
    // Boxes the diagram marks as shipped-dark or planned keep that styling: they
    // are features and states, not components.
    if (node.classList.contains('dark') || node.classList.contains('planned')) continue;
    const name = firstLine(node);
    const kind: DiagramKind | undefined = diamond
      ? 'choice'
      : NUMBERED_STEP.test(plainName(name))
        ? 'step'
        : DIAGRAM_PERSON_NAMES.test(plainName(name))
        ? 'people'
        : emoji
          ? kindFromIcon(emoji, plainName(name))
          : guessKind(name, shape);
    if (!kind || !shape) continue;
    used.add(kind);
    node.classList.add('dg-k', `dg-k-${kind}`);
    const raw = shape.getBBox();
    // Mermaid draws a diamond as a polygon moved by its own transform, which
    // getBBox leaves out.
    const tf = shape.transform?.baseVal?.numberOfItems ? shape.transform.baseVal.consolidate()?.matrix : null;
    const bb = tf ? new DOMRect(raw.x + tf.e, raw.y + tf.f, raw.width, raw.height) : raw;
    if (shape instanceof SVGRectElement) {
      const r = DIAGRAM_KINDS[kind].radius;
      const rr = r === 'pill' ? bb.height / 2 : r;
      shape.setAttribute('rx', String(rr));
      shape.setAttribute('ry', String(rr));
    }
    const detail = kindDetail(kind, bb.x, bb.y, bb.width, bb.height);
    if (detail) shape.after(detail);
    node.append(kindTab(kind, diamond ? bb.x + bb.width / 2 : bb.x + 9, diamond ? bb.y + Math.min(26, bb.height * 0.2) : bb.y, diamond));
  }

  // Sequence diagrams: the participant boxes, top and bottom.
  for (const rect of Array.from(svg.querySelectorAll<SVGRectElement>('rect.actor'))) {
    const holder = rect.parentElement;
    const label = holder?.querySelector('text');
    const emoji = leadingEmoji(label?.textContent ?? null);
    const name = holder ? firstLine(holder) : '';
    const kind = DIAGRAM_PERSON_NAMES.test(plainName(name))
      ? 'people'
      : emoji
        ? kindFromIcon(emoji, plainName(name))
        : guessKind(name, null);
    if (!holder || !kind) continue;
    used.add(kind);
    holder.classList.add('dg-k', `dg-k-${kind}`);
    const bb = rect.getBBox();
    const r = DIAGRAM_KINDS[kind].radius;
    const rr = r === 'pill' ? Math.min(bb.height / 2, 18) : r;
    rect.setAttribute('rx', String(rr));
    rect.setAttribute('ry', String(rr));
    const detail = kindDetail(kind, bb.x, bb.y, bb.width, bb.height);
    if (detail) rect.after(detail);
    holder.append(kindTab(kind, bb.x + 9, bb.y, false));
  }

  const rules = [
    `#${id} .dg-tag text{font-family:Manrope,Arial,Helvetica,sans-serif;font-size:8.5px;font-weight:800;letter-spacing:.09em}`,
    `#${id} .dg-tag,#${id} .dg-detail{pointer-events:none}`,
    // Mermaid styles every path and rect inside a node; the tab's icon is drawn
    // dark on the tab, whatever the theme says.
    `#${id} .dg-tag-ico,#${id} .dg-tag-ico *{fill:none!important;stroke:#120c20!important;stroke-width:2.4px!important;stroke-dasharray:none!important;filter:none!important}`,
    `#${id} g.cluster:not(.dark):not(.planned)>rect{fill:rgba(208,180,245,.05)!important;stroke:rgba(208,180,245,.5)!important;stroke-dasharray:10 5}`,
    `#${id} g.cluster>rect{rx:14px;ry:14px}`,
    `#${id} g.cluster.dark>rect{fill:rgba(68,170,119,.07)!important;stroke:#4a7!important;stroke-width:2px!important;stroke-dasharray:3 4!important}`,
    `#${id} g.cluster.planned>rect{fill:rgba(165,156,196,.06)!important;stroke:#a59cc4!important;stroke-width:2px!important;stroke-dasharray:7 5!important}`,
  ];
  for (const kind of used) {
    const k = DIAGRAM_KINDS[kind];
    const sel = [
      `#${id} .dg-k-${kind}>rect:not(.dg-detail)`,
      `#${id} .dg-k-${kind}>polygon`,
      `#${id} .dg-k-${kind}>path.label-container`,
      `#${id} .dg-k-${kind}>g:not(.dg-tag):not(.dg-detail)>rect`,
      `#${id} .dg-k-${kind}>g:not(.dg-tag):not(.dg-detail)>polygon`,
      `#${id} .dg-k-${kind} rect.actor`,
    ].join(',');
    // Mermaid's own sheet styles every rect and path in a node, and CSS beats the
    // attributes set on the tab and details, so they are styled here too.
    rules.push(
      `#${id} .dg-k-${kind} .dg-tag-bg{fill:${k.stroke}!important;stroke:none!important;filter:none}` +
        `#${id} .dg-k-${kind} .dg-tag text{fill:#120c20!important;stroke:none!important}` +
        `#${id} .dg-k-${kind} rect.dg-detail{fill:none!important;stroke:${k.stroke}!important;stroke-opacity:.35;stroke-width:1px!important;stroke-dasharray:none!important}` +
        `#${id} .dg-k-${kind} .dg-detail circle,#${id} .dg-k-${kind} path.dg-detail{fill:${k.stroke}!important;stroke:none!important}`,
    );
    rules.push(
      `${sel}{fill:${k.fill}!important;stroke:${k.stroke}!important;stroke-width:${k.width}px!important;` +
        `stroke-dasharray:${k.dash || 'none'}!important;filter:drop-shadow(0 2px 0 rgba(8,4,20,.55))}`,
    );
  }
  const style = svgEl('style', { class: 'dg-kind-style' });
  style.textContent = rules.join('');
  svg.append(style);
  return KIND_ORDER.filter((k) => used.has(k));
}

function kindSwatch(kind: DiagramKind): SVGSVGElement {
  const k = DIAGRAM_KINDS[kind];
  const svg = svgEl('svg', { viewBox: '0 0 40 24', class: 'dg-kind', 'aria-hidden': 'true' });
  const r = k.radius === 'pill' ? 9 : Math.min(Number(k.radius), 8);
  const shape =
    kind === 'choice'
      ? svgEl('polygon', { points: '20,3 37,13 20,23 3,13' })
      : svgEl('rect', { x: 2, y: 5, width: 36, height: 17, rx: r });
  shape.setAttribute('fill', k.fill);
  shape.setAttribute('stroke', k.stroke);
  shape.setAttribute('stroke-width', String(Math.min(k.width, 2.2)));
  if (k.dash) shape.setAttribute('stroke-dasharray', k.dash);
  svg.append(shape);
  if (kind !== 'choice') svg.append(svgEl('rect', { x: 6, y: 1, width: 16, height: 6, rx: 1.5, fill: k.stroke }));
  return svg;
}

/** Legend rows for the kinds of box a diagram uses. */
export function kindRows(kinds: readonly DiagramKind[]): LegendRow[] {
  return kinds.map((kind) => ({
    swatch: kindSwatch(kind),
    text: `${DIAGRAM_KINDS[kind].tag}: ${DIAGRAM_KINDS[kind].means}`,
  }));
}

interface LegendRow {
  readonly swatch: Element;
  readonly text: string;
}

function lineSwatch(kind: 'solid' | 'dotted' | 'thick'): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 40 12');
  svg.setAttribute('class', 'dg-line');
  svg.setAttribute('aria-hidden', 'true');
  const width = kind === 'thick' ? 3.5 : 2;
  const dash = kind === 'dotted' ? ' stroke-dasharray="3 3"' : '';
  svg.innerHTML =
    `<line x1="2" y1="6" x2="31" y2="6" stroke="currentColor" stroke-width="${width}"${dash}/>` +
    '<path d="M30 2 L38 6 L30 10 z" fill="currentColor"/>';
  return svg;
}

function shapeSwatch(kind: 'diamond' | 'group' | 'actor'): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'dg-shape');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML =
    kind === 'diamond'
      ? '<path d="M12 2 L22 12 L12 22 L2 12 z" fill="none" stroke="currentColor" stroke-width="2"/>'
      : kind === 'group'
        ? '<rect x="2" y="4" width="20" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2"/>'
        : '<rect x="3" y="2" width="18" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><line x1="12" y1="9" x2="12" y2="22" stroke="currentColor" stroke-width="2" stroke-dasharray="2 2"/>';
  return svg;
}

/** The legend rows for a drawn mermaid diagram: icons first, then lines and shapes. */
export function legendRows(svg: SVGSVGElement, emoji: readonly string[]): LegendRow[] {
  const rows: LegendRow[] = emoji.map((key) => ({
    swatch: iconSvg(DIAGRAM_ICONS[key].icon, 'dg-ico'),
    text: DIAGRAM_ICONS[key].means,
  }));
  const type = svg.getAttribute('aria-roledescription') ?? '';
  if (type.startsWith('sequence')) {
    rows.push({ swatch: shapeSwatch('actor'), text: 'a box with a line down: one part, over time' });
    rows.push({ swatch: lineSwatch('solid'), text: 'an arrow: one part asks or tells another; read top to bottom' });
    if (svg.querySelector('.messageLine1')) rows.push({ swatch: lineSwatch('dotted'), text: 'a dotted arrow: the answer coming back' });
    return rows;
  }
  const edges = Array.from(svg.querySelectorAll('path.flowchart-link, .edgePaths path'));
  const has = (cls: string) => edges.some((e) => e.classList.contains(cls));
  if (edges.length) {
    if (edges.some((e) => !e.classList.contains('edge-pattern-dotted') && !e.classList.contains('edge-thickness-thick')))
      rows.push({ swatch: lineSwatch('solid'), text: 'an arrow: leads to the next step' });
    if (has('edge-pattern-dotted')) rows.push({ swatch: lineSwatch('dotted'), text: 'a dotted arrow: optional, or later' });
    if (has('edge-thickness-thick')) rows.push({ swatch: lineSwatch('thick'), text: 'a thick arrow: the main path' });
  }
  if (!svg.querySelector('.dg-k-choice') && svg.querySelector('.node polygon, .node path.label-container[d*="L"]') && svg.querySelector('g.node .question, g.node polygon'))
    rows.push({ swatch: shapeSwatch('diamond'), text: 'a diamond: a choice; follow the arrow for your answer' });
  if (svg.querySelector('g.cluster')) rows.push({ swatch: shapeSwatch('group'), text: 'a big box: steps that belong to one stage' });
  return rows;
}

export function buildLegend(rows: readonly LegendRow[]): HTMLElement | null {
  if (rows.length === 0) return null;
  const box = document.createElement('div');
  box.className = 'dg-legend';
  const head = document.createElement('p');
  head.className = 'dg-legend-title';
  head.textContent = 'Key';
  const list = document.createElement('ul');
  for (const row of rows) {
    const li = document.createElement('li');
    const sw = document.createElement('span');
    sw.className = 'dg-swatch';
    sw.append(row.swatch);
    const t = document.createElement('span');
    t.textContent = row.text;
    li.append(sw, t);
    list.append(li);
  }
  box.append(head, list);
  return box;
}

/** A file-name-safe slug: "How it works: stage 2" -> "how-it-works-stage-2". */
export function slug(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'diagram'
  );
}

type Render = 'png' | 'svg';

let fontCssPromise: Promise<string> | undefined;

/**
 * @font-face rules for Manrope (the diagrams' label font) with the font files
 * inlined, so an exported image draws its labels in the font they were measured
 * in. Read from the page's own Google Fonts stylesheet (CORS-enabled); latin
 * subset only. Empty if anything fails: the image then falls back to Arial.
 */
function manropeCss(): Promise<string> {
  fontCssPromise ??= (async () => {
    try {
      // The production build inlines the Google Fonts stylesheet, so the rules
      // are read from the page; a sheet whose rules are not readable is skipped.
      const faces: CSSFontFaceRule[] = [];
      for (const sheet of Array.from(document.styleSheets)) {
        let rules: CSSRuleList;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const r of Array.from(rules)) {
          if (!(r instanceof CSSFontFaceRule)) continue;
          const family = r.style.getPropertyValue('font-family');
          const range = r.style.getPropertyValue('unicode-range');
          if (/manrope/i.test(family) && /U\+0+-F{2}\b|U\+0000-00FF/i.test(range)) faces.push(r);
        }
      }
      const out: string[] = [];
      for (const r of faces) {
        const url = /url\(["']?([^"')]+)["']?\)/.exec(r.style.getPropertyValue('src'))?.[1];
        if (!url) continue;
        const buf = new Uint8Array(await (await fetch(new URL(url, document.baseURI))).arrayBuffer());
        let bin = '';
        for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
        out.push(
          `@font-face{font-family:Manrope;font-style:normal;font-weight:${r.style.getPropertyValue('font-weight') || '400'};` +
            `src:url(data:font/woff2;base64,${btoa(bin)}) format("woff2");}`,
        );
      }
      return out.join('\n');
    } catch {
      return '';
    }
  })();
  return fontCssPromise;
}

/**
 * A drawn mermaid diagram as one standalone SVG document: its own styles, the
 * site rules that shape its labels and icons, and the font, all inside it.
 */
export async function standaloneSvg(svg: SVGSVGElement): Promise<string> {
  const box = svg.getBoundingClientRect();
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('xmlns', SVG_NS);
  copy.setAttribute('width', String(Math.ceil(box.width)));
  copy.setAttribute('height', String(Math.ceil(box.height)));
  copy.removeAttribute('style');
  const style = document.createElementNS(SVG_NS, 'style');
  style.textContent =
    (await manropeCss()) +
    `svg{font-family:Manrope,Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5}` +
    `foreignObject div,foreignObject span,foreignObject p{font-family:Manrope,Arial,Helvetica,sans-serif}` +
    `.dg-ico{width:1.1em;height:1.1em;margin-right:.3em;vertical-align:-.2em;color:#fcf434;display:inline}`;
  copy.insertBefore(style, copy.firstChild);
  return new XMLSerializer().serializeToString(copy);
}

/**
 * What html-to-image is given. A sheet holding a mermaid drawing is copied
 * off-screen with the drawing swapped for an <img> of its standalone SVG:
 * html-to-image mis-draws mermaid's HTML labels (text lost, icons blown up),
 * and an image it copies exactly.
 */
async function exportable(sheet: HTMLElement): Promise<{ node: HTMLElement; done: () => void }> {
  const svg = sheet.querySelector<SVGSVGElement>('pre.mermaid svg');
  if (!svg) return { node: sheet, done: () => {} };
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(await standaloneSvg(svg))}`;
  const img = new Image();
  img.src = url;
  await img.decode();
  const box = svg.getBoundingClientRect();
  img.width = Math.ceil(box.width);
  img.height = Math.ceil(box.height);
  const holder = document.createElement('div');
  holder.className = 'prose';
  holder.style.cssText = 'position:fixed;left:-100000px;top:0;';
  const clone = sheet.cloneNode(true) as HTMLElement;
  clone.querySelector('pre.mermaid svg')!.replaceWith(img);
  holder.append(clone);
  document.body.append(holder);
  return { node: clone, done: () => holder.remove() };
}

async function render(sheet: HTMLElement, as: 'png'): Promise<Blob>;
async function render(sheet: HTMLElement, as: 'svg'): Promise<string>;
async function render(live: HTMLElement, as: Render): Promise<Blob | string> {
  const lib = await import('html-to-image');
  const { node: sheet, done } = await exportable(live);
  try {
    return await draw(lib, sheet, as);
  } finally {
    done();
  }
}

async function draw(lib: typeof import('html-to-image'), sheet: HTMLElement, as: Render): Promise<Blob | string> {
  // Natural size: a wide diagram that scrolls on the page is exported whole.
  const width = Math.ceil(sheet.scrollWidth);
  const height = Math.ceil(sheet.scrollHeight);
  const options = {
    backgroundColor: EXPORT_BG,
    width,
    height,
    pixelRatio: 2,
    cacheBust: false,
    style: { margin: '0', maxWidth: 'none', overflow: 'visible' },
    filter: (n: HTMLElement) => !(n.classList && n.classList.contains('dg-bar')),
  };
  if (as === 'svg') return lib.toSvg(sheet, options);
  const blob = await lib.toBlob(sheet, options);
  if (!blob) throw new Error('the browser returned no image');
  return blob;
}

function save(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function svgDataUrlToBlob(dataUrl: string): Blob {
  const comma = dataUrl.indexOf(',');
  return new Blob([decodeURIComponent(dataUrl.slice(comma + 1))], { type: 'image/svg+xml' });
}

/**
 * The export bar for one diagram. `sheet` is the element rendered: it should hold
 * the title, the drawing and the legend, and size to its content.
 */
export function buildExportBar(sheet: HTMLElement, name: string): HTMLElement {
  const bar = document.createElement('div');
  bar.className = 'dg-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Diagram image');
  const status = document.createElement('span');
  status.className = 'dg-status';
  status.setAttribute('role', 'status');
  const file = `hugmesh-${slug(name)}`;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const say = (msg: string) => {
    status.textContent = msg;
    clearTimeout(timer);
    timer = setTimeout(() => (status.textContent = ''), 4000);
  };

  const button = (icon: IconName, label: string, run: () => Promise<string>) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dg-btn';
    b.append(iconSvg(icon, 'dg-btn-ico'), document.createTextNode(label));
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        say(await run());
      } catch (err) {
        say(`That did not work: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        b.disabled = false;
      }
    });
    bar.append(b);
  };

  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    button('copy', 'Copy image', async () => {
      // The promise goes straight into the ClipboardItem so Safari keeps the
      // click's permission while the image renders.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': render(sheet, 'png') })]);
      return 'Copied. Paste it anywhere that takes images.';
    });
  }
  button('image-down', 'Save PNG', async () => {
    save(await render(sheet, 'png'), `${file}.png`);
    return `Saved ${file}.png`;
  });
  button('file-image', 'Save SVG', async () => {
    save(svgDataUrlToBlob(await render(sheet, 'svg')), `${file}.svg`);
    return `Saved ${file}.svg`;
  });
  button('external-link', 'Open image', async () => {
    // Open the tab inside the click, or a pop-up blocker stops it; fill it after.
    const tab = window.open('', '_blank');
    if (!tab) throw new Error('the browser blocked the new tab');
    tab.document.title = `${name} (HugMesh diagram)`;
    tab.document.body.style.cssText = `margin:0;background:${EXPORT_BG};color:#e8e4f7;font:16px system-ui,sans-serif`;
    tab.document.body.textContent = 'Drawing the image…';
    try {
      const url = URL.createObjectURL(await render(sheet, 'png'));
      tab.location.href = url;
    } catch (err) {
      tab.close();
      throw err;
    }
    return 'Opened in a new tab. Right-click it to copy or save.';
  });
  bar.append(status);
  return bar;
}

/**
 * Wrap a drawn mermaid diagram: icons, legend, a title for the export, and the
 * bar. `title` names the diagram (the nearest heading), used for the image's
 * caption and file name.
 */
export function enhanceMermaid(pre: HTMLElement, title: string): void {
  const svg = pre.querySelector('svg');
  if (!svg || pre.closest('.dg-figure')) return;
  const emoji = swapDiagramIcons(svg);
  const kinds = decorateKinds(svg as SVGSVGElement);

  const figure = document.createElement('figure');
  figure.className = 'dg-figure';
  const scroll = document.createElement('div');
  scroll.className = 'dg-scroll';
  scroll.tabIndex = 0;
  scroll.setAttribute('role', 'region');
  scroll.setAttribute('aria-label', `${title}: diagram (scrolls sideways when wide)`);
  const sheet = document.createElement('div');
  sheet.className = 'dg-sheet';
  const caption = document.createElement('p');
  caption.className = 'dg-caption';
  caption.textContent = title;

  pre.replaceWith(figure);
  sheet.append(caption, pre);
  const legend = buildLegend([...kindRows(kinds), ...legendRows(svg as SVGSVGElement, emoji)]);
  if (legend) sheet.append(legend);
  scroll.append(sheet);
  figure.append(buildExportBar(sheet, title), scroll);
}
