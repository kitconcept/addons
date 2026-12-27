const color = (
  number: number,
  label: string,
  background: string,
  foreground: string,
) => ({
  name: `slider-custom-color-${number}`,
  label,
  style: {
    '--flagColor': background,
    '--flagColor-foreground': foreground,
  } as Record<string, string>,
});

/** The colors of the flag, the box with the text of a slide. */
export const SLIDER_COLORS = [
  color(1, 'White', '#fff', '#000'),
  color(2, 'Teal', '#306F7E', '#fff'),
  color(3, 'Sky Blue', '#91C9FA', '#000'),
  color(4, 'Indigo', '#4B4BB8', '#fff'),
  color(5, 'Peach', '#F5C1A9', '#000'),
  color(6, 'Yellow', '#EEE38D', '#000'),
  color(7, 'Black', '#000', '#fff'),
  color(8, 'Grey', '#ECEBEB', '#000'),
];

export const DEFAULT_SLIDER_COLOR = SLIDER_COLORS[0].name;
