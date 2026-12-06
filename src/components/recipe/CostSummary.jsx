import { Link } from 'react-router-dom';
import { Info, AlertTriangle, Users } from 'lucide-react';
import Badge from '@/components/common/Badge/Badge';
import { PRICE_STATUS } from '@/constants/labels';
import { useToday } from '@/hooks/useToday';
import { perPerson } from '@/utils/dong';
import { describeAge, isStale, priceAgeDays } from '@/utils/prices';
import { formatCurrency, formatDate, formatNumber } from '@/utils';
import styles from './CostSummary.module.css';

/** Always shows two numbers: what the recipe uses, and what you must buy. */
export default function CostSummary({ cost, servings }) {
  const today = useToday();
  const age = cost.pricesUpdatedAt ? priceAgeDays(cost.pricesUpdatedAt, today.now) : null;
  const stale = cost.pricesUpdatedAt ? isStale(age) : false;
  return (
    <div className={styles.wrap}>
      <div className={styles.grid}>
        <div className={styles.stat}>
          <span className={styles.label}>هزینه‌ی مواد مصرف‌شده</span>
          <strong className={styles.value}>{formatCurrency(cost.consumedTotal)}</strong>
          <span className={styles.each}><Users size={14} aria-hidden="true" /> نفری ≈ {formatCurrency(perPerson(cost.consumedTotal, servings))}</span>
          <span className={styles.hint}>سهم مواد این غذا برای {formatNumber(servings)} نفر</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.label}>هزینه‌ی خرید</span>
          <strong className={styles.value}>{formatCurrency(cost.purchaseTotal)}</strong>
          <span className={styles.each}><Users size={14} aria-hidden="true" /> دنگ نفری ≈ {formatCurrency(perPerson(cost.purchaseTotal, servings))}</span>
          <span className={styles.hint}>بسته‌های کامل مواد، بدون چیزهایی که در خانه داری</span>
        </div>
      </div>
      <p className={styles.note}>
        <Info size={16} aria-hidden="true" />
        <span>
          <Badge tone="accent">{PRICE_STATUS[cost.priceStatus]}</Badge>{' '}
          {cost.priceStatus === 'verified' ? 'قیمت‌ها را خودت ثبت کرده‌ای.' : 'قیمت‌ها نمونه‌اند و قیمت واقعی بازار نیستند.'}
          {cost.pricesUpdatedAt && ` قدیمی‌ترین قیمت: ${formatDate(cost.pricesUpdatedAt)} (${describeAge(age, formatNumber)}).`}
          {cost.unknownCount > 0 && ` برای ${formatNumber(cost.unknownCount)} ماده قیمت نداریم و در جمع نیامده است.`}
          {' '}مواد اختیاری در جمع نیستند.
        </span>
      </p>
      {stale && (
        <p className={styles.stale}>
          <AlertTriangle size={16} aria-hidden="true" />
          <span>بعضی قیمت‌ها قدیمی است. <Link to="/prices">قیمت امروز را ثبت کن</Link> تا هزینه و دنگ دقیق‌تر شود.</span>
        </p>
      )}
    </div>
  );
}
