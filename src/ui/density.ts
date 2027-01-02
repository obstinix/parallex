const LARGE = 700_000;

export const densityOf = (wide: number, tall: number) => Math.min(wide * tall > LARGE ? 1.5 : 2, devicePixelRatio || 1);
