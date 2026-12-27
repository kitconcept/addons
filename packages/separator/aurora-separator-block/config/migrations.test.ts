import { migrateSeparator } from './migrations';

const separator = (styles?: Record<string, unknown>) =>
  migrateSeparator({ '@type': 'separator', styles });

describe('migrateSeparator', () => {
  it('turns a separator into hr', () => {
    expect(separator()).toEqual([{ type: 'hr', children: [{ text: '' }] }]);
  });

  it('keeps the width, and the alignment of a short line', () => {
    expect(
      separator({ blockWidth: 'narrow', shortLine: true, align: 'center' })[0],
    ).toMatchObject({
      blockWidth: 'narrow',
      lineLength: 'short',
      lineAlign: 'center',
    });
  });

  it('drops the alignment of a full line', () => {
    expect(separator({ align: 'center' })[0]).not.toHaveProperty('lineAlign');
  });

  it('skips other blocks', () => {
    expect(migrateSeparator({ '@type': 'slate' })).toEqual([]);
  });
});
