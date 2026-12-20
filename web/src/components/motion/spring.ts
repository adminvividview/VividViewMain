/** Framer spring presets, copied from the live site's appear-animation config. */
export type FramerSpring = { stiffness: number; damping: number; mass?: number; delay?: number };

export const spring = ({ stiffness, damping, mass = 1, delay = 0 }: FramerSpring) =>
  ({ type: "spring", stiffness, damping, mass, delay }) as const;
