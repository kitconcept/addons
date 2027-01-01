import { describe, expect, it } from 'vitest';
import { getButtonHref, getIconSrc } from './helpers';

describe('getButtonHref', () => {
  it('has no target without a link', () => {
    expect(getButtonHref()).toBeUndefined();
    expect(getButtonHref([])).toBeUndefined();
  });

  it('keeps the anchor of an internal link', () => {
    expect(getButtonHref([{ '@id': '/jobs' }])).toBe('/jobs');
    expect(getButtonHref([{ '@id': '/jobs', anchor: 'open' }])).toBe(
      '/jobs#open',
    );
  });

  it('leaves an external link as it is', () => {
    expect(getButtonHref([{ '@id': 'https://plone.org/jobs' }])).toBe(
      'https://plone.org/jobs',
    );
  });
});

describe('getIconSrc', () => {
  it('has no source without an icon', () => {
    expect(getIconSrc()).toBeUndefined();
  });

  it('scales a raster image', () => {
    expect(getIconSrc([{ '@id': '/icon.png' }])).toBe(
      '/icon.png/@@images/image/teaser',
    );
  });

  it('uses the original of an SVG, which has no scales', () => {
    expect(getIconSrc([{ '@id': '/icon.svg' }])).toBe(
      '/icon.svg/@@images/image',
    );
    expect(
      getIconSrc([
        {
          '@id': '/icon',
          image_field: 'preview_image',
          image_scales: {
            preview_image: [{ 'content-type': 'image/svg+xml' }],
          },
        },
      ]),
    ).toBe('/icon/@@images/preview_image');
  });
});
