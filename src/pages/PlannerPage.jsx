import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, Info, Minus, Plus, PiggyBank, RefreshCw, ShoppingBasket, Clock, AlertTriangle, RotateCcw } from 'lucide-react';
import Button from '@/components/common/Button/Button';
import ErrorState from '@/components/common/ErrorState/ErrorState';
import Input from '@/components/common/Input/Input';
import RecipeArt from '@/components/recipe/RecipeArt';
import ServingStepper from '@/components/recipe/ServingStepper';
import { DIFFICULTY } from '@/constants/labels';
import { useCatalog } from '@/hooks/useCatalog';
import { usePageTitle } from '@/hooks/usePageTitle';
import { usePantry } from '@/hooks/usePantry';
import { usePlanner } from '@/hooks/usePlanner';
import { useShoppingList } from '@/hooks/useShoppingList';
import { planWeek, MIN_MEALS, MAX_MEALS } from '@/utils/planner';
import { parseAmount } from '@/utils/dong';
import { computeRecipeCost } from '@/utils/cost';
import { formatNumber, formatCurrency, formatCurrencyCompact } from '@/utils';
import styles from './PlannerPage.module.css';

const BUDGET_CHIPS = [200_000, 300_000, 500_000, 1_000_000];

export default function PlannerPage() {
  usePageTitle('برنامه‌ی هفته');
  const navigate = useNavigate();
  const catalog = useCatalog();
  const planner = usePlanner();
  const pantry = usePantry();
  const shopping = useShoppingList();
  const [budgetText, setBudgetText] = useState(planner.budget ? String(planner.budget) : '');

  const plan = useMemo(() => {
    if (!catalog.data) return null;
    return planWeek({
      recipes: catalog.data.recipes,
      ingredientsById: catalog.data.ingredientsById,
      meals: planner.meals,
      servings: planner.people,
      atHomeIds: new Set(pantry.items),
      locked: planner.locked,
      excluded: planner.excluded,
      budget: planner.budget,
    });
  }, [catalog.data, planner.meals, planner.people, planner.budget, planner.locked, planner.excluded, pantry.items]);

  const recipesBySlug = useMemo(
    () => Object.fromEntries((catalog.data?.recipes ?? []).map((r) => [r.slug, r])),
    [catalog.data],
  );

  const chooseBudget = (value) => {
    setBudgetText(value ? String(value) : '');
    planner.setBudget(value);
  };

  const sendToShopping = () => {
    plan.slugs.forEach((slug) => shopping.add(slug, planner.people));
    navigate('/shopping');
  };

  const dishCost = (recipe) =>
    computeRecipeCost({ recipe, ingredientsById: catalog.data.ingredientsById, servings: planner.people, atHomeIds: new Set(pantry.items) });

  return (
    <div className="container page">
      <h1 className="page-title">برنامه‌ی هفته</h1>
      <p className={styles.note}>
        <Info size={16} aria-hidden="true" />
        <span>بودجه و تعداد نفرها را بگو؛ دانش‌پز ارزان‌ترین ترکیبِ غذاهای متنوع را پیشنهاد می‌دهد. چون مواد مشترک (پیاز، برنج، تخم‌مرغ…) یک‌بار خریده می‌شود، هزینه‌ی کل خیلی کمتر از جمع قیمت تک‌تک غذاهاست. قیمت‌ها نمونه‌اند.</span>
      </p>

      {catalog.status === 'error' && <ErrorState onRetry={catalog.reload} />}

      {catalog.status === 'success' && plan && (
        <div className={styles.layout}>
          <section className={styles.controls} aria-labelledby="set-title">
            <h2 id="set-title" className={styles.h2}>برنامه برای چند نفر و چند غذا؟</h2>
            <div className={styles.row}>
              <span>چند نفر؟</span>
              <ServingStepper value={planner.people} onChange={planner.setPeople} />
            </div>
            <div className={styles.row}>
              <span>چند غذا در هفته؟</span>
              <div className={styles.counter} role="group" aria-label="تعداد غذاها">
                <button type="button" onClick={() => planner.setMeals(planner.meals - 1)} disabled={planner.meals <= MIN_MEALS} aria-label="یک غذا کمتر"><Minus size={18} aria-hidden="true" /></button>
                <output aria-live="polite">{formatNumber(planner.meals)} غذا</output>
                <button type="button" onClick={() => planner.setMeals(planner.meals + 1)} disabled={planner.meals >= MAX_MEALS} aria-label="یک غذا بیشتر"><Plus size={18} aria-hidden="true" /></button>
              </div>
            </div>
            <Input
              label="بودجه‌ی خرید هفته (تومان)"
              hint="اختیاری. اگر کم باشد، تعداد غذاها کمتر می‌شود."
              value={budgetText}
              onChange={(e) => { setBudgetText(e.target.value); planner.setBudget(parseAmount(e.target.value)); }}
              inputMode="numeric"
              dir="ltr"
              placeholder="مثلاً 300000"
            />
            <ul className={styles.chips} aria-label="بودجه‌های پیشنهادی">
              {BUDGET_CHIPS.map((v) => (
                <li key={v}>
                  <button type="button" className={styles.chip} aria-pressed={planner.budget === v} onClick={() => chooseBudget(v)}>{formatCurrencyCompact(v)}</button>
                </li>
              ))}
              <li><button type="button" className={styles.chip} aria-pressed={planner.budget === null} onClick={() => chooseBudget(null)}>بدون سقف</button></li>
            </ul>
          </section>

          <aside className={styles.summary} aria-label="خلاصه‌ی برنامه" aria-live="polite">
            <p className={styles.sumLabel}>هزینه‌ی خرید این هفته (نمونه)</p>
            <p className={styles.sumValue}>≈ {formatCurrencyCompact(plan.total)}</p>
            <p className={styles.perPerson}>نفری ≈ <strong>{formatCurrency(plan.perPerson)}</strong> · {formatNumber(plan.meals)} غذا</p>
            {plan.list.savings > 0 && (
              <p className={styles.saving}><PiggyBank size={16} aria-hidden="true" /> با خرید یک‌جا حدود {formatCurrencyCompact(plan.list.savings)} کمتر از خرید جدا</p>
            )}
            {plan.budget && plan.withinBudget && (
              <p className={styles.fit}>در بودجه‌ات می‌گنجد؛ {formatCurrencyCompact(plan.budget - plan.total)} هم می‌ماند.</p>
            )}
            {plan.reduced && plan.withinBudget && (
              <p className={styles.warn}><AlertTriangle size={16} aria-hidden="true" /> با این بودجه فقط {formatNumber(plan.meals)} غذا می‌شود (به‌جای {formatNumber(plan.requestedMeals)}).</p>
            )}
            {plan.budget && !plan.withinBudget && (
              <p className={styles.warn}><AlertTriangle size={16} aria-hidden="true" /> حتی ارزان‌ترین غذا {formatCurrencyCompact(plan.total - plan.budget)} بیشتر از بودجه‌ات است. بودجه را بیشتر کن یا از مواد خانه استفاده کن.</p>
            )}
            {pantry.items.length > 0 && <p className={styles.meta}>{formatNumber(pantry.items.length)} ماده‌ای که «دارم» زده‌ای حساب نشده است.</p>}
            <div className={styles.actions}>
              <Button variant="accent" onClick={sendToShopping} iconStart={<ShoppingBasket size={18} aria-hidden="true" />}>ریختن در لیست خرید</Button>
              {(planner.excluded.length > 0) && (
                <Button variant="ghost" onClick={planner.resetSwaps} iconStart={<RotateCcw size={18} aria-hidden="true" />}>برگشت به پیشنهاد اول</Button>
              )}
            </div>
          </aside>

          <section className={styles.dishes} aria-labelledby="dishes-title">
            <h2 id="dishes-title" className={styles.h2}><CalendarDays size={20} aria-hidden="true" /> غذاهای این هفته</h2>
            <ol className={styles.list}>
              {plan.slugs.map((slug, index) => {
                const recipe = recipesBySlug[slug];
                if (!recipe) return null;
                const cost = dishCost(recipe);
                return (
                  <li key={slug} className={styles.dish}>
                    <span className={styles.index} aria-hidden="true">{formatNumber(index + 1)}</span>
                    <Link to={`/recipe/${slug}`} className={styles.thumb} aria-label={recipe.title}>
                      <RecipeArt recipe={recipe} className={styles.thumbArt} sizes="6rem" />
                    </Link>
                    <div className={styles.body}>
                      <Link to={`/recipe/${slug}`} className={styles.title}>{recipe.title}</Link>
                      <p className={styles.meta}>
                        <Clock size={14} aria-hidden="true" /> {formatNumber(recipe.prepTime + recipe.cookTime)} دقیقه · {DIFFICULTY[recipe.difficulty]?.label}
                      </p>
                      <p className={styles.meta}>مواد مصرفی، نفری ≈ {formatCurrency(Math.round(cost.consumedTotal / planner.people))}</p>
                    </div>
                    <button
                      type="button"
                      className={styles.swap}
                      onClick={() => planner.swap(slug, plan.slugs)}
                      disabled={catalog.data.recipes.length - planner.excluded.length <= plan.slugs.length}
                      aria-label={`عوض کردن «${recipe.title}»`}
                    >
                      <RefreshCw size={18} aria-hidden="true" /><span>عوض کن</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
