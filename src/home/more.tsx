import { ButtonLink } from '@/ui/button.tsx';
import styles from './more.module.css';
import { Piece } from './piece.tsx';

export function More({ count }: { count: number }) {
  return (
    <section className={styles.more} aria-labelledby="more">
      <div className={styles.say}>
        <h2 id="more">More where that came from.</h2>
        <ButtonLink href="/components/">All {count} components</ButtonLink>
      </div>
      <Piece id="curtain" name="Curtain" className={styles.curtain} cover />
      <Piece id="image-sequence" name="Image sequence" className={styles.orange} />
      <Piece id="split-action" name="Split action" className={styles.chocolate} />
      <Piece id="fold" name="Fold" className={styles.map} cover />
      <Piece id="pixel-rows" name="Pixel rows" className={styles.sleeve} cover />
      <Piece id="crossing-tickers" name="Crossing tickers" className={styles.tape} />
    </section>
  );
}
