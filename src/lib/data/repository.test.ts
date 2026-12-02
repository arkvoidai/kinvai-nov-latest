import { test } from 'vitest';
import assert from 'node:assert/strict';
import { PRECISION_TOOLS } from '../catalog/toolsSpec';
import { contrastRatio, wcagGrade } from '../contrast';
import { accentToTileVariant, formatPrice, formatUsd, getProductDescription } from './format';
import { querySeedProducts } from './repository';
import { SEED_COLLECTIONS, SEED_PRODUCTS } from './seed';
import { CollectionSchema, ProductSchema } from './types';

test('formatUsd and formatPrice format integer USD cents cleanly without trailing .00', () => {
  assert.equal(formatUsd(0), '$0');
  assert.equal(formatUsd(900), '$9');
  assert.equal(formatUsd(1200), '$12');
  assert.equal(formatUsd(3900), '$39');
  assert.equal(formatUsd(2450), '$24.50');
  assert.equal(formatUsd(12999), '$129.99');
  assert.equal(formatUsd(-100), '$0');
  assert.equal(formatPrice(1400), '$14');
});

test('accentToTileVariant maps all collection accents accurately', () => {
  assert.equal(accentToTileVariant('apricot'), 'tint-peach');
  assert.equal(accentToTileVariant('butter'), 'tint-butter');
  assert.equal(accentToTileVariant('lilac'), 'tint-lilac');
  assert.equal(accentToTileVariant('rose'), 'tint-rose');
  assert.equal(accentToTileVariant('cocoa'), 'stone');
});

test('getProductDescription falls back to short_description when description is null', () => {
  assert.equal(
    getProductDescription({ description: null, short_description: 'Short fallback text.' }),
    'Short fallback text.'
  );
  assert.equal(
    getProductDescription({ description: 'Full text.', short_description: 'Short text.' }),
    'Full text.'
  );
});

test('seed catalogue has valid collections and products with zero forbidden copy', () => {
  assert.equal(SEED_COLLECTIONS.length, 4);
  assert.equal(SEED_PRODUCTS.length, 20);

  for (const col of SEED_COLLECTIONS) {
    assert.equal(CollectionSchema.safeParse(col).success, true, `Invalid collection ${col.slug}`);
  }

  for (const prod of SEED_PRODUCTS) {
    assert.equal(ProductSchema.safeParse(prod).success, true, `Invalid product ${prod.slug}`);
    const combinedText = `${prod.name} ${prod.tagline ?? ''} ${prod.short_description ?? ''} ${prod.description ?? ''}`.toLowerCase();
    assert.equal(combinedText.includes('studio'), false, `Forbidden word found in ${prod.slug}`);
  }
});

test('querySeedProducts filters by collection, format, price, query and sorts deterministically', () => {
  const shopCol = querySeedProducts({ collection: 'run-the-shop', pageSize: 20 });
  assert.equal(shopCol.total, 7);
  assert.equal(shopCol.isPreviewData, true);

  const figmaOnly = querySeedProducts({ formats: ['Figma'], pageSize: 20 });
  assert.ok(figmaOnly.total >= 4);
  assert.ok(figmaOnly.items.every((p) => p.file_formats.includes('Figma')));

  const priceAsc = querySeedProducts({ sort: 'price-asc', pageSize: 20 });
  for (let i = 1; i < priceAsc.items.length; i++) {
    assert.ok(priceAsc.items[i].price_cents >= priceAsc.items[i - 1].price_cents);
  }

  const searchHit = querySeedProducts({ q: 'cultivation' });
  assert.equal(searchHit.total, 1);
  assert.equal(searchHit.items[0].slug, 'cultivation-universe-builder');
});

test('Kinvai Precision core tokens and all 12 product --p-ink variants pass WCAG AA (>= 4.5:1)', () => {
  assert.ok(contrastRatio('#1D1D1F', '#F5F5F3') >= 15);
  assert.ok(contrastRatio('#1D1D1F', '#FFFFFF') >= 16);
  assert.ok(contrastRatio('#5F5E5A', '#F5F5F3') >= 5.5);
  assert.ok(contrastRatio('#5F5E5A', '#FFFFFF') >= 6);
  assert.ok(contrastRatio('#C93A0A', '#F5F5F3') >= 4.5);
  assert.ok(contrastRatio('#C93A0A', '#FFFFFF') >= 4.5);
  assert.equal(wcagGrade(contrastRatio('#C93A0A', '#F5F5F3')), 'AA');
  assert.ok(contrastRatio('#1B7A4B', '#F5F5F3') >= 4.5);
  assert.ok(contrastRatio('#9A6200', '#F5F5F3') >= 4.5);
  assert.ok(contrastRatio('#C0262D', '#F5F5F3') >= 4.5);
  assert.ok(contrastRatio('#F5F5F3', '#1D1D1F') >= 15);

  assert.equal(PRECISION_TOOLS.length, 12);
  for (const tool of PRECISION_TOOLS) {
    assert.ok(
      contrastRatio(tool.inkColor, '#FFFFFF') >= 4.5,
      `${tool.slug} --p-ink fails 4.5:1 on white`
    );
    assert.ok(
      contrastRatio(tool.inkColor, '#F5F5F3') >= 4.5,
      `${tool.slug} --p-ink fails 4.5:1 on canvas`
    );
    assert.ok(
      contrastRatio(tool.inkColor, tool.softColor) >= 4.5,
      `${tool.slug} --p-ink fails 4.5:1 on --p-soft`
    );
    assert.ok(
      tool.priceCents >= 900 && tool.priceCents <= 1900,
      `${tool.slug} price outside $9-$19 range`
    );
  }
});
