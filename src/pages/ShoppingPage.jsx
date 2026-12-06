import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBasket, Trash2, Copy, Check, Info, PiggyBank, Users, Minus, Plus, AlertTriangle } from 'lucide-react';
import Button from '@/components/common/Button/Button';
import Card from '@/components/common/Card/Card';
import EmptyState from '@/components/common/EmptyState/EmptyState';
import ErrorState from '@/components/common/ErrorState/ErrorState';
import Input from '@/components/common/Input/Input';
import Disclosure from '@/components/common/Disclosure/Disclosure';
import RecipeArt from '@/components/recipe/RecipeArt';
import ServingStepper from '@/components/recipe/ServingStepper';
import { useCatalog } from '@/hooks/useCatalog';
import { usePantry } from '@/hooks/usePantry';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useShoppingList } from '@/hooks/useShoppingList';
import { useDong, MAX_PEOPLE } from '@/hooks/useDong';
import { useToday } from '@/hooks/useToday';
import { splitDong, perPerson, parseAmount } from '@/utils/dong';
import { isStale, priceAgeDays } from '@/utils/prices';
import { buildShoppingList, describeItem, formatBaseAmount, shoppingListToText, SECTIONS } from '@/utils/shopping';
import { formatNumber, formatCurrency, formatCurrencyCompact } from '@/utils';
import styles from './ShoppingPage.module.css';

export default function ShoppingPage() {
  usePageTitle('لیست خرید');
  const catalog = useCatalog();
  const shopping = useShoppingList();
  const pantry = usePantry();
  const dong = useDong();
  const today = useToday();
  const [copied, setCopied] = useState(false);
  const [paidText, setPaidText] = useState(dong.paid ? String(dong.paid) : '');

  const recipesBySlug = useMemo(
    () => Object.fromEntries((catalog.data?.recipes ?? []).map((r) => [r.slug, r])),
    [catalog.data],
  );
  const list = useMemo(() => {
    if (!catalog.data) return null;
    return buildShoppingList({
      selections: shopping.items,
      recipesBySlug,
      ingredientsById: catalog.data.ingredientsById,
      atHomeIds: new Set(pantry.items),
    });
  }, [catalog.data, recipesBySlug, shopping.items, pantry.items]);

  const toBuy = list?.items.filter((i) => !i.atHome) ?? [];
  const atHome = list?.items.filter((i) => i.atHome) ?? [];
  const staleCount = toBuy.filter((i) => isStale(priceAgeDays(i.ingredient.price.recordedAt, today.now))).length;
  const people = dong.people.map((p, i) => p.trim() || `نفر ${i + 1}`);
  const billTotal = dong.paid ?? list?.purchaseTotal ?? 0;
  const split = splitDong({ total: billTotal, people, payer: dong.payer });
  const payerName = people[split.payerIndex ?? 0];
  const doneCount = toBuy.filter((i) => shopping.checked.has(i.id)).length;

  const fullText = () => {
    const lines = [shoppingListToText(list, new Set(shopping.checked.items))];
    if (billTotal > 0) {
      lines.push('', `جمع ≈ ${formatCurrency(billTotal)}${dong.paid ? ' (طبق فاکتور)' : ' (برآورد)'}`, `دنگ هر نفر ≈ ${formatCurrency(split.share)}`);
      if (people.length > 1) lines.push(...people.map((name, i) => (split.owes[i] > 0 ? `${name} → ${payerName}: ${formatCurrency(split.owes[i])}` : null)).filter(Boolean));
    }
    return lines.join('\n');
  };

  const copyList = async () => {
    try {
      await navigator.clipboard.writeText(fullText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('این متن را کپی کن:', fullText());
    }
  };

  return (
    <div className="container page">
      <h1 className="page-title">لیست خرید</h1>
      <p className={styles.note}>
        <Info size={16} aria-hidden="true" />
        <span>چند غذا را انتخاب کن تا مواد مشترک یک‌جا جمع شود و بسته‌ها بین غذاها تقسیم شود. لیست فقط در همین مرورگر ذخیره می‌شود و قیمت‌ها نمونه‌اند.</span>
      </p>

      {catalog.status === 'error' && <ErrorState onRetry={catalog.reload} />}

      {catalog.status === 'success' && shopping.items.length === 0 && (
        <EmptyState
          icon={ShoppingBasket}
          title="لیست خریدت خالی است"
          description="در صفحه‌ی هر دستور روی «افزودن به لیست خرید» بزن؛ اینجا مواد همه‌ی غذاها را یک‌جا و با هزینه می‌بینی."
          action={<Button as={Link} to="/search">پیدا کردن غذا</Button>}
        />
      )}

      {list && shopping.items.length > 0 && (
        <div className={styles.layout}>
          <section aria-labelledby="sel-title" className={styles.block}>
            <h2 id="sel-title" className={styles.h2}>غذاهای انتخاب‌شده</h2>
            <ul className={styles.recipes}>
              {shopping.items.map(({ slug, servings }) => {
                const recipe = recipesBySlug[slug];
                if (!recipe) return null;
                return (
                  <li key={slug} className={styles.recipe}>
                    <Link to={`/recipe/${slug}`} className={styles.thumb} aria-label={recipe.title}>
                      <RecipeArt recipe={recipe} className={styles.thumbArt} />
                    </Link>
                    <div className={styles.recipeBody}>
                      <Link to={`/recipe/${slug}`} className={styles.recipeTitle}>{recipe.title}</Link>
                      <ServingStepper value={servings} onChange={(n) => shopping.setServings(slug, Math.min(12, Math.max(1, n)))} />
                    </div>
                    <button type="button" className={styles.remove} onClick={() => shopping.remove(slug)} aria-label={`حذف «${recipe.title}» از لیست`}>
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <aside className={styles.summary} aria-label="خلاصه‌ی هزینه">
            <p className={styles.sumLabel}>هزینه‌ی خرید (نمونه)</p>
            <p className={styles.sumValue}>≈ {formatCurrencyCompact(list.purchaseTotal)}</p>
            <p className={styles.dongLine}><Users size={16} aria-hidden="true" /> دنگ هر نفر ({formatNumber(people.length)} نفر): <strong>≈ {formatCurrency(perPerson(list.purchaseTotal, people.length))}</strong></p>
            {list.savings > 0 && (
              <p className={styles.saving}><PiggyBank size={16} aria-hidden="true" /> با خرید یک‌جا حدود {formatCurrencyCompact(list.savings)} کمتر از خرید جدا</p>
            )}
            <p className={styles.sumMeta}>
              {formatNumber(doneCount)} از {formatNumber(toBuy.length)} قلم خریده شد
              {atHome.length > 0 && <> · {formatNumber(atHome.length)} قلم را از قبل داری</>}
            </p>
            <div className={styles.actions}>
              <Button variant="accent" onClick={copyList} iconStart={copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}>
                {copied ? 'کپی شد' : 'کپی لیست'}
              </Button>
              <Button variant="ghost" onClick={() => { if (window.confirm('همه‌ی غذاها از لیست حذف می‌شوند. ادامه می‌دهی؟')) { shopping.clear(); dong.setPaid(null); setPaidText(''); } }}>
                پاک کردن لیست
              </Button>
            </div>
          </aside>

          <section aria-labelledby="dong-title" className={`${styles.block} ${styles.dongCard}`}>
            <h2 id="dong-title" className={styles.h2}>دنگ و تسویه</h2>
            <div className={styles.dongBox}>
              <div className={styles.countRow}>
                <span>چند نفر دنگ می‌دهند؟</span>
                <div className={styles.counter} role="group" aria-label="تعداد نفرات دنگ">
                  <button type="button" onClick={() => dong.setCount(people.length - 1)} disabled={people.length <= 1} aria-label="یک نفر کمتر"><Minus size={18} aria-hidden="true" /></button>
                  <output aria-live="polite">{formatNumber(people.length)} نفر</output>
                  <button type="button" onClick={() => dong.setCount(people.length + 1)} disabled={people.length >= MAX_PEOPLE} aria-label="یک نفر بیشتر"><Plus size={18} aria-hidden="true" /></button>
                </div>
              </div>
              <ul className={styles.people}>
                {dong.people.map((name, i) => (
                  <li key={i} className={styles.person}>
                    <Input label={`نام نفر ${formatNumber(i + 1)}`} hideLabel value={name} onChange={(e) => dong.setName(i, e.target.value)} maxLength={20} />
                    <label className={styles.payer}>
                      <input type="radio" name="payer" checked={dong.payer === i} onChange={() => dong.setPayer(i)} />
                      <span>پرداخت کرد</span>
                    </label>
                  </li>
                ))}
              </ul>
              <Input
                label="مبلغ واقعی فاکتور (تومان)"
                hint={dong.paid ? undefined : `خالی بگذاری، از برآورد ${formatCurrency(list.purchaseTotal)} استفاده می‌شود.`}
                value={paidText}
                onChange={(e) => { setPaidText(e.target.value); dong.setPaid(parseAmount(e.target.value)); }}
                inputMode="numeric"
                dir="ltr"
                placeholder={String(list.purchaseTotal)}
              />
              {billTotal > 0 && (
                <div className={styles.settle} aria-live="polite">
                  <p className={styles.settleTitle}>هر نفر ≈ <strong>{formatCurrency(split.share)}</strong> {dong.paid ? '(طبق فاکتور)' : '(طبق برآورد)'}</p>
                  {people.length > 1 ? (
                    <ul>
                      {people.map((name, i) => split.owes[i] > 0 && (
                        <li key={i}>{name} باید <strong>{formatCurrency(split.owes[i])}</strong> به {payerName} بدهد</li>
                      ))}
                    </ul>
                  ) : <p>تنها یک نفر است؛ دنگی لازم نیست.</p>}
                </div>
              )}
              {staleCount > 0 && (
                <p className={styles.stale}><AlertTriangle size={16} aria-hidden="true" /> قیمت {formatNumber(staleCount)} قلم قدیمی است. برای دنگ دقیق، <Link to="/prices">قیمت‌ها را به‌روز کن</Link> یا مبلغ فاکتور را بزن.</p>
              )}
            </div>
          </section>

          <section aria-labelledby="buy-title" className={styles.block}>
            <h2 id="buy-title" className={styles.h2}>چی بخرم؟</h2>
            {toBuy.length === 0 && <Card><p>همه‌ی مواد را از قبل داری. 🎉</p></Card>}
            {SECTIONS.map((section) => {
              const rows = toBuy.filter((i) => i.section === section.key);
              if (!rows.length) return null;
              return (
                <div key={section.key} className={styles.section}>
                  <h3 className={styles.h3}>{section.label}</h3>
                  <ul className={styles.items}>
                    {rows.map((item) => {
                      const done = shopping.checked.has(item.id);
                      return (
                        <li key={item.id} className={`${styles.item} ${done ? styles.done : ''}`}>
                          <label className={styles.label}>
                            <input type="checkbox" className={styles.check} checked={done} onChange={() => shopping.checked.toggle(item.id)} />
                            <span className={styles.itemBody}>
                              <span className={styles.itemName}>{item.ingredient.name}</span>
                              <span className={styles.itemAmount}>{describeItem(item)}</span>
                              {item.packs > 0 && (
                                <span className={styles.itemPack}>
                                  {formatNumber(item.packs)} بسته‌ی {formatBaseAmount(item.ingredient, item.ingredient.package.quantity)} · ≈ {formatCurrencyCompact(item.packCost)} · نفری ≈ {formatCurrencyCompact(perPerson(item.packCost, people.length))}
                                </span>
                              )}
                              <span className={styles.itemUse}>برای {item.usedBy.join('، ')}</span>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </section>

          {atHome.length > 0 && (
            <Disclosure title="از قبل داری" count={atHome.length}>
              <ul className={styles.items}>
                {atHome.map((item) => (
                  <li key={item.id} className={styles.homeItem}>
                    <span>{item.ingredient.name}</span>
                    <span className={styles.itemAmount}>{describeItem(item)}</span>
                    <button type="button" className={styles.link} onClick={() => pantry.toggle(item.id)}>نداشتم</button>
                  </li>
                ))}
              </ul>
            </Disclosure>
          )}
        </div>
      )}
    </div>
  );
}
