import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchProduct, fetchReviewSummary } from '@/lib/productServer';
import { productDescription, productImages, productJsonLd } from '@/lib/productSeo';
import { SITE_NAME } from '@/lib/siteConfig';
import ProductView from './ProductView';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchProduct(slug);
  if (result.status === 'missing') notFound();
  if (result.status === 'error') return { title: 'Gioiello' };

  const { product } = result;
  const title = product.name;
  const description = productDescription(product);
  const url = `/prodotti/${product.slug}`;
  const photo = productImages(product)[0];
  const images = photo ? [{ url: photo, alt: product.name }] : [{ url: '/brand/share.png', alt: 'Glorybelle' }];

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', locale: 'it_IT', siteName: SITE_NAME, title, description, url, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  // Both requests start together; the summary only needs the slug.
  const [result, summary] = await Promise.all([fetchProduct(slug), fetchReviewSummary(slug)]);
  if (result.status === 'missing') notFound();
  const product = result.status === 'ok' ? result.product : null;

  return (
    <>
      {product && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: productJsonLd(product, summary) }}
        />
      )}
      <ProductView key={slug} slug={slug} initialProduct={product} />
    </>
  );
}
