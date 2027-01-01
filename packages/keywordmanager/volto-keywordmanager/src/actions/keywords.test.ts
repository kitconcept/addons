import { describe, expect, it } from 'vitest';
import { deleteKeywords, getKeywords, updateKeywords } from './keywords';

describe('keyword actions', () => {
  it('asks for the keywords of an index, sorted', () => {
    const { request } = getKeywords({
      index: 'Creators',
      sortOn: 'keyword',
      sortOrder: 'ascending',
    });

    expect(request.op).toBe('get');
    expect(request.path).toBe(
      '/@keywords?grouped=false&idx=Creators&sort_on=keyword&sort_order=ascending',
    );
  });

  it('merges keywords into a new one', () => {
    const { request } = updateKeywords({
      new_keyword: 'Plone',
      old_keywords: ['plone', 'Plone 6'],
      indexName: 'Subject',
    });

    expect(request).toEqual({
      op: 'patch',
      path: '/@keywords?idx=Subject',
      data: { new_keyword: 'Plone', old_keywords: ['plone', 'Plone 6'] },
    });
  });

  it('deletes keywords from the whole site, or from one page', () => {
    const items = ['plone'];

    expect(deleteKeywords({ items, indexName: 'Subject' }).request.path).toBe(
      '/@keywords?idx=Subject',
    );
    expect(
      deleteKeywords({ items, path: '/news', indexName: 'Subject' }).request
        .path,
    ).toBe('/news/@keywords?idx=Subject');
  });
});
