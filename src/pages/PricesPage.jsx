import { useMemo, useState } from 'react';
import { Pencil, RotateCcw, Search, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Button from '@/components/common/Button/Button';
import Card from '@/components/common/Card/Card';
import Input from '@/components/common/Input/Input';
import ErrorState from '@/components/common/ErrorState/ErrorState';
import { useCatalog } from '@/hooks/useCatalog';
import { usePriceOverrides } from '@/hooks/usePriceOverrides';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useToday } from '@/hooks/useToday';
import { describeAge, isStale, priceAgeDays } from '@/utils/prices';
import { parseAmount } from '@/utils/dong';
import { formatCurrency, formatNumber, formatUnit, formatDate } from '@/utils';
import { normalizeText } from '@/utils/search';
import styles from './PricesPage.module.css';

/** «کیلویی ۶۰ هزار» style unit price, so a shopper can compare with what the shop shows. */
function unitPriceText(ingredient) {
  const { amount } = ingredient.price;
  const pack = ingredient.package.quantity;
  if (ingredient.baseUnit === 'g') return `کیلویی ${formatCurrency((amount / pack) * 1000)}`;
  if (ingredient.baseUnit === 'ml') return `لیتری ${formatCurrency((amount / pack) * 1000)}`;
  return `تکی ${formatCurrency(amount / pack)}`;
}

function PriceRow({ ingredient, today, editing, onEdit, onClose }) {
  const { setPrice, reset } = usePriceOverrides();
  const [price, setPriceText] = useState(String(ingredient.price.amount));
  const [pack, setPack] = useState(String(ingredient.package.quantity));
  const [error, setError] = useState('');

  const age = priceAgeDays(ingredient.price.recordedAt, today.now);
  const stale = isStale(age);
  const custom = Boolean(ingredient.price.custom);

  const save = (event) => {
    event.preventDefault();
    const amount = parseAmount(price);
    const packageQuantity = parseAmount(pack);
    if (!amount || !packageQuantity) {
      setError('قیمت و مقدار بسته باید عدد بزرگ‌تر از صفر باشند.');
      return;
    }
    setPrice(ingredient.id, { amount, packageQuantity, recordedAt: today.iso });
    setError('');
    onClose();
  };

  return (
    <li className={styles.row}>
      <div className={styles.head}>
        <div className={styles.main}>
          <h3 className={styles.name}>{ingredient.name}</h3>
          <p className={styles.price}>
            {formatCurrency(ingredient.price.amount)} <span className={styles.per}>برای {formatNumber(ingredient.package.quantity)} {formatUnit(ingredient.baseUnit)}</span>
          </p>
          <p className={styles.unit}>{unitPriceText(ingredient)}</p>
        </div>
        <div className={styles.side}>
          <span className={`${styles.chip} ${stale ? styles.stale : styles.fresh}`} title={`تاریخ ثبت: ${formatDate(ingredient.price.recordedAt)}`}>
            {stale ? <AlertTriangle size={14} aria-hidden="true" /> : <CheckCircle2 size={14} aria-hidden="true" />}
            {custom ? 'قیمت خودت' : 'نمونه'} · {describeAge(age, formatNumber)}
          </span>
          {!editing && (
            <Button variant="secondary" size="sm" onClick={onEdit} iconStart={<Pencil size={16} aria-hidden="true" />}>
              ثبت قیمت امروز
            </Button>
          )}
        </div>
      </div>

      {editing && (
        <form className={styles.form} onSubmit={save}>
          <Input label="قیمت یک بسته (تومان)" value={price} onChange={(e) => setPriceText(e.target.value)} inputMode="numeric" dir="ltr" autoFocus />
          <Input label={`مقدار بسته (${formatUnit(ingredient.baseUnit)})`} value={pack} onChange={(e) => setPack(e.target.value)} inputMode="numeric" dir="ltr" error={error || undefined} />
          <div className={styles.formActions}>
            <Button type="submit">ذخیره</Button>
            <Button type="button" variant="ghost" onClick={onClose}>انصراف</Button>
            {custom && (
              <Button type="button" variant="ghost" onClick={() => { reset(ingredient.id); onClose(); }} iconStart={<RotateCcw size={16} aria-hidden="true" />}>
                برگرداندن به قیمت نمونه
              </Button>
            )}
          </div>
        </form>
      )}
    </li>
  );
}

export default function PricesPage() {
  usePageTitle('قیمت‌ها');
  const catalog = useCatalog();
  const today = useToday();
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState(null);

  const items = useMemo(() => {
    const list = catalog.data?.ingredients ?? [];
    const q = normalizeText(query);
    return q ? list.filter((i) => normalizeText(i.name).includes(q)) : list;
  }, [catalog.data, query]);

  const all = catalog.data?.ingredients ?? [];
  const fresh = all.filter((i) => !isStale(priceAgeDays(i.price.recordedAt, today.now))).length;

  return (
    <div className="container page">
      <h1 className="page-title">قیمت‌ها</h1>
      <p className={styles.note}>
        <Info size={16} aria-hidden="true" />
        <span>
          قیمت‌های آماده نمونه‌اند و با بازار فاصله دارند. قیمتی را که از فروشگاه یا فاکتور می‌بینی همین‌جا ثبت کن؛ هزینه‌ی غذاها، لیست خرید و دنگ هر نفر با همان حساب می‌شود. قیمت‌ها فقط در همین مرورگر ذخیره می‌شوند و بعد از ۱۴ روز «قدیمی» علامت می‌خورند.
        </span>
      </p>

      {catalog.status === 'error' && <ErrorState onRetry={catalog.reload} />}

      {catalog.status === 'success' && (
        <>
          <Card className={styles.summary}>
            <strong>{formatNumber(fresh)} از {formatNumber(all.length)} قیمت به‌روز است</strong>
            <span>برای دقیق‌تر شدن دنگ، اول مواد پرمصرف (برنج، روغن، مرغ، تخم‌مرغ) را ثبت کن.</span>
          </Card>
          <Input label="جست‌وجوی ماده" hideLabel startIcon={<Search size={18} />} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="مثلاً روغن" type="search" />
          <ul className={styles.list}>
            {items.map((ingredient) => (
              <PriceRow
                key={`${ingredient.id}-${ingredient.price.amount}-${ingredient.package.quantity}`}
                ingredient={ingredient}
                today={today}
                editing={editingId === ingredient.id}
                onEdit={() => setEditingId(ingredient.id)}
                onClose={() => setEditingId(null)}
              />
            ))}
            {items.length === 0 && <li className={styles.empty}>ماده‌ای با این نام پیدا نشد.</li>}
          </ul>
        </>
      )}
    </div>
  );
}
