import { DIAGRAM_ICONS, DIAGRAM_ICON_PATTERN } from '../content/diagram-icons';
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
  if (svg.querySelector('.node polygon, .node path.label-container[d*="L"]') && svg.querySelector('g.node .question, g.node polygon'))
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
  const legend = buildLegend(legendRows(svg, emoji));
  if (legend) sheet.append(legend);
  scroll.append(sheet);
  figure.append(buildExportBar(sheet, title), scroll);
}
