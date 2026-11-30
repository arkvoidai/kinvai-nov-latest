import { useEffect, useState } from 'react';
import type { Collection, CollectionAccent, Product } from '../../lib/data/types';
import { getProductMediaSrcSet } from '../../lib/media/imagePipeline';
import { getStudioCoverForProduct } from '../../lib/media/studioAssets';
import { CoverFallback, type CoverSize } from './CoverFallback';
import { ProductImage, type ProductImageRatio } from './ProductImage';

export interface ProductCoverProps {
  product: Pick<Product, 'name' | 'sku' | 'file_formats' | 'cover_path'> & {
    slug?: string;
    collection_id?: string | null;
  };
  collection?: Pick<Collection, 'name' | 'accent'> | null;
  accent?: CollectionAccent | null;
  ratio?: ProductImageRatio;
  size?: CoverSize;
  sizes?: string;
  priority?: boolean;
  overlaySafe?: boolean;
  className?: string;
}

/**
 * Unified product cover renderer:
 * Displays <ProductImage> whenever a custom cover_path or curated studio cover exists,
 * and gracefully falls back to the architectural <CoverFallback> specimen otherwise.
 */
export function ProductCover({
  product,
  collection,
  accent,
  ratio = '4/5',
  size = 'md',
  sizes,
  priority = false,
  overlaySafe = false,
  className = '',
}: ProductCoverProps) {
  const resolvedSource = product.cover_path || getStudioCoverForProduct(product);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [resolvedSource]);

  const resolvedAccent = accent ?? collection?.accent ?? 'cocoa';
  const hasResolvableImage =
    !imageFailed && Boolean(resolvedSource && getProductMediaSrcSet(resolvedSource));

  if (hasResolvableImage && resolvedSource) {
    return (
      <ProductImage
        base={resolvedSource}
        alt={product.name}
        ratio={ratio}
        sizes={sizes}
        priority={priority}
        accent={resolvedAccent}
        className={className}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <CoverFallback
      product={product}
      collection={collection}
      accent={resolvedAccent}
      ratio={ratio}
      size={size}
      overlaySafe={overlaySafe}
      className={className}
    />
  );
}
