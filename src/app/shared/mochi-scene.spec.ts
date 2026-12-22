import { SECTIONS } from '../content/sections';
import { SECTION_SCENES, buildScene, hash, lineOf, placeAsides, sceneFor } from './mochi-scene';

function prose(headings: number, opts: { adjacent?: boolean } = {}): HTMLElement {
  const root = document.createElement('div');
  root.className = 'prose';
  for (let i = 0; i < headings; i++) {
    const h = document.createElement('h2');
    h.textContent = `Part ${i + 1}`;
    root.append(h);
    if (!(opts.adjacent && i % 2 === 0)) {
      const p = document.createElement('p');
      p.textContent = 'Some text.';
      root.append(p);
    }
  }
  return root;
}

const OPTS = { route: '/operations/backups', title: 'Backups', section: 'operations', minutes: 6 };

describe('Mochi scenes', () => {
  it('every section has a scene of its own', () => {
    for (const s of SECTIONS) expect(SECTION_SCENES[s.id]).withContext(s.id).toBeDefined();
  });

  it('picks the activity from the title, and falls back to the section', () => {
    expect(sceneFor('Back up and restore', 'operations').icon).toBe('archive');
    expect(sceneFor('Matrix chat rooms', 'operations').icon).toBe('message-circle');
    expect(sceneFor('Something unrelated', 'troubleshooting').icon).toBe('search');
    expect(sceneFor('Something unrelated', 'nowhere').icon).toBe('sparkles');
  });

  it('does not read a scene into everyday words', () => {
    // "go-live" is going public, "look up" is not a makeover, "check" is not a test run.
    expect(sceneFor('The go-live wizard', 'operations').icon).toBe('sliders-horizontal');
    expect(sceneFor('Look up a setting', 'reference').icon).toBe('book-open');
    expect(sceneFor('Check the result', 'tutorials').icon).toBe('rocket');
    expect(sceneFor('Live streaming console', 'reference').icon).toBe('video');
  });

  it('hashes a route the same way every time, and different routes differently', () => {
    expect(hash('/a/b')).toBe(hash('/a/b'));
    expect(hash('/a/b')).not.toBe(hash('/a/c'));
    const s = SECTION_SCENES['overview'];
    expect(lineOf(s, 7)).toBe(lineOf(s, 7));
  });

  it('draws Mochi, a prop and a line, as decoration with a name', () => {
    const el = buildScene(document, SECTION_SCENES['games'], 'Hello');
    expect(el.getAttribute('role')).toBe('note');
    expect(el.classList.contains('mochi-wiggle')).toBeTrue();
    expect(el.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(el.querySelector('.mochi-prop svg')).not.toBeNull();
    expect(el.querySelector('.mochi-says')?.textContent).toBe('Hello');
  });

  it('places one scene in a short page, never above the first heading', () => {
    const root = prose(4);
    expect(placeAsides(root, { ...OPTS, minutes: 1 })).toBe(1);
    const at = Array.from(root.children).findIndex((c) => c.hasAttribute('data-mochi'));
    expect(at).toBeGreaterThan(Array.from(root.children).indexOf(root.querySelector('h2')!));
    expect(root.nextElementSibling).toBeNull();
  });

  it('places two on a long page, apart, and not the same words twice', () => {
    const root = prose(9);
    expect(placeAsides(root, OPTS)).toBe(2);
    const lines = Array.from(root.querySelectorAll('.mochi-says')).map((e) => e.textContent);
    expect(new Set(lines).size).toBe(2);
    const kids = Array.from(root.children);
    const [a, b] = kids.map((c, i) => (c.hasAttribute('data-mochi') ? i : -1)).filter((i) => i >= 0);
    expect(b - a).toBeGreaterThanOrEqual(6);
  });

  it('places nothing on a page with fewer than three sections', () => {
    const root = prose(2);
    expect(placeAsides(root, OPTS)).toBe(0);
    expect(root.querySelector('[data-mochi]')).toBeNull();
  });

  it('is the same on every visit, and does not stack up when run twice', () => {
    const a = prose(6);
    const b = prose(6);
    placeAsides(a, OPTS);
    placeAsides(b, OPTS);
    expect(a.innerHTML).toBe(b.innerHTML);
    expect(placeAsides(a, OPTS)).toBe(0);
    expect(a.querySelectorAll('[data-mochi]').length).toBe(1);
  });

  it('never lands straight after another heading', () => {
    for (const route of ['/a', '/b', '/c', '/d', '/e', '/f', '/g', '/h']) {
      const root = prose(6, { adjacent: true });
      placeAsides(root, { ...OPTS, route });
      const m = root.querySelector('[data-mochi]');
      expect(m?.previousElementSibling?.tagName).withContext(route).not.toBe('H2');
    }
  });
});
