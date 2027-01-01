# `@kitconcept/button-block-core`

The parts of the button block that depend on React only. The Volto and Plone Aurora add-ons pass in their link and button components, and their translated texts.

## Shadow a part of it

A project or an add-on can replace each file of `src/` with its own. Put it in the `customizations` folder, with the same path, for example `customizations/@kitconcept/button-block-core/ButtonContent.tsx`. To wrap the original, import it with its own path, and add this package to the dependencies of your add-on:

```tsx
import { ButtonContent as Original } from '@kitconcept/button-block-core/ButtonContent';
import type { ButtonContentProps } from '@kitconcept/button-block-core/ButtonContent';

export const ButtonContent = (props: ButtonContentProps) => (
  <div className="framed">
    <Original {...props} />
  </div>
);
```

This needs Plone Aurora 1.0.0-alpha.41 or later, or a Volto 20 that has the setting `shadowByFile`, turned on in `volto.config.js`. Volto 19 ignores these shadows.
