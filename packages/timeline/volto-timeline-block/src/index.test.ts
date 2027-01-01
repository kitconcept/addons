import { describe, expect, it, vi } from 'vitest';
import applyConfig from './index';

// The block's editor pulls in the whole Volto app, which this test doesn't need.
vi.mock('./components/Timeline/Edit', () => ({ default: () => null }));

describe('applyConfig', () => {
  it('adds the block, and a template to those of the listing block', () => {
    const summary = { id: 'summary', title: 'Summary' };
    const config: any = {
      blocks: { blocksConfig: { listing: { variations: [summary] } } },
    };

    applyConfig(config);

    const { listing, timeline } = config.blocks.blocksConfig;
    expect(timeline.id).toBe('timeline');
    expect(listing.variations[0]).toBe(summary);
    expect(listing.variations[1].id).toBe('timeline');
  });
});
