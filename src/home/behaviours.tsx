import styles from './behaviours.module.css';
import { Piece } from './piece.tsx';

export function Behaviours() {
  return (
    <section className={styles.behaviours} aria-labelledby="behaviours">
      <h2 id="behaviours">They behave like things.</h2>
      <Piece id="coverflow" name="Coverflow" className={styles.gallery}>
        <p>A gallery you can throw. It slows down by itself and stops on a cover.</p>
      </Piece>
      <Piece id="stacking-sheets" name="Stacking sheets" className={styles.scene}>
        <p>A scene that goes as far as you scroll, and back.</p>
      </Piece>
      <Piece id="label-cursor" name="Label cursor" className={styles.cursor}>
        <p>A cursor that knows what it is pointing at, and says so.</p>
      </Piece>
      <Piece id="iris" name="Iris" className={styles.window} cover>
        <p>One page closes around a point, and the next one opens from it.</p>
      </Piece>
      <Piece id="weight-by-distance" name="Weight by distance" className={styles.text}>
        <p>Text that gets heavier the closer you come.</p>
      </Piece>
      <Piece id="sortable-list" name="Sortable list" className={styles.list}>
        <p>A list that makes room before you let go.</p>
      </Piece>
    </section>
  );
}
