# `@kitconcept/volto-bm3-compat`

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-bm3-compat)](https://www.npmjs.com/package/@kitconcept/volto-bm3-compat)

Lets the view of a Volto block work with both block model 2 and [block model 3](https://github.com/kitconcept/volto-light-theme/blob/91039fcab0f7709fd28ea8b8a8f9e7c86291a8dd/BLOCK-MODEL-V3.md).

It is for Volto only. Plone Aurora doesn't need it.

## Usage

Add this wrapper to the view of your block:

```tsx
import { BlockWrapper } from '@kitconcept/volto-bm3-compat';

const MyBlockView = (props) => {
  return (
    <BlockWrapper {...props}>
      <div>My block content</div>
    </BlockWrapper>
  );
};

export default MyBlockView;
```

It will add the usual `div` with the classNames `block` and the id of the block (e.g. `highlight`) for you.
You can also pass additional `className` prop to add your own classNames to the block.

If you add the `blockModel` key to your block configuration to 3, it will assume that you want to use the new block model so the block engine will take care of the rest.
It won't add the `div` wrapper and function in full block model 3 mode.

### `ExtraWrapper` prop

You can also pass an `ExtraWrapper` prop to the `BlockWrapper` component.
This prop is a function that takes the block's props and returns a React component.
There are use cases in pre-blockModel 3 scenarios where an extra container is needed.
This allows you to wrap your block in an additional component, where you define that extra container or also can be useful for adding extra functionality or styling.
If the blockModel is set to 3, then the `ExtraWrapper` prop will be ignored, same as the blockModel 2 wrapper.

```tsx
import cx from 'classnames';
import { BlockWrapper } from '@kitconcept/volto-bm3-compat';

const ExtraWrapper = (props) => {
  return (
    <div className="button container">
      <div className={cx('align', props.data?.inneralign)}>
        {props.children}
      </div>
    </div>
  );
};

const MyBlockView = (props) => {
  return (
    <BlockWrapper {...props} ExtraWrapper={ExtraWrapper}>
      <div>My block content</div>
    </BlockWrapper>
  );
};

export default MyBlockView;
```

## Installation

Add `@kitconcept/volto-bm3-compat` to the `dependencies` and the `addons` in the `package.json` of your add-on.

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.
