import { cx } from '@/utils/classNames';
import DishArt from './DishArt';
import styles from './RecipeArt.module.css';

/**
 * Illustrated dish picture (see DishArt). Real photos can replace it later without touching callers.
 * `showTag` adds a small «تصویرسازی» label so nobody mistakes the drawing for a photo of the actual dish.
 */
export default function RecipeArt({ recipe, className, showTag = false }) {
  return (
    <div className={cx(styles.art, className)} aria-hidden="true">
      <DishArt recipe={recipe} className={styles.svg} />
      {showTag && <span className={styles.tag}>تصویرسازی نمونه</span>}
    </div>
  );
}
