# `@kitconcept/slider-block-core`

The parts of the slider block that depend on React and Embla only: the carousel, the content of a slide, and the flag colors. The Volto and Plone Aurora add-ons pass in their link, image and button components, and their translated texts.

## Shadow a part of it

A project or an add-on can replace each file of `src/` with its own. Put it in the `customizations` folder, with the same path, for example `customizations/@kitconcept/slider-block-core/SlideContent.tsx`. To wrap the original, import it with its own path, and add this package to the dependencies of your add-on:

```tsx
import { SlideContent as Original } from '@kitconcept/slider-block-core/SlideContent';
import type { SlideContentProps } from '@kitconcept/slider-block-core/SlideContent';

export const SlideContent = (props: SlideContentProps) => (
  <div className="framed">
    <Original {...props} />
  </div>
);
```

This needs Plone Aurora 1.0.0-alpha.41 or later, or a Volto 20 that has the setting `shadowByFile`, turned on in `volto.config.js`. Volto 19 ignores these shadows.
