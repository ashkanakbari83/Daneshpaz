import { cx } from '@/utils/classNames';
import { getPhoto } from '@/data/photos';
import DishArt from './DishArt';
import styles from './RecipeArt.module.css';

/**
 * The picture of a dish: the real photo from data/photos.js when we have one, otherwise the built-in
 * illustration (see DishArt). `showTag` labels an illustration «تصویرسازی نمونه» so nobody mistakes the
 * drawing for a photo of the actual dish, and shows the credit line under a licensed photo.
 * `sizes` tells the browser how wide the picture is displayed so it picks the 600w or the 1200w file.
 */
export default function RecipeArt({ recipe, className, showTag = false, sizes = '(min-width: 48rem) 40vw, 100vw', priority = false }) {
  const photo = getPhoto(recipe.slug);

  if (photo) {
    return (
      <div className={cx(styles.art, className)}>
        <img
          className={styles.photo}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes={sizes}
          alt={photo.alt}
          width="1200"
          height="900"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
        {showTag && photo.credit && (
          <a className={styles.credit} href={photo.credit.url} target="_blank" rel="noopener noreferrer">
            عکس: {photo.credit.author} · {photo.credit.license}
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={cx(styles.art, className)} aria-hidden="true">
      <DishArt recipe={recipe} className={styles.svg} />
      {showTag && <span className={styles.tag}>تصویرسازی نمونه</span>}
    </div>
  );
}
