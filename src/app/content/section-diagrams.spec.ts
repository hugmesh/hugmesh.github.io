import manifest from '../../../docs.manifest.json';
import { SECTION_DIAGRAMS } from './section-diagrams';
import { SECTION_IDS } from './sections';
import { ICONS } from '../shared/icons';

/**
 * Every section has a diagram, every box in it that links goes to a page that is
 * really published, and every icon exists. A diagram box that 404s is worse than
 * no diagram at all.
 */
describe('section diagrams', () => {
  const published = new Set<string>([
    ...manifest.docs.map((d) => `/${d.section}/${d.slug}`),
    ...SECTION_IDS.map((id) => `/${id}`),
    '/downloads',
    '/board',
  ]);

  it('gives every section a diagram', () => {
    for (const id of SECTION_IDS) {
      expect(SECTION_DIAGRAMS[id]).withContext(id).toBeDefined();
    }
  });

  for (const [id, d] of Object.entries(SECTION_DIAGRAMS)) {
    it(`${id}: links only to published pages, uses only real icons, explains its boxes`, () => {
      expect(d.title.trim().length).withContext('title').toBeGreaterThan(10);
      for (const row of d.rows) {
        expect(row.nodes.length).withContext('row has boxes').toBeGreaterThan(0);
        for (const n of row.nodes) {
          expect(ICONS[n.icon]).withContext(`${id}/${n.label} icon ${n.icon}`).toBeDefined();
          if (n.route) {
            expect(published.has(n.route)).withContext(`${id}/${n.label} -> ${n.route}`).toBeTrue();
          }
        }
      }
    });
  }
});
