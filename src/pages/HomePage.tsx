import { useEffect, useMemo, useState } from 'react';
import { HomeDisciplineAtelier } from '../components/home/HomeDisciplineAtelier';
import { HomeEditorialManifesto } from '../components/home/HomeEditorialManifesto';
import { HomeHero } from '../components/home/HomeHero';
import { HomeInteractiveWorkbench } from '../components/home/HomeInteractiveWorkbench';
import { HomeJourneyAndDispatch } from '../components/home/HomeJourneyAndDispatch';
import { HomeSelectedEditions } from '../components/home/HomeSelectedEditions';
import { useCart } from '../lib/cart/CartProvider';
import { getFeatured } from '../lib/data/repository';
import type { Product } from '../lib/data/types';
import { selectSpotlightProducts } from '../lib/home/homeHelpers';
import { usePageMeta } from '../lib/seo/usePageMeta';

/**
 * Kinvai Flagship Homepage — Quiet Luxury / Editorial Maison Architecture
 * Designed beyond generic product listing grids (inspired by Aesop, Rimowa, Apple, Teenage Engineering):
 * 1. Asymmetric Editorial Hero Spread + Specification Ledger + Shoppable Lookbook Plate
 * 2. Interactive "Look Inside an Edition" Live Workbench (Margin Engine, Cinema Pacing, UI Token Inspector)
 * 3. Editorial Manifesto & 4-Chapter Craftsmanship Ledger
 * 4. Interactive Four-Discipline Lookbook Index
 * 5. Curated Flagship Trio (strictly 3 editions, linking into the full 20-edition /shop store)
 * 6. Transparent 3-Step Delivery Ritual, Practitioner Notes & Closing Maison Invitation
 */
export function HomePage() {
  usePageMeta({
    title: 'Kinvai — Quiet Luxury Digital Editions by Arkvoid Inc.',
    description:
      'Financial models, production blueprints, worldbuilding codices, and modular UI architectures — crafted once with editorial precision by Arkvoid Inc.',
  });

  const { collections, catalogueProducts, catalogueLoaded } = useCart();

  const [featured, setFeatured] = useState<Product[]>([]);
  const [featuredLoaded, setFeaturedLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    getFeatured(6)
      .then((featRes) => {
        if (!active) return;
        setFeatured(featRes.data);
        setFeaturedLoaded(true);
      })
      .catch(() => {
        if (active) setFeaturedLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const collectionsById = useMemo(
    () => new Map(collections.map((c) => [c.id, c])),
    [collections]
  );

  const spotlightProducts = useMemo(
    () => selectSpotlightProducts(featured, catalogueProducts, 6),
    [featured, catalogueProducts]
  );

  const loading = !catalogueLoaded && !featuredLoaded;

  return (
    <div className="flex flex-col gap-20 sm:gap-24 lg:gap-28 pb-12">
      {/* Act 1: Asymmetric Editorial Maison Hero & Shoppable Plate */}
      <HomeHero
        spotlightProducts={spotlightProducts}
        collectionsById={collectionsById}
        collections={collections}
        isPreviewData={false}
        loading={loading}
      />

      {/* Act 2: Live Interactive Edition Specimen Workbench ("The Product is the Demo") */}
      <HomeInteractiveWorkbench products={catalogueProducts} />

      {/* Act 3: Aesop/Monocle Editorial Manifesto & Craftsmanship Ledger */}
      <HomeEditorialManifesto />

      {/* Act 4: Interactive Four-Discipline Lookbook Index */}
      <HomeDisciplineAtelier collections={collections} products={catalogueProducts} />

      {/* Act 5: Curated Flagship Trio (Restrained 3-Item Showcase -> Full /shop Store) */}
      <HomeSelectedEditions
        featured={featured}
        allProducts={catalogueProducts}
        collectionsById={collectionsById}
        loading={loading}
      />

      {/* Act 6: Transparent Delivery Provenance, Practitioner Notes & Closing Invitation */}
      <HomeJourneyAndDispatch />
    </div>
  );
}
