export type ButtonTarget = { '@id': string } & Record<string, unknown>;

/** The data of the `__button` block, the same in Volto and in Aurora. */
export type ButtonBlockData = {
  title?: string;
  /** What the link widget saves: a list with one item, or an empty one. */
  href?: ButtonTarget[];
  openLinkInNewTab?: boolean;
};

/** The item the button links to, if there is one. */
export const getButtonTarget = (
  data: ButtonBlockData,
): ButtonTarget | undefined => {
  const target = data.href?.[0];
  return target?.['@id'] ? target : undefined;
};
