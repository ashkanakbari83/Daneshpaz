import { Link } from 'react-router-dom';
import { Clock, Users, ArrowLeft } from 'lucide-react';
import RecipeArt from './RecipeArt';
import FavoriteButton from './FavoriteButton';
import { DIFFICULTY } from '@/constants/labels';
import { perPerson } from '@/utils/dong';
import { formatNumber, formatCurrencyCompact, formatDuration } from '@/utils';
import styles from './RecipeCard.module.css';

/** `cost` = consumed-ingredients cost at the default servings (sample prices). */
export default function RecipeCard({ recipe, cost, featured = false }) {
  const difficulty = DIFFICULTY[recipe.difficulty];
  const total = recipe.prepTime + recipe.cookTime;
  return (
    <article className={`${styles.card} ${featured ? styles.featured : ''}`}>
      <Link to={`/recipe/${recipe.slug}`} className={styles.link}>
        <div className={styles.media}>
          <RecipeArt recipe={recipe} className={styles.art} />
          <span className={`${styles.level} ${styles[difficulty.tone] ?? ''}`}>{difficulty.label}</span>
        </div>
        <div className={styles.body}>
          <h3 className={styles.title}>{recipe.title}</h3>
          {featured && <p className={styles.desc}>{recipe.description}</p>}
          <ul className={styles.meta}>
            <li><Clock size={14} aria-hidden="true" /><span>{formatDuration(total)}</span></li>
            <li><Users size={14} aria-hidden="true" /><span>{formatNumber(recipe.defaultServings)} نفر</span></li>
          </ul>
          <p className={styles.cost}>
            {cost === null ? 'هزینه نامشخص' : <>≈ {formatCurrencyCompact(cost)}</>}
            {cost !== null && <span className={styles.each}>نفری ≈ {formatCurrencyCompact(perPerson(cost, recipe.defaultServings))}</span>}
          </p>
          {featured && <span className={styles.cta}>ببین و شروع کن <ArrowLeft size={16} aria-hidden="true" /></span>}
        </div>
      </Link>
      <FavoriteButton slug={recipe.slug} title={recipe.title} className={styles.fav} />
    </article>
  );
}
