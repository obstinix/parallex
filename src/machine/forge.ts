let hot: Promise<void> | null = null;

const LOOK = 40;

export function heat() {
  hot ??= import('./lathe.ts').then(
    ({ latheFor }) =>
      new Promise((resolve) => {
        const look = () => {
          const lathe = latheFor([]);
          if (!lathe || lathe.ready()) resolve();
          else setTimeout(look, LOOK);
        };
        look();
      }),
  );
  return hot;
}
