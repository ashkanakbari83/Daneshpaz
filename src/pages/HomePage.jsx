import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Zap, Wallet, Carrot, Sprout, LifeBuoy, ChefHat, Play, X, ListChecks, ShoppingBasket, Flame, ArrowLeft, Check, CalendarDays } from 'lucide-react';
import Button from '@/components/common/Button/Button';
import Card from '@/components/common/Card/Card';
import EmptyState from '@/components/common/EmptyState/EmptyState';
import ErrorState from '@/components/common/ErrorState/ErrorState';
import RecipeGrid from '@/components/recipe/RecipeGrid';
import RecipeCard from '@/components/recipe/RecipeCard';
import DishArt from '@/components/recipe/DishArt';
import { HERO_PHOTO, HERO_PHOTO_SMALL, HERO_PHOTO_ALT } from '@/constants/hero';
import RecipeGridSkeleton from '@/components/recipe/RecipeGridSkeleton';
import { visualFor } from '@/components/recipe/categoryVisuals';
import { useCatalog } from '@/hooks/useCatalog';
import { useCookingResume } from '@/hooks/useCookingResume';
import { usePageTitle } from '@/hooks/usePageTitle';
import { defaultCostOf } from '@/utils/cost';
import { formatNumber, formatCurrencyCompact, formatDuration } from '@/utils';
import styles from './HomePage.module.css';

const QUICK_ACCESS = [
  { key: 'fast', title: 'زیر ۳۰ دقیقه', icon: Zap, to: '/search?total=30&sort=fast' },
  { key: 'budget', title: 'اقتصادی', icon: Wallet, to: '/search?cost=50000&sort=cost' },
  { key: 'pantry', title: 'با مواد موجود', icon: Carrot, to: '/search?pantry=1' },
  { key: 'week', title: 'برنامه‌ی هفته', icon: CalendarDays, to: '/planner' },
  { key: 'beginner', title: 'مناسب مبتدی', icon: Sprout, to: '/search?diff=easy&sort=easy' },
];

const HOW = [
  { icon: ListChecks, title: 'غذا را انتخاب کن', text: 'با زمان، هزینه و مواد موجودت فیلتر کن.' },
  { icon: ShoppingBasket, title: 'مواد را ببین', text: 'مقدار دقیق برای تعداد نفرات و هزینه‌ی تقریبی.' },
  { icon: Flame, title: 'قدم‌به‌قدم بپز', text: 'تایمر و نشانه‌هایی که می‌گوید آماده شد.' },
];

export default function HomePage() {
  usePageTitle('');
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const catalog = useCatalog();
  const resume = useCookingResume();

  const { pick, featured, categories, stats } = useMemo(() => {
    if (!catalog.data) return { pick: null, featured: [], categories: [], stats: null };
    const { recipes, ingredientsById, categories: all } = catalog.data;
    const sorted = [...recipes].sort((a, b) => a.featuredOrder - b.featuredOrder);
    const withCost = (recipe) => ({ recipe, cost: defaultCostOf(recipe, ingredientsById) });
    const costs = recipes.map((r) => defaultCostOf(r, ingredientsById)).filter((c) => c !== null);
    return {
      pick: sorted[0] ? withCost(sorted[0]) : null,
      featured: sorted.slice(1, 9).map(withCost),
      categories: all
        .map((c) => ({ ...c, count: recipes.filter((r) => r.categorySlugs.includes(c.slug)).length }))
        .filter((c) => c.count > 0),
      stats: {
        count: recipes.length,
        cheapest: costs.length ? Math.min(...costs) : null,
        fastest: Math.min(...recipes.map((r) => r.prepTime + r.cookTime)),
      },
    };
  }, [catalog.data]);

  // The most recent in-progress cook whose recipe still exists.
  const inProgress = (() => {
    if (!catalog.data) return null;
    for (const item of resume.items) {
      const recipe = catalog.data.recipes.find((r) => r.slug === item.slug);
      if (recipe) return { ...item, title: recipe.title };
    }
    return null;
  })();

  const handleSubmit = (event) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={`container ${styles.heroGrid}`}>
          <figure className={`${styles.photo} rise`}>
            {HERO_PHOTO ? (
              <img className={styles.photoImg} src={HERO_PHOTO} srcSet={`${HERO_PHOTO_SMALL} 720w, ${HERO_PHOTO} 1448w`} sizes="(min-width: 64rem) 50vw, 100vw" alt={HERO_PHOTO_ALT} width="1448" height="1086" fetchPriority="high" decoding="async" />
            ) : (
              <DishArt recipe={{ slug: 'tomato-omelet', categorySlugs: [] }} className={styles.photoImg} />
            )}
          </figure>
          <div className={styles.copy}>
            <p className={`${styles.eyebrow} rise`}>آشپزی برای دانشجوها</p>
            <h1 id="hero-title" className={`${styles.title} rise`} style={{ '--i': 1 }}>امروز چی بپزیم؟</h1>
            <p className={`${styles.lead} rise`} style={{ '--i': 2 }}>غذاهای ساده و ارزان، قدم‌به‌قدم و با هزینه و دنگ هر نفر؛ حتی اگر تا حالا آشپزی نکرده‌ای.</p>
            <form className={`${styles.search} rise`} style={{ '--i': 3 }} onSubmit={handleSubmit} role="search">
              <Search size={20} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                name="q"
                className={styles.searchInput}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="املت، عدسی، کوکو…"
                aria-label="جست‌وجوی غذا یا مواد اولیه"
                enterKeyHint="search"
              />
              <button type="submit" className={styles.searchBtn}>بگرد</button>
            </form>
            <ul className={`${styles.chips} rise`} style={{ '--i': 4 }} aria-label="دسترسی سریع">
              {QUICK_ACCESS.map(({ key, title, icon: Icon, to }) => (
                <li key={key}>
                  <Link to={to} className={styles.chip}><Icon size={16} aria-hidden="true" />{title}</Link>
                </li>
              ))}
            </ul>
            <ul className={`${styles.trust} rise`} style={{ '--i': 5 }}>
              <li><Check size={16} aria-hidden="true" />هزینه و دنگ هر نفر</li>
              <li><Check size={16} aria-hidden="true" />مراحل با تایمر</li>
              <li><Check size={16} aria-hidden="true" />بدون ثبت‌نام</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="container">
        {inProgress && (
          <section className={`${styles.resume} rise`} aria-label="ادامه‌ی آشپزی">
            <Link to={`/cook/${inProgress.slug}`} className={styles.resumeLink}>
              <span className={styles.resumeIcon} aria-hidden="true"><Play size={18} fill="currentColor" /></span>
              <span className={styles.resumeText}>
                <strong>ادامه‌ی «{inProgress.title}»</strong>
                <small>مرحله‌ی {formatNumber(inProgress.stepIndex + 1)} · پیشرفتت ذخیره شده</small>
              </span>
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className={styles.resumeClose}
              aria-label={`حذف پیشرفت ذخیره‌شده‌ی «${inProgress.title}»`}
              onClick={() => {
                if (window.confirm('پیشرفت ذخیره‌شده‌ی این غذا پاک می‌شود. ادامه می‌دهی؟')) resume.dismiss(inProgress.slug);
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </section>
        )}

        {catalog.status === 'success' && pick && (
          <section className={`${styles.section} ${styles.pickSection}`} aria-labelledby="pick-title">
            <div className={styles.sectionHead}>
              <h2 id="pick-title" className={styles.sectionTitle}>پیشنهاد امروز</h2>
            </div>
            <RecipeCard recipe={pick.recipe} cost={pick.cost} featured />
          </section>
        )}

        {stats && (
          <ul className={styles.stats} aria-label="آمار دانش‌پز">
            <li><strong>{formatNumber(stats.count)}</strong><span>دستور آماده</span></li>
            <li><strong>{stats.cheapest === null ? '—' : formatCurrencyCompact(stats.cheapest)}</strong><span>ارزان‌ترین (نمونه)</span></li>
            <li><strong>{formatDuration(stats.fastest)}</strong><span>سریع‌ترین</span></li>
          </ul>
        )}

        <section className={styles.section} aria-labelledby="recommended-title">
          <div className={styles.sectionHead}>
            <h2 id="recommended-title" className={styles.sectionTitle}>غذاهای پیشنهادی</h2>
            <Link to="/search" className={styles.more}>همه <ArrowLeft size={14} aria-hidden="true" /></Link>
          </div>
          {catalog.status === 'loading' && <RecipeGridSkeleton />}
          {catalog.status === 'error' && <ErrorState onRetry={catalog.reload} />}
          {catalog.status === 'success' && (featured.length ? <RecipeGrid items={featured} /> : (
            <Card padding="none"><EmptyState icon={ChefHat} title="هنوز دستوری اضافه نشده" description="به‌زودی دستورهای ساده و اقتصادی اینجا نمایش داده می‌شوند." /></Card>
          ))}
        </section>

        <section className={styles.section} aria-labelledby="how-title">
          <h2 id="how-title" className={styles.sectionTitle}>چطور کار می‌کند؟</h2>
          <ol className={styles.how}>
            {HOW.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className={styles.howItem}>
                <span className={styles.howIcon} aria-hidden="true"><Icon size={20} /></span>
                <span className={styles.howBody}>
                  <strong><span className={styles.howNo}>{formatNumber(i + 1)}</span> {title}</strong>
                  <span>{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {categories.length > 0 && (
          <section className={styles.section} aria-labelledby="cats-title">
            <h2 id="cats-title" className={styles.sectionTitle}>دسته‌بندی‌ها</h2>
            <ul className={styles.cats}>
              {categories.map((c) => {
                const { icon: Icon, tone } = visualFor({ categorySlugs: [c.slug] });
                return (
                  <li key={c.slug}>
                    <Link to={`/search?cat=${c.slug}`} className={`${styles.cat} ${styles[tone]}`}>
                      <span className={styles.catIcon} aria-hidden="true"><Icon size={20} /></span>
                      <span className={styles.catText}>
                        <span className={styles.catTitle}>{c.title}</span>
                        <span className={styles.count}>{formatNumber(c.count)} غذا</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className={styles.help} aria-labelledby="help-title">
          <span className={styles.helpIcon} aria-hidden="true"><LifeBuoy size={24} /></span>
          <div className={styles.helpText}>
            <h2 id="help-title" className={styles.helpTitle}>وسط آشپزی به مشکل خوردی؟</h2>
            <p>برنج شفته شد؟ غذا شور شد؟ راهنما کمکت می‌کند.</p>
          </div>
          <Button as={Link} to="/help" variant="accent" size="sm">رفتن به راهنما</Button>
        </section>
      </div>
    </>
  );
}
