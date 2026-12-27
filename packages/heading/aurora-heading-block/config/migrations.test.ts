import { migrateHeading } from './migrations';

const heading = (data: Record<string, unknown>) =>
  migrateHeading({ '@type': 'heading', heading: 'Services', ...data });

describe('migrateHeading', () => {
  it('keeps the text, the level and the alignment', () => {
    expect(heading({ tag: 'h3', alignment: 'center' })).toEqual([
      { type: 'h3', align: 'center', children: [{ text: 'Services' }] },
    ]);
  });

  it.each([undefined, 'h1', 'script'])('uses h2 for the level %s', (tag) => {
    expect(heading({ tag })[0].type).toBe('h2');
  });

  it('skips empty headings and other blocks', () => {
    expect(heading({ heading: ' ' })).toEqual([]);
    expect(heading({ '@type': 'slate' })).toEqual([]);
  });
});
