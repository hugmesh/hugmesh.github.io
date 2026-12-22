import { DIAGRAM_ICONS } from '../content/diagram-icons';
import { ICONS } from './icons';
import { buildExportBar, buildLegend, decorateKinds, kindRows, legendRows, slug, swapDiagramIcons } from './diagram-tools';
import { DIAGRAM_KIND_OF, DIAGRAM_KINDS } from '../content/diagram-icons';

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

describe('diagram kinds', () => {
  const NS = 'http://www.w3.org/2000/svg';
  function drawing(labels: string[]): SVGSVGElement {
    const svg = document.createElementNS(NS, 'svg');
    svg.id = 'mermaid-spec';
    svg.setAttribute('width', '600');
    svg.setAttribute('height', '400');
    labels.forEach((label, i) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'node default');
      g.setAttribute('transform', `translate(100 ${60 + i * 80})`);
      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('class', 'basic label-container');
      for (const [k, v] of Object.entries({ x: -60, y: -20, width: 120, height: 40 })) rect.setAttribute(k, String(v));
      const fo = document.createElementNS(NS, 'foreignObject');
      const div = document.createElement('div');
      div.innerHTML = label;
      fo.append(div);
      g.append(rect, fo);
      svg.append(g);
    });
    document.body.append(svg);
    return svg;
  }

  it('every icon has a kind, and every kind a style', () => {
    for (const key of Object.keys(DIAGRAM_ICONS)) expect(DIAGRAM_KIND_OF[key]).withContext(key).toBeDefined();
    for (const kind of Object.values(DIAGRAM_KIND_OF)) expect(DIAGRAM_KINDS[kind]).toBeDefined();
  });

  it('tags each box with its kind, from its icon, and styles it inside the SVG', () => {
    const svg = drawing(['🖥️ backend<br>runs the services', '🔑 the keys', '🧩 Chat']);
    swapDiagramIcons(svg);
    const kinds = decorateKinds(svg);
    expect(kinds).toEqual(['device', 'app', 'secret']);
    const nodes = Array.from(svg.querySelectorAll('g.node'));
    expect(nodes[0].classList).toContain('dg-k-device');
    expect(nodes[0].querySelector('.dg-tag text')?.textContent).toBe('DEVICE');
    expect(nodes[1].querySelector('.dg-tag text')?.textContent).toBe('SECRET');
    expect(svg.querySelector('style.dg-kind-style')?.textContent).toContain('#mermaid-spec .dg-k-device');
    svg.remove();
  });

  it('guesses a kind from the name line only, for boxes with no icon', () => {
    const svg = drawing(['Postgres', 'Visibility filter<br>internal: ADMIN only', 'Spring BFF']);
    const kinds = decorateKinds(svg);
    const nodes = Array.from(svg.querySelectorAll('g.node'));
    expect(nodes[0].classList).toContain('dg-k-data');
    expect(nodes[1].classList).not.toContain('dg-k');
    expect(nodes[2].classList).toContain('dg-k-app');
    expect(kinds).toEqual(['app', 'data']);
    svg.remove();
  });

  it('a service noun beats the people or secret word beside it; a client is people', () => {
    const svg = drawing(['Users API', 'Auth service', 'Client', 'Token<br>signed by Keycloak']);
    decorateKinds(svg);
    const k = Array.from(svg.querySelectorAll('g.node')).map((n) => Array.from(n.classList).find((c) => c.startsWith('dg-k-')));
    expect(k).toEqual(['dg-k-app', 'dg-k-app', 'dg-k-people', 'dg-k-secret']);
    svg.remove();
  });

  it('names a box by what comes before the colon, and a browser is the person', () => {
    const svg = drawing(['Group-call SFU: client half dark', 'auth-core: account/session/MFA', '💻 Browser<br>login form', 'Casdoor (IdP)']);
    swapDiagramIcons(svg);
    decorateKinds(svg);
    const k = Array.from(svg.querySelectorAll('g.node')).map((n) => Array.from(n.classList).find((c) => c.startsWith('dg-k-')) ?? 'plain');
    expect(k).toEqual(['plain', 'dg-k-app', 'dg-k-people', 'dg-k-secret']);
    svg.remove();
  });

  it('an icon gives the kind unless the name says better (ArgoCD is an app, node-storage is data)', () => {
    const svg = drawing(['🪄 ArgoCD', '💾 local-path / node-storage', '🪄 First start']);
    swapDiagramIcons(svg);
    decorateKinds(svg);
    const k = Array.from(svg.querySelectorAll('g.node')).map((n) => Array.from(n.classList).find((c) => c.startsWith('dg-k-')));
    expect(k).toEqual(['dg-k-app', 'dg-k-data', 'dg-k-step']);
    svg.remove();
  });

  it('a numbered line is a step, whatever its icon', () => {
    const svg = drawing(['👤 1. Work out who they are', '🔑 2. Swap the cookie', '👤 Someone']);
    swapDiagramIcons(svg);
    decorateKinds(svg);
    const k = Array.from(svg.querySelectorAll('g.node')).map((n) => Array.from(n.classList).find((c) => c.startsWith('dg-k-')));
    expect(k).toEqual(['dg-k-step', 'dg-k-step', 'dg-k-people']);
    svg.remove();
  });

  it('leaves boxes the diagram marks dark or planned alone', () => {
    const svg = drawing(['Workload Console', 'Cassandra']);
    svg.querySelector('g.node')!.classList.add('dark');
    decorateKinds(svg);
    const nodes = Array.from(svg.querySelectorAll('g.node'));
    expect(nodes[0].classList).not.toContain('dg-k');
    expect(nodes[1].classList).toContain('dg-k-data');
    svg.remove();
  });

  it('explains each kind used in the legend', () => {
    const rows = kindRows(['device', 'choice']);
    expect(rows.map((r) => r.text.split(':')[0])).toEqual(['DEVICE', 'CHOICE']);
  });
});
