import { DIAGRAM_ICONS } from '../content/diagram-icons';
import { ICONS } from './icons';
import { buildExportBar, buildLegend, legendRows, slug, swapDiagramIcons } from './diagram-tools';

describe('diagram-tools', () => {
  it('every vocabulary emoji names an icon that exists', () => {
    for (const [emoji, d] of Object.entries(DIAGRAM_ICONS)) {
      expect(ICONS[d.icon]).withContext(emoji).toBeTruthy();
      expect(d.means.length).withContext(emoji).toBeGreaterThan(3);
    }
  });

  it('swaps a label emoji (with or without U+FE0F) for its icon and reports it', () => {
    const host = document.createElement('div');
    host.innerHTML = '<span class="nodeLabel">🖥\uFE0F pki node</span><span>🔑 keys and 🔑 again</span>';
    const found = swapDiagramIcons(host);
    expect(found).toEqual(['🖥', '🔑']);
    expect(host.querySelectorAll('svg.dg-ico').length).toBe(3);
    expect(host.textContent).not.toContain('🖥');
    expect(host.querySelector('span')!.textContent).toBe('pki node');
  });

  it('leaves emoji in SVG <text> (an svg cannot nest there) but still reports it', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = '<text>💻 Your browser</text>';
    expect(swapDiagramIcons(svg)).toEqual(['💻']);
    expect(svg.querySelector('text')!.textContent).toContain('💻');
  });

  it('builds a legend from the icons used and the kinds of line drawn', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-roledescription', 'flowchart-v2');
    svg.innerHTML =
      '<path class="flowchart-link"/><path class="flowchart-link edge-pattern-dotted"/><g class="cluster"></g>';
    const legend = buildLegend(legendRows(svg, ['🔌']))!;
    const items = Array.from(legend.querySelectorAll('li')).map((li) => li.textContent!.trim());
    expect(items[0]).toBe('a USB stick');
    expect(items).toContain('an arrow: leads to the next step');
    expect(items).toContain('a dotted arrow: optional, or later');
    expect(items).toContain('a big box: steps that belong to one stage');
  });

  it('has no legend when there is nothing to explain', () => {
    expect(buildLegend([])).toBeNull();
  });

  it('makes safe file names', () => {
    expect(slug('How it works: Stage 2 — keys!')).toBe('how-it-works-stage-2-keys');
    expect(slug('***')).toBe('diagram');
  });

  it('offers save, open and (where supported) copy', () => {
    const sheet = document.createElement('div');
    const bar = buildExportBar(sheet, 'Test');
    const labels = Array.from(bar.querySelectorAll('button')).map((b) => b.textContent!.trim());
    expect(labels).toEqual(jasmine.arrayContaining(['Save PNG', 'Save SVG', 'Open image']));
    expect(bar.getAttribute('role')).toBe('group');
    expect(bar.querySelector('[role=status]')).not.toBeNull();
  });
});
