import { redirect } from 'next/navigation';
import { fetchShopData } from '@/lib/catalogServer';
import { buildShopHref, parseShopParams } from '@/lib/shopQuery';
import ShopContent from './ShopContent';
import styles from './page.module.css';

/**
 * Shop page (Server Component).
 *
 * The first page of products and the categories are fetched on the server and
 * sent as HTML, so the grid is visible without waiting for JavaScript and a
 * second round-trip to the API. The fetches go through Next's shared data cache
 * (see lib/catalogServer.ts). Filters, sort and page live in the URL.
 */
export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseShopParams(await searchParams);
  const data = await fetchShopData(params);

  // ?page=N past the last page → back to the first one instead of an empty grid.
  if (data.outOfRange) redirect(buildShopHref({ ...params, page: 1 }));

  return (
    <div className={styles.page}>
      <ShopContent
        products={data.products}
        categories={data.categories}
        facets={data.facets}
        failed={data.failed}
        totalCount={data.totalCount}
        pageCount={data.pageCount}
        params={params}
      />
    </div>
  );
}
