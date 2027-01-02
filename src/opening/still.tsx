import styles from './opening.module.css';

const TALL = '(max-aspect-ratio: 9/10)';

export const ClothStill = ({ torn, onShown }: { torn: boolean; onShown: () => void }) =>
  (['day', 'night'] as const).map((ground) => {
    const name = (shape: string) => `/stills/cloth.${shape}.${ground}.${torn ? 'torn' : 'sewn'}.webp`;
    return (
      <picture key={ground} className={styles.still} data-only={ground}>
        <source media={TALL} srcSet={name('tall')} />
        <img src={name('wide')} alt="" ref={(image) => void (image?.complete && onShown())} onLoad={onShown} />
      </picture>
    );
  });
