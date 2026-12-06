import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Info, ShoppingBasket, Trash2 } from 'lucide-react';
import Button from '@/components/common/Button/Button';
import ErrorState from '@/components/common/ErrorState/ErrorState';
import RecipeArt from '@/components/recipe/RecipeArt';
import { DIFFICULTY } from '@/constants/labels';
import { useCatalog } from '@/hooks/useCatalog';
import { usePageTitle } from '@/hooks/usePageTitle';
import { usePantry } from '@/hooks/usePantry';
import { useShoppingList } from '@/hooks/useShoppingList';
import { matchPantry } from '@/utils/pantryMatch';
import { PANTRY_STAPLES } from '@/utils/search';
import { SECTIONS, sectionOf } from '@/utils/shopping';
import { formatNumber, formatCurrencyCompact } from '@/utils';
import styles from './KitchenPage.module.css';

function MatchRow({ entry, onShop }) {
  const { recipe, missing, missingCost } = entry;
  return (
    <li className={styles.match}>
      <Link to={`/recipe/${recipe.slug}`} className={styles.thumb} aria-label={recipe.title}>
        <RecipeArt recipe={recipe} className={styles.thumbArt} sizes="6rem" />
      </Link>
      <div className={styles.body}>
        <Link to={`/recipe/${recipe.slug}`} className={styles.title}>{recipe.title}</Link>
        <p className={styles.meta}>
          <Clock size={14} aria-hidden="true" /> {formatNumber(recipe.prepTime + recipe.cookTime)} دقیقه · {DIFFICULTY[recipe.difficulty]?.label}
        </p>
        {missing.length === 0 ? (
          <p className={styles.ready}><Check size={14} aria-hidden="true" /> همه‌ی مواد را داری</p>
        ) : (
          <p className={styles.missing}>
            کم داری: <strong>{missing.map((m) => m.name).join('، ')}</strong> · خرید ≈ {formatCurrencyCompact(missingCost)}
          </p>
        )}
      </div>
      {missing.length > 0 && (
        <button type="button" className={styles.add} onClick={() => onShop(entry)} aria-label={`افزودن «${recipe.title}» به لیست خرید`}>
          <ShoppingBasket size={18} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

export default function KitchenPage() {
  usePageTitle('با مواد خانه چی بپزم؟');
  const catalog = useCatalog();
  const pantry = usePantry();
  const shopping = useShoppingList();

  const groups = useMemo(() => {
    if (!catalog.data) return [];
    const usable = catalog.data.ingredients.filter((i) => !PANTRY_STAPLES.has(i.id));
    return SECTIONS.map((s) => ({ ...s, items: usable.filter((i) => sectionOf(i.id) === s.key) })).filter((g) => g.items.length);
  }, [catalog.data]);

  const matches = useMemo(
    () => (catalog.data ? matchPantry({ recipes: catalog.data.recipes, ingredientsById: catalog.data.ingredientsById, haveIds: pantry.items }) : null),
    [catalog.data, pantry.items],
  );

  const clear = () => {
    if (window.confirm('همه‌ی مواد انتخاب‌شده پاک می‌شود. ادامه می‌دهی؟')) pantry.items.forEach((id) => pantry.toggle(id));
  };

  return (
    <div className="container page">
      <h1 className="page-title">با مواد خانه چی بپزم؟</h1>
      <p className={styles.note}>
        <Info size={16} aria-hidden="true" />
        <span>موادی که در خانه داری را بزن؛ غذاهایی که همین حالا می‌پزی و غذاهایی که با یک خرید کوچک آماده می‌شوند را نشان می‌دهیم. نمک، روغن، فلفل، زردچوبه و شکر را همیشه داری حساب کرده‌ایم. انتخابت در لیست خرید و برنامه‌ی هفته هم اعمال می‌شود.</span>
      </p>

      {catalog.status === 'error' && <ErrorState onRetry={catalog.reload} />}

      {catalog.status === 'success' && matches && (
        <div className={styles.layout}>
          <section aria-labelledby="have-title" className={styles.picker}>
            <div className={styles.pickerHead}>
              <h2 id="have-title" className={styles.h2}>چی داری؟ <span className={styles.count}>{formatNumber(pantry.items.length)} ماده</span></h2>
              {pantry.items.length > 0 && (
                <Button variant="ghost" size="sm" onClick={clear} iconStart={<Trash2 size={16} aria-hidden="true" />}>پاک کردن</Button>
              )}
            </div>
            {groups.map((group) => (
              <fieldset key={group.key} className={styles.group}>
                <legend>{group.label}</legend>
                <ul className={styles.chips}>
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <button type="button" className={styles.chip} aria-pressed={pantry.has(item.id)} onClick={() => pantry.toggle(item.id)}>
                        {pantry.has(item.id) && <Check size={14} aria-hidden="true" />}{item.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </fieldset>
            ))}
          </section>

          <div className={styles.results} aria-live="polite">
            {pantry.items.length === 0 && <p className={styles.empty}>چند ماده را از بالا انتخاب کن تا پیشنهادها اینجا بیایند.</p>}
            {pantry.items.length > 0 && matches.ready.length === 0 && matches.almost.length === 0 && (
              <p className={styles.empty}>با این مواد هنوز غذایی نمی‌شود. چند ماده‌ی دیگر هم انتخاب کن.</p>
            )}
            {matches.ready.length > 0 && (
              <section aria-labelledby="ready-title">
                <h2 id="ready-title" className={styles.h2}>همین حالا می‌پزی <span className={styles.count}>{formatNumber(matches.ready.length)}</span></h2>
                <ul className={styles.list}>{matches.ready.map((e) => <MatchRow key={e.recipe.slug} entry={e} />)}</ul>
              </section>
            )}
            {matches.almost.length > 0 && (
              <section aria-labelledby="almost-title">
                <h2 id="almost-title" className={styles.h2}>با یک خرید کوچک <span className={styles.count}>{formatNumber(matches.almost.length)}</span></h2>
                <ul className={styles.list}>
                  {matches.almost.map((e) => <MatchRow key={e.recipe.slug} entry={e} onShop={(entry) => shopping.add(entry.recipe.slug, entry.recipe.defaultServings)} />)}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
